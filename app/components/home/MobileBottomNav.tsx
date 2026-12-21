"use client";

import { usePathname, useRouter } from "next/navigation";
import { House, LayoutGrid, Package, Search, ShoppingCart } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  active?: boolean;
}

// Bottom tab bar for phones (hidden from md up), in the warm shop theme.
export default function MobileBottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const goHome = () => {
    if (pathname === "/products") window.scrollTo({ top: 0, behavior: "smooth" });
    else router.push("/products");
  };

  const goCategories = () => {
    const el = document.getElementById("shop-categories");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else router.push("/products");
  };

  // Focuses the header's visible search box (products or 8-digit Store ID).
  const focusSearch = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement>("header input[type='text']"));
    inputs.find((el) => el.offsetParent !== null)?.focus();
  };

  const left: NavItem[] = [
    { label: "Home", icon: House, onClick: goHome, active: pathname === "/products" },
    { label: "Categories", icon: LayoutGrid, onClick: goCategories },
  ];
  const right: NavItem[] = [
    { label: "Orders", icon: Package, onClick: () => router.push("/orders"), active: pathname === "/orders" },
    { label: "Search", icon: Search, onClick: focusSearch },
  ];

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <button
        key={item.label}
        type="button"
        onClick={item.onClick}
        className={`relative flex flex-1 flex-col items-center gap-1 py-1 text-[11px] font-bold transition-all duration-300 active:scale-90 ${
          item.active ? "text-[#7E22CE]" : "text-[#7D72A0] hover:text-[#5B4B7A]"
        }`}
      >
        <Icon
          size={22}
          strokeWidth={item.active ? 2.4 : 1.9}
          className={`transition-transform duration-300 ${item.active ? "-translate-y-0.5 fill-[#7E22CE]/15" : ""}`}
        />
        {item.label}
        <span
          className={`absolute -bottom-1 h-1 w-1 rounded-full bg-[#9333EA] transition-all duration-300 ${
            item.active ? "scale-100 opacity-100" : "scale-0 opacity-0"
          }`}
        />
      </button>
    );
  };

  return (
    <nav className="shop-fade-up font-[family-name:var(--font-jakarta)] fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),10px)] md:hidden">
      <div className="relative flex items-center rounded-[26px] border border-[#ECE3FB] bg-white/85 px-2 py-2 shadow-[0_-4px_30px_-6px_rgba(76,29,149,0.18)] backdrop-blur-xl">
        {left.map(renderItem)}

        <div className="flex flex-1 justify-center">
          <button
            type="button"
            aria-label="Cart"
            onClick={() => router.push("/cart")}
            className="-mt-9 flex h-[62px] w-[62px] items-center justify-center shop-glow rounded-full border-4 border-[#F8F3FF] bg-gradient-to-b from-[#A855F7] to-[#5B21B6] text-white transition-transform duration-300 active:scale-90"
          >
            <ShoppingCart size={26} />
          </button>
        </div>

        {right.map(renderItem)}
      </div>
    </nav>
  );
}
