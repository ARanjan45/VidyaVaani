// app/handler/[...stack]/page.js
import { StackHandler } from "@stackframe/stack";
import { stackServerApp } from "@/stack/server";

export default function Handler(props) {
  return <StackHandler app={stackServerApp} {...props} />;
}
