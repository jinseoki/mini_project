import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "월급독립" };

export default function LandingPage() {
  return (
    <Link
      href="/volume"
      className="flex min-h-[75vh] flex-col items-center justify-center gap-8 py-10 text-center"
    >
      <svg width="120" height="120" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="60" height="60" rx="16" className="fill-foreground/5" />
        <path
          d="M18 46 L30 34 L38 40 L54 22"
          stroke="var(--signal-positive)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M46 22 H54 V30"
          stroke="var(--signal-positive)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">월급독립</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">
          거래량과 뉴스를 근거로, 매매 판단을 체계적으로 정리합니다.
        </p>
      </div>
      <span className="rounded-lg border border-foreground bg-foreground px-6 py-2.5 text-[14px] font-medium text-background">
        시작하기
      </span>
    </Link>
  );
}
