import type { Metadata } from "next";
import { ChildSafety } from "@/components/ChildSafety";

export const metadata: Metadata = {
  title: "Child safety standards",
  description:
    "Weebo's published standards against child sexual abuse and exploitation (CSAE): what is banned, how we protect young members, how to report, and how we respond.",
  alternates: { canonical: "/child-safety" },
  robots: { index: true, follow: true },
};

export default function ChildSafetyPage() {
  return <ChildSafety />;
}
