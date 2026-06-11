// convex/users.js
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const CreateUser = mutation({
  args: { name: v.string(), email: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("Users")
      .filter(q => q.eq(q.field("userId"), args.userId))
      .first();
    if (!existing) {
      await ctx.db.insert("Users", { ...args, credits: 10 });
    }
  },
});

export const GetUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("Users")
      .filter(q => q.eq(q.field("userId"), args.userId))
      .first();
  },
});
