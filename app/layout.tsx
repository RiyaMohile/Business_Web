
import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito, Plus_Jakarta_Sans, Fraunces, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://thover.in/"),

  title: {
    default: "Thover",
    template: "%s | Thover",
  },

  description:
    "Discover local stores, shop products, and explore nearby businesses with Thover. Shop local and support local businesses.",

  applicationName: "Thover",

  openGraph: {
    type: "website",
    siteName: "Thover",
    title: "Thover",
    description:
      "Discover local stores, shop products, and explore nearby businesses with Thover.",
    images: [
      {
        url: "/icon.png",
        alt: "Thover",
      },
    ],
  },

  twitter: {
    card: "summary",
    title: "Thover",
    description:
      "Discover local stores and products with Thover.",
    images: ["/icon.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${nunito.variable} ${jakarta.variable} ${fraunces.variable} ${manrope.variable} ${jbMono.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
