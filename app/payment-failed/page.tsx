"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import PaymentLottie from "../components/payment/PaymentLottie";

/**
 * Shown when a payment does not go through.
 *
 * Query params (both optional):
 *   message  – why it failed, shown to the user
 *   order_id – the order the payment was for
 *
 * The cart and checkoutData in localStorage are left untouched, so
 * "Try Again" returns to checkout with the same items.
 */
function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const message =
    searchParams.get("message") ||
    "Your payment could not be completed. If any amount was deducted, it will be refunded to your account.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF9FF] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E3DDF3] bg-white p-8 text-center shadow-sm">
        <div className="flex justify-center">
          <PaymentLottie status="failed" size={180} />
        </div>

        <h1 className="mt-2 text-2xl font-bold text-[#32106A]">
          Payment Failed
        </h1>

        <p className="mt-2 text-sm text-[#7182A6]">{message}</p>

        {orderId && (
          <p className="mt-4 break-all text-xs text-[#8B82A6]">
            Order ID: {orderId}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            window.location.href = "/checkout";
          }}
          className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#7135E8] to-[#6D28D9] px-5 py-3 text-sm font-bold text-white"
        >
          Try Again
        </button>

        <button
          type="button"
          onClick={() => {
            window.location.href = "/cart";
          }}
          className="mt-3 w-full rounded-lg border border-[#E3DDF3] px-5 py-3 text-sm font-semibold text-[#32106A]"
        >
          Go to Cart
        </button>
      </div>
    </main>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 size={35} className="animate-spin text-[#7135E8]" />
        </div>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}
