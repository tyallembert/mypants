import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  // Pants collection
  pants: defineTable({
    userId: v.id("users"),
    name: v.string(),
    color: v.string(),
    brand: v.string(),
    photoId: v.optional(v.id("_storage")),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Event-sourced wear/wash history
  events: defineTable({
    pantsId: v.id("pants"),
    userId: v.id("users"),
    type: v.union(v.literal("wear"), v.literal("wash")),
    timestamp: v.number(),
  })
    .index("by_pants", ["pantsId"])
    .index("by_user", ["userId"])
    .index("by_user_and_timestamp", ["userId", "timestamp"]),

  // Unlocked achievements
  achievements: defineTable({
    userId: v.id("users"),
    achievementType: v.string(),
    unlockedAt: v.number(),
  }).index("by_user", ["userId"]),

  // User profile extensions (preferences)
  userProfiles: defineTable({
    userId: v.id("users"),
    displayName: v.optional(v.string()),
    darkMode: v.optional(v.boolean()),
  }).index("by_user", ["userId"]),
});
