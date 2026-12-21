"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Hash,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";

import type { Product } from "../../services/productApi";
import CategoryIcon from "./CategoryIcon";
import Tilt3D from "./Tilt3D";

// Thover lavender palette shared by the shop screens.
export const shopTheme = {
  bg: "#F8F3FF",
  ink: "#1E0B3D",
  inkSoft: "#6E6190",
  primary: "#7E22CE",
  primaryDark: "#5B21B6",
  line: "#ECE3FB",
};

/** Deep purple mesh used by the hero and the store cover. */
export const meshBackground =
  "radial-gradient(110% 90% at 0% 0%, #7C3AED 0%, rgba(124,58,237,0) 55%)," +
  "radial-gradient(80% 80% at 100% 0%, #C026D3 0%, rgba(192,38,211,0) 55%)," +
  "radial-gradient(90% 100% at 75% 120%, #4F46E5 0%, rgba(79,70,229,0) 60%)," +
  "#1E0B3D";

// ======================================================
// HELPERS
// ======================================================

/** Same maths as the product details page: price.amount is the MRP. */
export function getProductPricing(product: Product) {
  const mrp = Number(product.price?.amount || 0);
  const value = Number(product.discount?.value || 0);
  let price = mrp;
  if (product.discount?.type === "percentage") price = mrp - (mrp * value) / 100;
  if (product.discount?.type === "flat") price = mrp - value;
  price = Math.max(0, Math.round(price));
  const offPercent = mrp > 0 && price < mrp ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return { price, mrp, offPercent };
}

// The API sometimes sends category as a string and sometimes as an object.
export function categoryName(product: Product): string {
  const c = product.category as unknown;
  if (typeof c === "string") return c.trim();
  if (c && typeof c === "object" && "name" in c) return String((c as { name?: unknown }).name ?? "").trim();
  return "";
}

function getStock(product: Product): number | null {
  if (typeof product.totalStock === "number") return product.totalStock;
  if (product.inventory?.length) {
    return product.inventory.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
  }
  return null;
}

