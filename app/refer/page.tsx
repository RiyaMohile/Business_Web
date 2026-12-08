import type { Metadata } from "next";
import { Suspense } from "react";
import ReferPageContent from "./ReferPageContent";

export const metadata: Metadata = {
  title: "You're invited to Thover",
  description:
    "Join Thover with a friend's referral code and claim your Early Joiners Reward. Shop from local stores near you.",

  alternates: {
    canonical: "https://thover.in/refer",
  },

  openGraph: {
    type: "website",
    url: "https://thover.in/refer",
    siteName: "Thover",
    title: "You're invited to Thover",
    description:
      "Join Thover with a friend's referral code and claim your Early Joiners Reward.",
    images: [
      {
        url: "https://thover.in/icon.png",
        alt: "Thover",
      },
    ],
  },

  twitter: {
    card: "summary",
    title: "You're invited to Thover",
    description:
      "Join Thover with a friend's referral code and claim your Early Joiners Reward.",
    images: ["https://thover.in/icon.png"],
  },

  // Every referral link is a copy of this page with a different code.
  robots: {
    index: false,
    follow: true,
  },
};

export default function ReferPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-gray-500">
          Opening Thover...
        </div>
      }
    >
      <ReferPageContent />
    </Suspense>
  );
}
