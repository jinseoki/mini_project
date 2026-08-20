"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/volume", label: "거래량 상위" },
  { href: "/trading-value", label: "거래대금 상위" },
  { href: "/popular", label: "인기 종목" },
  { href: "/search", label: "종목 검색" },
  { href: "/watchlist", label: "관심종목" },
  { href: "/sector-top5", label: "업종 Top5" },
  { href: "/theme-top5", label: "테마 Top5" },
] as const;

export function TabNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "inline-block rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground",
            pathname === tab.href && "bg-accent text-accent-foreground"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
