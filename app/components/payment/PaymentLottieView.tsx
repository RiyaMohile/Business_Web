"use client";

import { Lottie } from "lottie-react";

export type PaymentLottieStatus = "processing" | "success" | "failed";

// Same animations as the customer app (assets/lottie), served from public/lottie.
const FILES: Record<PaymentLottieStatus, string> = {
  processing: "/lottie/payment_card.json",
  success: "/lottie/payment_card.json",
  failed: "/lottie/payment_failed.json",
};

export default function PaymentLottieView({
  status,
  size = 220,
}: {
  status: PaymentLottieStatus;
  size?: number;
}) {
  return (
    <Lottie
      // segment is read at load time: remount when the status changes.
      key={status}
      src={FILES[status]}
      autoplay
      // As in the app: processing loops frames 0–50, success and failed play once.
      segment={status === "processing" ? [0, 50] : undefined}
      loop={status === "processing"}
      style={{ width: size, height: size }}
    />
  );
}