/** First image that has not been deleted. */
function getImage(product: Product): string | undefined {
  const media = (product.media || []) as { mediaUrl?: string; isDeleted?: boolean }[];
  return media.find((m) => m.mediaUrl && m.isDeleted !== true)?.mediaUrl;
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** Focuses the header's visible search box (products or 8-digit Store ID). */
export function focusHeaderSearch() {
  window.scrollTo({ top: 0, behavior: "smooth" });
  const inputs = Array.from(document.querySelectorAll<HTMLInputElement>("header input[type='text']"));
  inputs.find((el) => el.offsetParent !== null)?.focus();
}

/** Fades children up the first time they scroll into view. */
export function Reveal({ children, delayMs = 0, className = "" }: { children: ReactNode; delayMs?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={delay(delayMs)} className={`shop-reveal ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

/** True once the element has scrolled into view (stays true). */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** Counts up from 0 to `value` with an ease-out curve. */
function CountUp({ value, duration = 1400, delayMs = 0 }: { value: number; duration?: number; delayMs?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, duration, delayMs]);
  return <>{shown}</>;
}

/** Splits text into words that rise in one after another. */
function SplitWords({ text, startMs = 0, stepMs = 70, wordClassName = "" }: { text: string; startMs?: number; stepMs?: number; wordClassName?: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="anim-word" style={delay(startMs + i * stepMs)}>
            {/* Inner span so its own animation (e.g. gradient flow) doesn't replace the reveal. */}
            {wordClassName ? <span className={`inline-block ${wordClassName}`}>{word}</span> : word}
          </span>{" "}
        </span>
      ))}
    </>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  icon,
  action,
}: {
  eyebrow: string;
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`anim-heading mb-5 flex items-end justify-between gap-3 ${inView ? "is-visible" : ""}`}>
      <div>
        <p className="mb-1.5 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.24em] text-[#9333EA] sm:text-[11px]">
          <span className="anim-line h-px w-6 bg-gradient-to-r from-[#C4A1F5] to-[#9333EA]" />
          {eyebrow}
        </p>
        <h2 className="anim-title flex items-center gap-2 text-[21px] font-extrabold tracking-[-0.03em] text-[#1E0B3D] sm:text-[28px]">
          {icon}
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/** Four-point sparkle used as decoration. */
function Sparkle({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
    </svg>
  );
}

// ======================================================
// HERO
// ======================================================

function Hero({
  products,
  categoryCount,
  onShopNow,
}: {
  products: Product[];
  categoryCount: number;
  onShopNow: () => void;
}) {
  const showcase = useMemo(() => products.filter((p) => getImage(p)).slice(0, 3), [products]);
  const heroRef = useRef<HTMLElement>(null);
  const heroFrame = useRef(0);

  // Feed the pointer position (-0.5..0.5) to the 3D stage and the copy.
  const onHeroMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width - 0.5;
    const my = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(heroFrame.current);
    heroFrame.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", mx.toFixed(3));
      el.style.setProperty("--my", my.toFixed(3));
    });
  };
  const onHeroLeave = () => {
    cancelAnimationFrame(heroFrame.current);
    heroRef.current?.style.removeProperty("--mx");
    heroRef.current?.style.removeProperty("--my");
  };

  // Collage slots: [left%, top%, width%, rotation, float delay, depth px]
  const slots: [string, string, string, string, number, number][] = [
    ["30%", "12%", "44%", "-5deg", 0, 90],
    ["4%", "34%", "34%", "6deg", 900, 30],
    ["66%", "40%", "32%", "-8deg", 1700, 150],
  ];

  return (
    <section
      ref={heroRef}
      onPointerMove={onHeroMove}
      onPointerLeave={onHeroLeave}
      className="shop-fade-up relative isolate overflow-hidden rounded-[32px] text-white shadow-[0_30px_70px_-30px_rgba(76,29,149,0.7)]"
      style={{ background: meshBackground }}
    >
      {/* Fine grid, faded towards the edges */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)",
        }}
      />
      {/* Cursor spotlight */}
      <div className="anim-spotlight -z-10" aria-hidden="true" />
      {/* Rising glow dots */}
      {[
        ["12%", 0, "7s", 6],
        ["28%", 2200, "9s", 4],
        ["52%", 1200, "8s", 5],
        ["71%", 3400, "10s", 4],
        ["88%", 600, "7.5s", 6],
      ].map(([left, d, dur, size]) => (
        <span
          key={String(left)}
          aria-hidden="true"
          className="anim-rise pointer-events-none absolute bottom-0 -z-10 rounded-full bg-[#F0ABFC] shadow-[0_0_12px_3px_rgba(240,171,252,0.7)]"
          style={{ left: left as string, width: size as number, height: size as number, "--delay": `${d}ms`, "--dur": dur } as CSSProperties}
        />
      ))}
      <Sparkle className="shop-twinkle absolute left-[46%] top-[14%] h-4 w-4 text-[#F0ABFC]" style={delay(0)} />
      <Sparkle className="shop-twinkle absolute left-[8%] top-[78%] h-3 w-3 text-[#C4B5FD]" style={delay(1200)} />
      <Sparkle className="shop-twinkle absolute right-[6%] top-[10%] h-5 w-5 text-white/80" style={delay(600)} />

      <div className="grid items-center gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.05fr_1fr] lg:px-14 lg:py-14">
        {/* Copy */}
        <div className="hero-copy relative z-10">
          <span
            style={delay(80)}
            className="shop-fade-up inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur-md sm:text-[11px]"
          >
            <Sparkles size={13} className="text-[#F0ABFC]" />
            Thover Exclusive
          </span>

          <h1 className="mt-4 text-[32px] font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-[46px] lg:text-[58px]">
            <SplitWords text="The best of your city," startMs={150} />
            <br />
            <SplitWords
              text="delivered from local stores."
              startMs={500}
              wordClassName="anim-gradient-flow bg-gradient-to-r from-[#F5D0FE] via-[#C7D2FE] to-[#F5D0FE] bg-clip-text pb-1 text-transparent"
            />
          </h1>

          <p
            style={delay(850)}
            className="shop-fade-up mt-4 max-w-[460px] text-[13.5px] leading-relaxed text-white/70 sm:text-[16px]"
          >
            Discover handpicked products from trusted neighbourhood shops, all in one place.
          </p>

          <div style={delay(950)} className="shop-fade-up mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onShopNow}
              className="anim-sheen group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-bold text-[#4C1D95] shadow-[0_12px_30px_-10px_rgba(255,255,255,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-12px_rgba(255,255,255,0.7)] active:scale-95 sm:text-[15px]"
            >
              Shop Now
              <span className="anim-nudge inline-flex">
                <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </button>
            <button
              type="button"
              onClick={focusHeaderSearch}
              className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-[14px] font-bold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 active:scale-95 sm:text-[15px]"
            >
              <Hash size={16} className="transition-transform duration-500 group-hover:rotate-[20deg]" />
              Find by Store ID
            </button>
          </div>

          {/* Mini stats */}
          <div style={delay(1050)} className="shop-fade-up mt-7 flex items-center gap-5">
            {showcase.length > 0 && (
              <div className="flex -space-x-3">
                {showcase.map((p, i) => (
                  <span key={p._id} className="anim-bob inline-flex" style={delay(i * 350)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getImage(p)}
                      alt=""
                      className="h-10 w-10 rounded-full border-2 border-[#2E1065] bg-white object-cover transition-transform duration-300 hover:z-10 hover:scale-125"
                    />
                  </span>
                ))}
              </div>
            )}
            <div className="text-[12.5px] leading-tight text-white/70 sm:text-[13.5px]">
              <span className="block text-[16px] font-extrabold text-white sm:text-[18px]">
                <CountUp value={products.length} delayMs={1100} /> {products.length === 1 ? "product" : "products"}
              </span>
              across <CountUp value={categoryCount} delayMs={1100} /> {categoryCount === 1 ? "category" : "categories"} near you
            </div>
          </div>
        </div>

        {/* Floating 3D product collage (desktop & tablet) */}
        {showcase.length > 0 && (
          <div className="relative hidden h-[340px] [perspective:1100px] sm:block lg:h-[380px]">
            <div className="hero-stage absolute inset-0">
              <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A855F7]/40 blur-3xl" />

              {/* Orbit rings, tilted into the scene */}
              {[
                { size: "92%", tilt: "rotateX(74deg) rotateY(-12deg)", spin: "22s", z: -40 },
                { size: "70%", tilt: "rotateX(68deg) rotateY(18deg)", spin: "16s", z: 20 },
              ].map((ring) => (
                <div
                  key={ring.size}
                  className="pointer-events-none absolute left-1/2 top-1/2 aspect-square"
                  style={{
                    width: ring.size,
                    transform: `translate(-50%, -50%) translateZ(${ring.z}px) ${ring.tilt}`,
                  }}
                >
                  <div
                    className="orbit-ring absolute inset-0 rounded-full border-[1.5px] border-white/40 shadow-[0_0_24px_rgba(232,121,249,0.25)]"
                    style={{ "--spin": ring.spin } as CSSProperties}
                  >
                    <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F0ABFC] shadow-[0_0_16px_4px_rgba(240,171,252,0.8)]" />
                  </div>
                </div>
              ))}

              {showcase.map((p, i) => {
                const [left, top, width, rot, d, depth] = slots[i];
                const { price } = getProductPricing(p);
                return (
                  <div
                    key={p._id}
                    className="absolute"
                    style={{ left, top, width, transform: `translateZ(${depth}px)` }}
                  >
                    <div
                      className="shop-float rounded-[22px] border border-white/25 bg-white/15 p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md"
                      style={{ "--rot": rot, "--delay": `${d}ms` } as CSSProperties}
                    >
                      <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-[16px] bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={getImage(p)} alt={p.topic} className="h-full w-full object-contain p-2" />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 px-1 pb-0.5">
                        <span className="truncate text-[11.5px] font-semibold capitalize text-white/90">{p.topic}</span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#4C1D95]">
                          ₹{price}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ======================================================
// TRUST ROW
// ======================================================

const perks = [
  { icon: Store, title: "Local Stores", text: "Shops from your city" },
  { icon: Truck, title: "Fast Delivery", text: "Straight from the store" },
  { icon: ShieldCheck, title: "Secure Payments", text: "Protected by Razorpay" },
];

function TrustRow() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {perks.map((perk, i) => {
        const Icon = perk.icon;
        return (
          <div
            key={perk.title}
            style={delay(200 + i * 90)}
            className="shop-fade-up group flex flex-col items-center gap-2 rounded-[20px] border border-[#ECE3FB] bg-white/80 px-2 py-3 text-center backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-[#DCC9F7] hover:shadow-[0_18px_32px_-18px_rgba(76,29,149,0.45)] sm:flex-row sm:gap-3 sm:px-5 sm:py-4 sm:text-left"
          >
            <span
              className="anim-bob flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3E8FF] to-[#E4D2FD] text-[#7E22CE] sm:h-11 sm:w-11"
              style={delay(i * 450)}
            >
              <Icon size={19} strokeWidth={2.2} className="anim-wiggle-hover" />
            </span>
            <span>
              <span className="block text-[11.5px] font-extrabold leading-tight text-[#1E0B3D] sm:text-[14.5px]">{perk.title}</span>
              <span className="mt-0.5 hidden text-[12.5px] text-[#7D72A0] sm:block">{perk.text}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ======================================================
// CATEGORIES
// ======================================================

const tileTints = [
  ["#FFF1F7", "#FBD3E6"],
  ["#EEFBF3", "#CDEFD9"],
  ["#F3EEFF", "#DCCCFB"],
  ["#FFF8E6", "#FBE7B0"],
  ["#EEF5FF", "#CFE0FA"],
  ["#FFF0EA", "#FBD5C6"],
];

function CategoryCards({
  categories,
  active,
  onSelect,
}: {
  categories: { name: string; count: number }[];
  active: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 pt-1 [scrollbar-width:none] sm:gap-4">
      {categories.map((cat, i) => {
        const selected = active === cat.name;
        const [from, to] = tileTints[i % tileTints.length];
        return (
          <Tilt3D key={cat.name} max={16} scale={1.04} className="shrink-0 snap-start rounded-[24px]">
          <button
            type="button"
            onClick={() => onSelect(selected ? "All" : cat.name)}
            style={delay(i * 60)}
            className={`shop-fade-up group flex w-[104px] shrink-0 snap-start flex-col items-center rounded-[24px] border bg-white p-2.5 pb-3 text-center transition-all duration-300 hover:-translate-y-1 sm:w-[132px] ${
              selected
                ? "border-[#A855F7] shadow-[0_16px_30px_-14px_rgba(126,34,206,0.55)] ring-2 ring-[#A855F7]/25"
                : "border-[#ECE3FB] shadow-[0_8px_20px_-14px_rgba(76,29,149,0.3)] hover:border-[#DCC9F7] hover:shadow-[0_18px_32px_-16px_rgba(76,29,149,0.4)]"
            }`}
          >
            <span
              className="flex aspect-square w-full items-center justify-center rounded-[18px]"
              style={{ background: `linear-gradient(150deg, ${from}, ${to})` }}
            >
              <span className="tilt-depth flex h-[68%] w-[68%]" style={{ "--depth": "22px" } as CSSProperties}>
                <span className={`flex h-full w-full ${selected ? "anim-bob" : ""}`}>
                  <CategoryIcon
                    name={cat.name}
                    className="h-full w-full drop-shadow-[0_10px_12px_rgba(76,29,149,0.28)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-hover:scale-115"
                  />
                </span>
              </span>
            </span>
            <span className="mt-2.5 line-clamp-1 w-full text-[12.5px] font-bold text-[#1E0B3D] sm:text-[13.5px]">
              {cat.name}
            </span>
            <span className="text-[10.5px] font-semibold text-[#9C92BA] sm:text-[11.5px]">
              {cat.count} {cat.count === 1 ? "item" : "items"}
            </span>
          </button>
          </Tilt3D>
        );
      })}
    </div>
  );
}

export function FilterChips({
  categories,
  active,
  onSelect,
}: {
  categories: string[];
  active: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {["All", ...categories].map((name) => {
        const selected = active === name;
        return (
          <button
            key={name}
            type="button"
            onClick={() => onSelect(name)}
            className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-300 active:scale-95 sm:px-5 sm:text-sm ${
              selected
                ? "anim-pop bg-[#1E0B3D] text-white shadow-[0_10px_20px_-10px_rgba(30,11,61,0.7)]"
                : "border border-[#E4D8F7] bg-white text-[#3B2A63] hover:-translate-y-0.5 hover:border-[#B794F4] hover:text-[#7E22CE]"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

// ======================================================
// STORE ID BAND
// ======================================================

function StoreIdBand() {
  return (
    <Reveal>
      <section className="relative overflow-hidden rounded-[28px] border border-[#E4D2FD] bg-gradient-to-r from-[#F3E8FF] via-[#FAF5FF] to-[#FCE7F3] px-6 py-6 sm:px-10 sm:py-8">
        <Sparkle className="shop-twinkle absolute right-[30%] top-4 h-4 w-4 text-[#C084FC]" />
        <Sparkle className="shop-twinkle absolute bottom-5 right-[8%] h-3 w-3 text-[#E879F9]" style={delay(900)} />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="anim-bob relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[20px] text-white shadow-[0_14px_28px_-12px_rgba(109,40,217,0.8)]">
              {/* Spinning conic border */}
              <span className="anim-spin-slow absolute inset-[-50%] bg-[conic-gradient(from_0deg,#A855F7,#F0ABFC,#6D28D9,#C4B5FD,#A855F7)]" />
              <span className="absolute inset-[2px] rounded-[18px] bg-gradient-to-br from-[#A855F7] to-[#6D28D9]" />
              <Hash size={26} strokeWidth={2.5} className="relative" />
            </span>
            <div>
              <h3 className="text-[17px] font-extrabold tracking-[-0.02em] text-[#1E0B3D] sm:text-[21px]">
                Have a Store ID?
              </h3>
              <p className="mt-0.5 text-[13px] text-[#6E6190] sm:text-[14.5px]">
                Type any 8-digit Store ID to open that shop instantly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={focusHeaderSearch}
            className="anim-sheen group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#1E0B3D] px-6 py-3 text-[14px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(30,11,61,0.9)] transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
          >
            Search a store
            <span className="anim-nudge inline-flex">
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </section>
    </Reveal>
  );
}

// ======================================================
// PRODUCT CARD
// ======================================================

export function ShopProductCard({
  product,
  onOpen,
  onAdd,
  adding = false,
}: {
  product: Product;
  onOpen: (id: string) => void;
  /** Adds straight to cart; without it the + button opens the product. */
  onAdd?: () => void;
  adding?: boolean;
}) {
  const { price, mrp, offPercent } = getProductPricing(product);
  const stock = getStock(product);
  const soldOut = stock === 0;
  const image = getImage(product);
  const category = categoryName(product);
  // Bumped on every + click so the burst animation replays.
  const [burst, setBurst] = useState(0);

  return (
    <Tilt3D className="h-full rounded-[26px]" max={9}>
    <div
      onClick={() => onOpen(product._id)}
      className="group flex h-full cursor-pointer flex-col rounded-[26px] border border-[#ECE3FB] bg-white p-2 shadow-[0_10px_30px_-20px_rgba(76,29,149,0.35)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#DCC9F7] hover:shadow-[0_28px_50px_-24px_rgba(76,29,149,0.45)] active:scale-[0.98]"
    >
      <div className="shop-shine relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#F7F4FB]">
        {image ? (
          <>
            {/* Ambient glow: the same photo, heavily blurred, tints the frame to the product. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="tilt-depth absolute inset-0 h-full w-full scale-150 object-cover opacity-30 blur-3xl saturate-150"
              style={{ "--depth": "-18px" } as CSSProperties}
            />
            <div className="absolute inset-0 bg-white/45" />
            {/* The full product, never cropped; multiply melts white photo backgrounds into the glow. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={product.topic || "Product"}
              loading="lazy"
              className="tilt-depth relative h-full w-full object-contain p-3 mix-blend-multiply group-hover:scale-[1.07] sm:p-4"
              style={{ "--depth": "16px" } as CSSProperties}
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <CategoryIcon name={category} className="h-1/2 w-1/2 opacity-80" />
          </div>
        )}

        {offPercent > 0 && (
          <span className="anim-pulse-ring absolute left-2.5 top-2.5 z-[2] rounded-full bg-[#1E0B3D]/85 px-2.5 py-1 text-[10.5px] font-extrabold tracking-wide text-white backdrop-blur">
            {offPercent}% OFF
          </span>
        )}

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
            <span className="rounded-full bg-[#1E0B3D] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
              Sold out
            </span>
          </div>
        )}

        {/* Floating add button */}
        {!soldOut && (
          <button
            type="button"
            aria-label={onAdd ? "Add to cart" : "View product"}
            disabled={adding}
            onClick={(e) => {
              e.stopPropagation();
              setBurst((b) => b + 1);
              if (onAdd) onAdd();
              else onOpen(product._id);
            }}
            className="group/add absolute bottom-2.5 right-2.5 z-[2] flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#7E22CE] shadow-[0_10px_22px_-8px_rgba(76,29,149,0.55)] transition-all duration-300 hover:scale-110 hover:bg-gradient-to-br hover:from-[#A855F7] hover:to-[#6D28D9] hover:text-white active:scale-90 disabled:cursor-wait sm:h-11 sm:w-11"
          >
            {adding ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Plus size={20} strokeWidth={2.6} className="transition-transform duration-300 group-hover/add:rotate-90" />
            )}
            {burst > 0 && (
              <span key={burst} className="pointer-events-none absolute inset-0" aria-hidden="true">
                <span className="anim-burst-ring absolute inset-0 rounded-full border-2 border-[#A855F7]" />
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <span
                    key={a}
                    className="anim-spark absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#C084FC]"
                    style={{ "--a": `${a}deg` } as CSSProperties}
                  />
                ))}
              </span>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3 sm:px-2.5">
        {category && (
          <p className="mb-0.5 line-clamp-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#A79CC4] sm:text-[11px]">
            {category}
          </p>
        )}
        <h3 className="line-clamp-1 text-[14px] font-bold capitalize tracking-[-0.01em] text-[#1E0B3D] sm:text-[15px]">
          {product.topic || "Untitled Product"}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-[18px] font-extrabold tracking-[-0.03em] text-[#1E0B3D] sm:text-[20px]">₹{price}</span>
            {offPercent > 0 && <span className="text-[12px] font-medium text-[#A79CC4] line-through">₹{mrp}</span>}
          </div>
        </div>
      </div>
    </div>
    </Tilt3D>
  );
}

// ======================================================
// LOADING SKELETON
// ======================================================

export function ShopHomeSkeleton({ withBanner = true }: { withBanner?: boolean }) {
  return (
    <div className="flex flex-col gap-8 lg:gap-12">
      {withBanner && <div className="shop-shimmer h-[340px] rounded-[32px] lg:h-[440px]" />}
      <div className="flex gap-3 overflow-hidden sm:gap-4">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="shop-shimmer h-[150px] w-[104px] shrink-0 rounded-[24px] sm:h-[180px] sm:w-[132px]" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="rounded-[26px] border border-[#ECE3FB] bg-white p-2">
            <div className="shop-shimmer aspect-square rounded-[20px]" />
            <div className="space-y-2 px-2 pb-2 pt-3">
              <div className="shop-shimmer h-2.5 w-1/3 rounded-full" />
              <div className="shop-shimmer h-3.5 w-3/4 rounded-full" />
              <div className="shop-shimmer h-4 w-1/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ======================================================
// HOME LAYOUT
// ======================================================

interface ShopHomeProps {
  products: Product[];
  /** True while a search query is active: hides hero and categories. */
  searching: boolean;
  onProductClick: (id: string) => void;
}

export default function ShopHome({ products, searching, onProductClick }: ShopHomeProps) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const name = categoryName(p);
      if (name) counts.set(name, (counts.get(name) || 0) + 1);
    }
    return Array.from(counts, ([name, count]) => ({ name, count }));
  }, [products]);

  // If the selected category disappears (new address or search), fall back to All.
  const currentCategory =
    activeCategory !== "All" && !categories.some((c) => c.name === activeCategory) ? "All" : activeCategory;

  const visible =
    currentCategory === "All" ? products : products.filter((p) => categoryName(p) === currentCategory);

  const scrollToProducts = () =>
    document.getElementById("shop-products")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="flex flex-col gap-8 font-[family-name:var(--font-jakarta)] lg:gap-12">
      {!searching && (
        <div className="flex flex-col gap-3 lg:gap-4">
          <Hero products={products} categoryCount={categories.length} onShopNow={scrollToProducts} />
          <TrustRow />
        </div>
      )}

      {!searching && categories.length > 0 && (
        <section id="shop-categories" className="scroll-mt-[140px]">
          <SectionHeading eyebrow="Explore" title="Shop by Category" />
          <CategoryCards categories={categories} active={currentCategory} onSelect={setActiveCategory} />
        </section>
      )}

      <section id="shop-products" className="scroll-mt-[140px]">
        <SectionHeading
          eyebrow={searching ? "Results" : "Curated for you"}
          title={searching ? "Search Results" : currentCategory === "All" ? "Trending Products" : currentCategory}
          icon={!searching && <TrendingUp size={24} className="text-[#A855F7]" strokeWidth={2.6} />}
          action={
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#6E6190] ring-1 ring-[#ECE3FB]">
              <BadgeCheck size={14} className="text-[#7E22CE]" />
              {visible.length} {visible.length === 1 ? "item" : "items"}
            </span>
          }
        />

        {categories.length > 0 && (
          <div className="mb-5">
            <FilterChips
              categories={categories.map((c) => c.name)}
              active={currentCategory}
              onSelect={setActiveCategory}
            />
          </div>
        )}

        {/* key: replay the reveal when the filter changes */}
        <div
          key={currentCategory}
          className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5"
        >
          {visible.map((product, i) => (
            <Reveal key={product._id || `p-${i}`} delayMs={(i % 5) * 70} className="h-full">
              <ShopProductCard product={product} onOpen={onProductClick} />
            </Reveal>
          ))}
        </div>
      </section>

      {!searching && <StoreIdBand />}
    </div>
  );
}
