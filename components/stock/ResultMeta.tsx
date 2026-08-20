import Link from "next/link";

export function ResultMeta() {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      <Link href="/volume" className="text-[12.5px] text-muted-foreground">
        ← 거래량 상위 목록으로
      </Link>
    </div>
  );
}
