import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getOverview = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return {
        totalPants: 0,
        totalWears: 0,
        totalWashes: 0,
        wearsThisWeek: 0,
        currentStreak: 0,
      };
    }

    const pants = await ctx.db
      .query("pants")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const totalWears = events.filter((e) => e.type === "wear").length;
    const totalWashes = events.filter((e) => e.type === "wash").length;

    // Wears this week
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const wearsThisWeek = events.filter(
      (e) => e.type === "wear" && e.timestamp > oneWeekAgo
    ).length;

    // Calculate wear streak (consecutive days with at least one wear)
    const wearDates = events
      .filter((e) => e.type === "wear")
      .map((e) => new Date(e.timestamp).toDateString());
    const uniqueDates = [...new Set(wearDates)].sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    let currentStreak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    // Streak must include today or yesterday to be active
    if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
      currentStreak = 1;
      for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = new Date(uniqueDates[i - 1]);
        const currDate = new Date(uniqueDates[i]);
        const diffDays =
          (prevDate.getTime() - currDate.getTime()) / (24 * 60 * 60 * 1000);
        if (diffDays <= 1.5) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    return {
      totalPants: pants.length,
      totalWears,
      totalWashes,
      wearsThisWeek,
      currentStreak,
    };
  },
});

export const getWearFrequency = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const recentWears = events.filter(
      (e) => e.type === "wear" && e.timestamp > thirtyDaysAgo
    );

    // Group by date
    const byDate: Record<string, number> = {};
    for (let i = 0; i < 30; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      byDate[dateStr] = 0;
    }

    for (const wear of recentWears) {
      const dateStr = new Date(wear.timestamp).toISOString().split("T")[0];
      if (byDate[dateStr] !== undefined) {
        byDate[dateStr]++;
      }
    }

    return Object.entries(byDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },
});

export const getDiversityScore = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { score: 0, breakdown: [] };

    const pants = await ctx.db
      .query("pants")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (pants.length === 0) return { score: 0, breakdown: [] };

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const recentWears = events.filter(
      (e) => e.type === "wear" && e.timestamp > thirtyDaysAgo
    );

    if (recentWears.length === 0) return { score: 0, breakdown: [] };

    // Count wears per pants
    const wearsByPants: Record<string, number> = {};
    for (const p of pants) {
      wearsByPants[p._id] = 0;
    }
    for (const wear of recentWears) {
      if (wearsByPants[wear.pantsId] !== undefined) {
        wearsByPants[wear.pantsId]++;
      }
    }

    // Calculate diversity score using entropy
    const totalWears = recentWears.length;
    const proportions = Object.values(wearsByPants).map((c) => c / totalWears);
    const maxEntropy = Math.log(pants.length);
    const entropy = proportions.reduce((sum, p) => {
      if (p > 0) return sum - p * Math.log(p);
      return sum;
    }, 0);

    const score = maxEntropy > 0 ? Math.round((entropy / maxEntropy) * 100) : 0;

    // Build breakdown
    const breakdown = await Promise.all(
      pants.map(async (p) => {
        const photoUrl = p.photoId
          ? await ctx.storage.getUrl(p.photoId)
          : null;
        return {
          pantsId: p._id,
          name: p.name,
          color: p.color,
          wears: wearsByPants[p._id] || 0,
          percentage: Math.round(
            ((wearsByPants[p._id] || 0) / totalWears) * 100
          ),
          photoUrl,
        };
      })
    );

    return {
      score,
      breakdown: breakdown.sort((a, b) => b.wears - a.wears),
    };
  },
});

export const getHighlights = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { mostWorn: null, leastWorn: null, needsWash: [] };

    const pants = await ctx.db
      .query("pants")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (pants.length === 0)
      return { mostWorn: null, leastWorn: null, needsWash: [] };

    // Get all events
    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Calculate stats per pants
    const pantsStats = await Promise.all(
      pants.map(async (p) => {
        const pantsEvents = events.filter((e) => e.pantsId === p._id);
        const wears = pantsEvents.filter((e) => e.type === "wear");
        const washes = pantsEvents.filter((e) => e.type === "wash");

        const lastWash = washes.sort((a, b) => b.timestamp - a.timestamp)[0];
        const wearsSinceLastWash = lastWash
          ? wears.filter((e) => e.timestamp > lastWash.timestamp).length
          : wears.length;

        // Calculate average wears between washes (for smart suggestions)
        let avgWearsBetweenWash: number | null = null;
        if (washes.length >= 3) {
          const sortedWashes = washes.sort((a, b) => a.timestamp - b.timestamp);
          const intervals: number[] = [];

          for (let i = 0; i < sortedWashes.length; i++) {
            const washTime = sortedWashes[i].timestamp;
            const prevWashTime =
              i > 0 ? sortedWashes[i - 1].timestamp : p.createdAt;
            const wearsInInterval = wears.filter(
              (w) => w.timestamp > prevWashTime && w.timestamp <= washTime
            ).length;
            intervals.push(wearsInInterval);
          }

          if (intervals.length > 0) {
            avgWearsBetweenWash =
              intervals.reduce((a, b) => a + b, 0) / intervals.length;
          }
        }

        const photoUrl = p.photoId
          ? await ctx.storage.getUrl(p.photoId)
          : null;

        return {
          ...p,
          photoUrl,
          totalWears: wears.length,
          wearsSinceLastWash,
          avgWearsBetweenWash,
        };
      })
    );

    // Most worn
    const mostWorn = pantsStats.sort((a, b) => b.totalWears - a.totalWears)[0];

    // Least worn (excluding zero wears)
    const worn = pantsStats.filter((p) => p.totalWears > 0);
    const leastWorn =
      worn.length > 0
        ? worn.sort((a, b) => a.totalWears - b.totalWears)[0]
        : null;

    // Needs wash (past typical wash threshold)
    const needsWash = pantsStats
      .filter((p) => {
        if (!p.avgWearsBetweenWash) return false;
        return p.wearsSinceLastWash >= p.avgWearsBetweenWash * 0.8;
      })
      .map((p) => ({
        ...p,
        urgency:
          p.wearsSinceLastWash >= (p.avgWearsBetweenWash || 0)
            ? "high"
            : "medium",
      }));

    return { mostWorn, leastWorn, needsWash };
  },
});
