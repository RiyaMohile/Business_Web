"use client";

import dynamic from "next/dynamic";
import type { PaymentLottieStatus } from "./PaymentLottieView";

export type { PaymentLottieStatus };

// lottie-web touches `document` on import, so it must not be prerendered.
const PaymentLottie = dynamic(() => import("./PaymentLottieView"), {
  ssr: false,
});

export default PaymentLottie;
