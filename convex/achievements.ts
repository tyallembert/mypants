import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

// Achievement definitions
export const ACHIEVEMENTS = {
  first_steps: {
    id: "first_steps",
    name: "First Steps",
    description: "Add your first pair of pants",
    icon: "pants",
  },
  wardrobe_started: {
    id: "wardrobe_started",
    name: "Wardrobe Started",
    description: "Add 5 pairs of pants",
    icon: "shirt",
  },
  collector: {
    id: "collector",
    name: "Collector",
    description: "Add 10 pairs of pants",
    icon: "trophy",
  },
  first_wear: {
    id: "first_wear",
    name: "First Wear",
    description: "Log your first wear",
    icon: "sparkles",
  },
  week_warrior: {
    id: "week_warrior",
    name: "Week Warrior",
    description: "Maintain a 7-day wear streak",
    icon: "flame",
  },
  month_master: {
    id: "month_master",
    name: "Month Master",
    description: "Maintain a 30-day wear streak",
    icon: "crown",
  },
  full_rotation: {
    id: "full_rotation",
    name: "Full Rotation",
    description: "Wear every pair at least once in a month",
    icon: "refresh-cw",
  },
  balanced_wardrobe: {
    id: "balanced_wardrobe",
    name: "Balanced Wardrobe",
    description: "No pair exceeds 30% of monthly wears",
    icon: "scale",
  },
  clean_machine: {
    id: "clean_machine",
    name: "Clean Machine",
    description: "Wash 10 pairs total",
    icon: "droplets",
  },
  favorites: {
    id: "favorites",
    name: "Favorites",
    description: "Wear the same pants 20 times",
    icon: "heart",
  },
} as const;

export type AchievementType = keyof typeof ACHIEVEMENTS;

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const unlocked = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const unlockedTypes = new Set(unlocked.map((a) => a.achievementType));

    return Object.values(ACHIEVEMENTS).map((achievement) => ({
      ...achievement,
      unlocked: unlockedTypes.has(achievement.id),
      unlockedAt: unlocked.find((a) => a.achievementType === achievement.id)
        ?.unlockedAt,
    }));
  },
});

export const checkAndUnlock = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const { userId } = args;

    const pants = await ctx.db
      .query("pants")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const unlocked = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const unlockedTypes = new Set(unlocked.map((a) => a.achievementType));
    const newlyUnlocked: string[] = [];

    const unlock = async (type: AchievementType) => {
      if (!unlockedTypes.has(type)) {
        await ctx.db.insert("achievements", {
          userId,
          achievementType: type,
          unlockedAt: Date.now(),
        });
        newlyUnlocked.push(type);
      }
    };

    // First Steps - Add first pair
    if (pants.length >= 1) {
      await unlock("first_steps");
    }

    // Wardrobe Started - Add 5 pairs
    if (pants.length >= 5) {
      await unlock("wardrobe_started");
    }

    // Collector - Add 10 pairs
    if (pants.length >= 10) {
      await unlock("collector");
    }

    const wears = events.filter((e) => e.type === "wear");
    const washes = events.filter((e) => e.type === "wash");

    // First Wear
    if (wears.length >= 1) {
      await unlock("first_wear");
    }

    // Clean Machine - 10 total washes
    if (washes.length >= 10) {
      await unlock("clean_machine");
    }

    // Favorites - Same pants worn 20 times
    const wearsByPants: Record<string, number> = {};
    for (const wear of wears) {
      wearsByPants[wear.pantsId] = (wearsByPants[wear.pantsId] || 0) + 1;
    }
    if (Object.values(wearsByPants).some((count) => count >= 20)) {
      await unlock("favorites");
    }

    // Streak achievements
    const wearDates = wears.map((e) => new Date(e.timestamp).toDateString());
    const uniqueDates = [...new Set(wearDates)].sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    let streak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
      streak = 1;
      for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = new Date(uniqueDates[i - 1]);
        const currDate = new Date(uniqueDates[i]);
        const diffDays =
          (prevDate.getTime() - currDate.getTime()) / (24 * 60 * 60 * 1000);
        if (diffDays <= 1.5) {
          streak++;
        } else {
          break;
        }
      }
    }

    // Week Warrior - 7-day streak
    if (streak >= 7) {
      await unlock("week_warrior");
    }

    // Month Master - 30-day streak
    if (streak >= 30) {
      await unlock("month_master");
    }

    // Full Rotation - Wear every pair in last 30 days
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentWears = wears.filter((w) => w.timestamp > thirtyDaysAgo);
    const wornPantsIds = new Set(recentWears.map((w) => w.pantsId));
    if (pants.length > 0 && pants.every((p) => wornPantsIds.has(p._id))) {
      await unlock("full_rotation");
    }

    // Balanced Wardrobe - No pair exceeds 30% of monthly wears
    if (recentWears.length >= 10 && pants.length >= 3) {
      const recentWearsByPants: Record<string, number> = {};
      for (const wear of recentWears) {
        recentWearsByPants[wear.pantsId] =
          (recentWearsByPants[wear.pantsId] || 0) + 1;
      }
      const maxPercentage = Math.max(
        ...Object.values(recentWearsByPants).map(
          (count) => count / recentWears.length
        )
      );
      if (maxPercentage <= 0.3) {
        await unlock("balanced_wardrobe");
      }
    }

    return newlyUnlocked;
  },
});

// Trigger achievement check after pants or events change
export const triggerCheck = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    await ctx.scheduler.runAfter(0, internal.achievements.checkAndUnlock, {
      userId,
    });
  },
});
