import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const pants = await ctx.db
      .query("pants")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // Get wear counts for each pants
    const pantsWithStats = await Promise.all(
      pants.map(async (p) => {
        const events = await ctx.db
          .query("events")
          .withIndex("by_pants", (q) => q.eq("pantsId", p._id))
          .collect();

        const wearCount = events.filter((e) => e.type === "wear").length;
        const washCount = events.filter((e) => e.type === "wash").length;
        const lastWash = events
          .filter((e) => e.type === "wash")
          .sort((a, b) => b.timestamp - a.timestamp)[0];
        const wearsSinceLastWash = lastWash
          ? events.filter(
              (e) => e.type === "wear" && e.timestamp > lastWash.timestamp
            ).length
          : wearCount;

        // Get photo URL if exists
        const photoUrl = p.photoId
          ? await ctx.storage.getUrl(p.photoId)
          : null;

        return {
          ...p,
          photoUrl,
          wearCount,
          washCount,
          wearsSinceLastWash,
        };
      })
    );

    return pantsWithStats;
  },
});

export const get = query({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) return null;

    const events = await ctx.db
      .query("events")
      .withIndex("by_pants", (q) => q.eq("pantsId", pants._id))
      .collect();

    const wearCount = events.filter((e) => e.type === "wear").length;
    const washCount = events.filter((e) => e.type === "wash").length;
    const lastWash = events
      .filter((e) => e.type === "wash")
      .sort((a, b) => b.timestamp - a.timestamp)[0];
    const wearsSinceLastWash = lastWash
      ? events.filter(
          (e) => e.type === "wear" && e.timestamp > lastWash.timestamp
        ).length
      : wearCount;

    const photoUrl = pants.photoId
      ? await ctx.storage.getUrl(pants.photoId)
      : null;

    return {
      ...pants,
      photoUrl,
      wearCount,
      washCount,
      wearsSinceLastWash,
      events: events.sort((a, b) => b.timestamp - a.timestamp),
    };
  },
});

export const add = mutation({
  args: {
    name: v.string(),
    color: v.string(),
    brand: v.string(),
    photoId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pantsId = await ctx.db.insert("pants", {
      userId,
      name: args.name,
      color: args.color,
      brand: args.brand,
      photoId: args.photoId,
      createdAt: Date.now(),
    });

    return pantsId;
  },
});

export const update = mutation({
  args: {
    pantsId: v.id("pants"),
    name: v.optional(v.string()),
    color: v.optional(v.string()),
    brand: v.optional(v.string()),
    photoId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) {
      throw new Error("Pants not found or not owned by user");
    }

    const updates: Partial<typeof pants> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.color !== undefined) updates.color = args.color;
    if (args.brand !== undefined) updates.brand = args.brand;
    if (args.photoId !== undefined) updates.photoId = args.photoId;

    await ctx.db.patch(args.pantsId, updates);
  },
});

export const remove = mutation({
  args: { pantsId: v.id("pants") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const pants = await ctx.db.get(args.pantsId);
    if (!pants || pants.userId !== userId) {
      throw new Error("Pants not found or not owned by user");
    }

    // Delete associated events
    const events = await ctx.db
      .query("events")
      .withIndex("by_pants", (q) => q.eq("pantsId", args.pantsId))
      .collect();
    for (const event of events) {
      await ctx.db.delete(event._id);
    }

    // Delete photo from storage if exists
    if (pants.photoId) {
      await ctx.storage.delete(pants.photoId);
    }

    await ctx.db.delete(args.pantsId);
  },
});
