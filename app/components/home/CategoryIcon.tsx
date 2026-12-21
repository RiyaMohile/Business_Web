"use client";

import { useId } from "react";
import type { ReactNode } from "react";

// Flat, softly shaded category illustrations (64×64), picked by category name.

type Draw = (g: (name: string) => string) => ReactNode;

/** Linear gradient helper: top → bottom. */
function grad(id: string, from: string, to: string) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </linearGradient>
  );
}

const shadow = <ellipse cx="32" cy="58" rx="16" ry="2.5" fill="#4C1D95" opacity="0.12" />;

const icons: Record<string, { defs: (g: (n: string) => string) => ReactNode; draw: Draw }> = {
  // Shampoo / haircare: pump bottle
  hair: {
    defs: (g) => (
      <>
        {grad(g("a"), "#F9A8D4", "#EC4899")}
        {grad(g("b"), "#FDF2F8", "#FBCFE8")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="27" y="6" width="14" height="4" rx="2" fill="#9D174D" />
        <rect x="30" y="9" width="5" height="8" fill="#BE185D" />
        <rect x="26" y="15" width="13" height="6" rx="2" fill="#DB2777" />
        <rect x="19" y="20" width="27" height="37" rx="9" fill={`url(#${g("a")})`} />
        <rect x="23" y="30" width="19" height="16" rx="4" fill={`url(#${g("b")})`} />
        <path d="M32.5 35.5c1.6-2.4 5.2-1 3.6 1.9l-3.6 3.6-3.6-3.6c-1.6-2.9 2-4.3 3.6-1.9z" fill="#EC4899" />
        <rect x="22" y="23" width="3" height="28" rx="1.5" fill="#fff" opacity="0.35" />
      </>
    ),
  },
  // Skincare: cream jar
  skin: {
    defs: (g) => (
      <>
        {grad(g("a"), "#A7F3D0", "#34D399")}
        {grad(g("b"), "#FFFFFF", "#ECFDF5")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="13" y="20" width="38" height="11" rx="5" fill={`url(#${g("a")})`} />
        <rect x="15" y="29" width="34" height="27" rx="8" fill={`url(#${g("b")})`} stroke="#A7F3D0" strokeWidth="1.5" />
        <circle cx="32" cy="42" r="6" fill="#6EE7B7" />
        <path d="M32 38.5c2 2.2 2 4.8 0 7-2-2.2-2-4.8 0-7z" fill="#fff" />
        <rect x="18" y="22" width="10" height="2.5" rx="1.2" fill="#fff" opacity="0.6" />
      </>
    ),
  },
  // Lipstick
  lip: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FB7185", "#BE123C")}
        {grad(g("b"), "#FDE68A", "#D97706")}
        {grad(g("c"), "#57534E", "#1C1917")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M26 24V13c0-3 3-6 8-7v18z" fill={`url(#${g("a")})`} />
        <rect x="24" y="23" width="16" height="10" rx="2" fill={`url(#${g("b")})`} />
        <rect x="21" y="32" width="22" height="25" rx="4" fill={`url(#${g("c")})`} />
        <rect x="24" y="35" width="3" height="18" rx="1.5" fill="#fff" opacity="0.25" />
        <rect x="27" y="12" width="2" height="9" rx="1" fill="#fff" opacity="0.45" />
      </>
    ),
  },
  // Nail polish (hand & foot care)
  nail: {
    defs: (g) => (
      <>
        {grad(g("a"), "#C4B5FD", "#7C3AED")}
        {grad(g("b"), "#44403C", "#0C0A09")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="27" y="5" width="10" height="20" rx="3" fill={`url(#${g("b")})`} />
        <rect x="24" y="23" width="16" height="5" rx="2" fill="#E7E5E4" />
        <path d="M17 38c0-6 5-11 15-11s15 5 15 11v12c0 4-3 7-7 7H24c-4 0-7-3-7-7z" fill={`url(#${g("a")})`} />
        <path d="M22 37c1-3 4-5 8-5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" fill="none" />
      </>
    ),
  },
  // Perfume / body mist
  perfume: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FED7AA", "#FB923C")}
        {grad(g("b"), "#FDE68A", "#CA8A04")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="26" y="6" width="12" height="9" rx="3" fill={`url(#${g("b")})`} />
        <rect x="29" y="14" width="6" height="6" fill="#A16207" />
        <rect x="15" y="20" width="34" height="37" rx="10" fill={`url(#${g("a")})`} />
        <rect x="21" y="29" width="22" height="14" rx="3" fill="#fff" opacity="0.75" />
        <circle cx="32" cy="36" r="3.5" fill="#FB923C" />
        <rect x="18" y="24" width="3" height="28" rx="1.5" fill="#fff" opacity="0.35" />
      </>
    ),
  },
  // Beauty accessories: hand mirror
  mirror: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FBCFE8", "#F472B6")}
        {grad(g("b"), "#E0F2FE", "#7DD3FC")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="28.5" y="36" width="7" height="21" rx="3.5" fill="#DB2777" />
        <circle cx="32" cy="24" r="17" fill={`url(#${g("a")})`} />
        <circle cx="32" cy="24" r="12.5" fill={`url(#${g("b")})`} />
        <path d="M25 21c1-4 4-6 8-6.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
        <circle cx="45" cy="10" r="2" fill="#FBBF24" />
        <circle cx="49" cy="16" r="1.3" fill="#FBBF24" />
      </>
    ),
  },
  // Jewellery: necklace
  jewel: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FDE68A", "#D97706")}
        {grad(g("b"), "#F9A8D4", "#DB2777")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M12 10c0 18 9 30 20 30s20-12 20-30" stroke={`url(#${g("a")})`} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        {[18, 24, 40, 46].map((x, i) => (
          <circle key={x} cx={x} cy={[27, 33.5, 33.5, 27][i]} r="2.6" fill="#F59E0B" />
        ))}
        <path d="M32 40l7 7-7 10-7-10z" fill={`url(#${g("b")})`} />
        <path d="M32 40l3 7h-6z" fill="#fff" opacity="0.5" />
      </>
    ),
  },
  // Home decor: vase with plant
  decor: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FDBA74", "#C2410C")}
        {grad(g("b"), "#86EFAC", "#16A34A")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M32 30C30 20 24 13 16 11c1 9 7 16 16 19z" fill={`url(#${g("b")})`} />
        <path d="M32 30c2-10 8-17 16-19-1 9-7 16-16 19z" fill={`url(#${g("b")})`} />
        <path d="M32 30c0-9 0-16 0-23" stroke="#15803D" strokeWidth="2" />
        <path d="M24 30h16l-2 4c5 3 8 8 8 13 0 6-5 10-14 10s-14-4-14-10c0-5 3-10 8-13z" fill={`url(#${g("a")})`} />
        <path d="M21 46h22" stroke="#fff" strokeWidth="2" opacity="0.5" />
      </>
    ),
  },
  // Toys: teddy bear
  toy: {
    defs: (g) => (
      <>
        {grad(g("a"), "#E7B98A", "#B7793F")}
        {grad(g("b"), "#F8E1C8", "#EBC79E")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <circle cx="18" cy="13" r="6" fill={`url(#${g("a")})`} />
        <circle cx="46" cy="13" r="6" fill={`url(#${g("a")})`} />
        <circle cx="18" cy="13" r="3" fill="#F4C9A0" />
        <circle cx="46" cy="13" r="3" fill="#F4C9A0" />
        <ellipse cx="32" cy="45" rx="15" ry="12" fill={`url(#${g("a")})`} />
        <ellipse cx="32" cy="47" rx="8" ry="7" fill={`url(#${g("b")})`} />
        <circle cx="32" cy="23" r="15" fill={`url(#${g("a")})`} />
        <ellipse cx="32" cy="28" rx="6.5" ry="5" fill={`url(#${g("b")})`} />
        <circle cx="26" cy="20" r="2" fill="#3B1D0E" />
        <circle cx="38" cy="20" r="2" fill="#3B1D0E" />
        <ellipse cx="32" cy="26" rx="2.4" ry="1.8" fill="#3B1D0E" />
        <path d="M30 29.5c1.2 1.2 2.8 1.2 4 0" stroke="#3B1D0E" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  // Baby products: feeding bottle
  baby: {
    defs: (g) => (
      <>
        {grad(g("a"), "#BAE6FD", "#38BDF8")}
        {grad(g("b"), "#FFFFFF", "#F0F9FF")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M28 14c0-5 2-8 4-8s4 3 4 8z" fill="#FCD34D" />
        <rect x="23" y="13" width="18" height="7" rx="2.5" fill={`url(#${g("a")})`} />
        <rect x="21" y="19" width="22" height="38" rx="8" fill={`url(#${g("b")})`} stroke="#7DD3FC" strokeWidth="1.5" />
        <rect x="22.5" y="38" width="19" height="17.5" rx="6.5" fill="#FEF9C3" />
        {[27, 32, 37].map((y) => (
          <rect key={y} x="35" y={y - 2} width="5" height="1.6" rx="0.8" fill="#38BDF8" />
        ))}
        <rect x="24" y="22" width="3" height="30" rx="1.5" fill="#fff" opacity="0.8" />
      </>
    ),
  },
  // Clothing / fashion / winter wear: sweater
  wear: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FCA5A5", "#DC2626")}
        {grad(g("b"), "#FEE2E2", "#FECACA")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M24 8l8 5 8-5 14 7 4 15-9 3-2-6v30H17V27l-2 6-9-3 4-15z" fill={`url(#${g("a")})`} />
        <path d="M24 8c2 4 5 6 8 6s6-2 8-6" stroke="#991B1B" strokeWidth="2" fill="none" />
        {[22, 32, 42].map((x) => (
          <path key={x} d={`M${x - 4} 36l4-4 4 4-4 4z`} fill={`url(#${g("b")})`} />
        ))}
        <rect x="17" y="51" width="30" height="6" fill="#B91C1C" />
      </>
    ),
  },
  // Footwear: sneaker
  shoe: {
    defs: (g) => (
      <>
        {grad(g("a"), "#93C5FD", "#2563EB")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M8 36c0-8 2-16 4-20h13c1 6 4 9 10 11l14 4c5 1.5 8 5 8 9v4H8z" fill={`url(#${g("a")})`} />
        <rect x="6" y="44" width="54" height="9" rx="4.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${24 + i * 5} ${24 + i * 2}l5 -3`} stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        ))}
        <path d="M12 19h10" stroke="#fff" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
      </>
    ),
  },
  // Bags
  bag: {
    defs: (g) => <>{grad(g("a"), "#FDBA74", "#C2410C")}</>,
    draw: (g) => (
      <>
        {shadow}
        <path d="M22 22v-4a10 10 0 0120 0v4" stroke="#7C2D12" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M12 24c0-2 1.5-3 3-3h34c1.5 0 3 1 3 3l-3 29c-.2 2-2 4-4 4H19c-2 0-3.8-2-4-4z" fill={`url(#${g("a")})`} />
        <rect x="27" y="32" width="10" height="7" rx="2" fill="#FED7AA" />
      </>
    ),
  },
  // Electronics: phone
  phone: {
    defs: (g) => (
      <>
        {grad(g("a"), "#475569", "#0F172A")}
        {grad(g("b"), "#A5B4FC", "#6366F1")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <rect x="18" y="5" width="28" height="52" rx="7" fill={`url(#${g("a")})`} />
        <rect x="21" y="10" width="22" height="40" rx="3" fill={`url(#${g("b")})`} />
        <rect x="28" y="7" width="8" height="1.6" rx="0.8" fill="#94A3B8" />
        <path d="M24 16l10 -4" stroke="#fff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      </>
    ),
  },
  // Grocery / food: basket
  grocery: {
    defs: (g) => (
      <>
        {grad(g("a"), "#FCD34D", "#D97706")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <circle cx="24" cy="24" r="8" fill="#EF4444" />
        <path d="M24 16c1-3 3-4 5-4" stroke="#15803D" strokeWidth="2" fill="none" />
        <path d="M36 12c4 2 7 8 6 14-5 0-8-4-9-9z" fill="#22C55E" />
        <ellipse cx="40" cy="27" rx="7" ry="5" fill="#F97316" />
        <path d="M8 30h48l-5 22c-.5 3-3 5-6 5H19c-3 0-5.5-2-6-5z" fill={`url(#${g("a")})`} />
        {[22, 32, 42].map((x) => (
          <path key={x} d={`M${x} 35v16`} stroke="#92400E" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        ))}
      </>
    ),
  },
  // Fallback: shopping bag
  default: {
    defs: (g) => (
      <>
        {grad(g("a"), "#D8B4FE", "#7E22CE")}
      </>
    ),
    draw: (g) => (
      <>
        {shadow}
        <path d="M23 20v-3a9 9 0 0118 0v3" stroke="#5B21B6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <rect x="13" y="19" width="38" height="38" rx="8" fill={`url(#${g("a")})`} />
        <path d="M32 33l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#FDE68A" />
      </>
    ),
  },
};

// Order matters: more specific words first.
const rules: [RegExp, keyof typeof icons][] = [
  [/nail|hand\s*&?\s*foot|manicure|pedicure/, "nail"],
  [/lip|lipstick|makeup|make-up|cosmetic/, "lip"],
  [/perfume|mist|fragrance|deo|scent/, "perfume"],
  [/hair|shampoo|conditioner/, "hair"],
  [/skin|face|cream|lotion|serum|body\s*care/, "skin"],
  [/jewel|necklace|ring|earring|bangle|gold|silver/, "jewel"],
  [/accessor|mirror|comb|beauty/, "mirror"],
  [/decor|home|furnish|kitchen|vase/, "decor"],
  [/toy|teddy|game|play/, "toy"],
  [/baby|kid|infant|child/, "baby"],
  [/shoe|foot\s*wear|footwear|sandal|slipper|sneaker/, "shoe"],
  [/bag|purse|wallet|luggage/, "bag"],
  [/mobile|phone|electronic|gadget|laptop|computer/, "phone"],
  [/grocer|food|fruit|vegetable|snack|dairy/, "grocery"],
  [/wear|cloth|fashion|apparel|shirt|kurta|saree|dress|winter|\bmen\b|women/, "wear"],
];

export function categoryIconKey(name: string): keyof typeof icons {
  const n = name.toLowerCase();
  return rules.find(([re]) => re.test(n))?.[1] ?? "default";
}

export default function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `ci-${uid}-${n}`;
  const icon = icons[categoryIconKey(name)];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>{icon.defs(g)}</defs>
      {icon.draw(g)}
    </svg>
  );
}
