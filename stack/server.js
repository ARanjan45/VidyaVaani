// stack/server.js
import { StackServerApp } from "@stackframe/stack";

export const stackServerApp = new StackServerApp({
  tokenStore: "nextjs-cookie",
  // publishable key is optional in new Hexclave — omitting it
});