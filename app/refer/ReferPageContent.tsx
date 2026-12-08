"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Gift } from "lucide-react";

// Referral links shared from the app: https://thover.in/refer?ref_code=CODE
//
// - App installed (verified App Link): Android opens the app straight away and
//   this page never loads; the app fills the code at sign-up.
// - Android, app not installed: we send the visitor to the Play Store with the
//   code as the install referrer, and the app fills it after install.
// - Other devices: show the code with a Play Store link.

const PACKAGE_NAME = "com.thover.tv";

/** Codes are short alphanumerics; anything else is ignored. */
function readCode(params: URLSearchParams | null): string | null {
  const raw =
    params?.get("ref_code") ?? params?.get("referralCode") ?? params?.get("ref");
  const code = raw?.trim().toUpperCase();
  return code && /^[A-Z0-9_-]{3,32}$/.test(code) ? code : null;
}

function playStoreUrl(code: string | null): string {
  const base = `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`;
  return code
    ? `${base}&referrer=${encodeURIComponent(`ref_code=${code}`)}`
    : base;
}

/**
 * Chrome on Android: opens the app if installed (even when the App Link isn't
 * verified on that phone), otherwise falls back to the Play Store with the code.
 */
function androidIntentUrl(code: string | null): string {
  const path = code ? `refer?ref_code=${encodeURIComponent(code)}` : "";
  return (
    `intent://thover.in/${path}#Intent;scheme=https;package=${PACKAGE_NAME};` +
    `S.browser_fallback_url=${encodeURIComponent(playStoreUrl(code))};end`
  );
}

const noSubscribe = () => () => {};

/** False while prerendering; the real user agent once in the browser. */
function useIsAndroid(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => /Android/i.test(navigator.userAgent),
    () => false,
  );
}

export default function ReferPageContent() {
  const searchParams = useSearchParams();
  const code = readCode(searchParams);
  const isAndroid = useIsAndroid();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Some browsers block this without a tap; the button below covers that.
    if (isAndroid) window.location.replace(androidIntentUrl(code));
  }, [isAndroid, code]);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be unavailable (e.g. in-app browsers); the code is on screen.
    }
  };

  const getAppHref = isAndroid ? androidIntentUrl(code) : playStoreUrl(code);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-violet-50 to-white px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-purple-100 bg-white p-8 text-center shadow-xl shadow-purple-100">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
          <Gift className="h-8 w-8 text-violet-600" aria-hidden />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
          You&apos;re invited to Thover
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Join with your friend&apos;s referral code and claim your ₹100 Early
          Joiners Reward. Shop from local stores near you.
        </p>

        {code && (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Referral code
            </p>
            <button
              type="button"
              onClick={copyCode}
              className="mt-2 inline-flex items-center gap-3 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 px-6 py-3 font-mono text-xl font-bold tracking-widest text-violet-700 transition hover:bg-violet-100"
              aria-label={`Copy referral code ${code}`}
            >
              {code}
              {copied ? (
                <Check className="h-5 w-5 text-green-600" aria-hidden />
              ) : (
                <Copy className="h-5 w-5 text-violet-500" aria-hidden />
              )}
            </button>
            <p className="mt-2 h-4 text-xs text-green-600">
              {copied ? "Copied" : ""}
            </p>
          </div>
        )}

        <a
          href={getAppHref}
          className="mt-6 block w-full rounded-full bg-violet-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
        >
          {isAndroid ? "Open the Thover app" : "Get Thover on Google Play"}
        </a>

        <p className="mt-4 text-xs text-gray-400">
          {code
            ? "Your code is filled in automatically when you sign up in the app."
            : "Download the app to start shopping from stores near you."}
        </p>
      </div>
    </main>
  );
}
