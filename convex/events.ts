import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const logWear = mutation({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) {
      throw new Error("Pants not found or not owned by user");
    }

    const eventId = await ctx.db.insert("events", {
      pantsId: args.pantsId,
      userId,
      type: "wear",
      timestamp: Date.now(),
    });

    return eventId;
  },
});

export const logWash = mutation({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) {
      throw new Error("Pants not found or not owned by user");
    }

    const eventId = await ctx.db.insert("events", {
      pantsId: args.pantsId,
      userId,
      type: "wash",
      timestamp: Date.now(),
    });

    return eventId;
  },
});

export const getHistory = query({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) return [];

    const events = await ctx.db
      .query("events")
      .withIndex("by_pants", (q) => q.eq("pantsId", args.pantsId))
      .collect();

    return events.sort((a, b) => b.timestamp - a.timestamp);
  },
});

export const getRecentActivity = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const limit = args.limit ?? 20;
    const events = await ctx.db
      .query("events")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit);

    // Enrich with pants info
    const enrichedEvents = await Promise.all(
      events.map(async (event) => {
        const pants = await ctx.db.get(event.pantsId);
        return {
          ...event,
          pantsName: pants?.name ?? "Unknown",
          pantsColor: pants?.color ?? "",
        };
      })
    );

    return enrichedEvents;
  },
});

export const undoLastEvent = mutation({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) {
      throw new Error("Pants not found or not owned by user");
    }

    // Get the most recent event for this pants
    const events = await ctx.db
      .query("events")
      .withIndex("by_pants", (q) => q.eq("pantsId", args.pantsId))
      .order("desc")
      .take(1);

    if (events.length > 0) {
      await ctx.db.delete(events[0]._id);
      return events[0];
    }

    return null;
  },
});
