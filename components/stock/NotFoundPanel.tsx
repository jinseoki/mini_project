export function NotFoundPanel({ query }: { query: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted px-5 py-7 text-center text-[13.5px] text-muted-foreground">
      <p>‘{query}’와 일치하는 종목을 찾을 수 없습니다. 종목명을 다시 확인해주세요.</p>
    </div>
  );
}
