import type { Metadata } from "next";
import { DeleteAccount } from "@/components/DeleteAccount";

export const metadata: Metadata = {
  title: "Delete your account or data",
  description: "How to delete your Weebo account, what we delete and keep, and how to ask us to remove some of your data without closing your account.",
  alternates: { canonical: "/delete-account" },
};

export default function DeleteAccountPage() {
  return <DeleteAccount />;
}
