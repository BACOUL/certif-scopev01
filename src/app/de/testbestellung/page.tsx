import type { Metadata } from "next";
import RecoveryPage from "@/components/review/RecoveryPage";
import { recoveryCopy } from "@/components/review/recovery-copy";

export const metadata: Metadata = {
  title: recoveryCopy.de.title + " | Certif-Scope",
  robots: { index: false, follow: false },
};

export default function ReviewCheckoutReturn() {
  return <RecoveryPage locale="de" />;
}
