export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/search" method="get" className="mb-4.5 flex gap-2">
      <input
        name="q"
        type="text"
        defaultValue={defaultValue}
        placeholder="종목명을 입력하세요 (예: 네이버, 이마트)"
        className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
      />
      <button
        type="submit"
        className="rounded-lg border border-foreground bg-foreground px-4.5 text-[13.5px] font-medium text-background"
      >
        검색
      </button>
    </form>
  );
}
