// convex/schema.js
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  TutorRoom: defineTable({
    topic: v.string(),
    languageCode: v.string(),        // e.g. "hi-IN"
    reportLanguageCode: v.string(),  // e.g. "en-IN"
    tutorName: v.string(),           // e.g. "Priya"
    userId: v.optional(v.string()),
    conversation: v.optional(v.array(v.object({
      role: v.string(),
      content: v.string(),
    }))),
    feedback: v.optional(v.any()),
    quizMode: v.optional(v.boolean()),
    quizScore: v.optional(v.number()),
    createdAt: v.optional(v.number()),
  }),

  Users: defineTable({
    name: v.string(),
    email: v.string(),
    userId: v.string(),
    credits: v.optional(v.number()),
  }),
});
