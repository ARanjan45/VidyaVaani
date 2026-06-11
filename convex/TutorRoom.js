// convex/TutorRoom.js
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const CreateNewRoom = mutation({
  args: {
    topic: v.string(),
    languageCode: v.string(),
    reportLanguageCode: v.string(),
    tutorName: v.string(),
    quizMode: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    const roomId = await ctx.db.insert("TutorRoom", {
      topic: args.topic,
      languageCode: args.languageCode,
      reportLanguageCode: args.reportLanguageCode,
      tutorName: args.tutorName,
      quizMode: args.quizMode ?? false,
      userId: identity?.subject,
      conversation: [],
      createdAt: Date.now(),
    });
    return roomId;
  },
});

export const GetRoom = query({
  args: { id: v.id("TutorRoom") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const SaveConversation = mutation({
  args: {
    id: v.id("TutorRoom"),
    conversation: v.array(v.object({
      role: v.string(),
      content: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { conversation: args.conversation });
  },
});

export const SaveReport = mutation({
  args: {
    id: v.id("TutorRoom"),
    feedback: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { feedback: args.feedback });
  },
});

export const GetUserHistory = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return [];
    return await ctx.db
      .query("TutorRoom")
      .filter(q => q.eq(q.field("userId"), args.userId))
      .order("desc")
      .take(20);
  },
});
