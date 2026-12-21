import { notFound } from "next/navigation";
import MotionPlaygroundClient from "./MotionPlaygroundClient";

export default function MotionPlaygroundPage() {
  // Strictly dev-only sandbox route for tuning motion tokens and primitives
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <MotionPlaygroundClient />;
}
