export function LoadingList({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="불러오는 중">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="mb-2.5 h-[78px] animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}
