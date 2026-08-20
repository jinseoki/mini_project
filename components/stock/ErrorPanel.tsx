export function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-border bg-muted px-5 py-7 text-center text-[13.5px] text-muted-foreground">
      <p className="mb-3">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-full border border-border bg-background px-4 py-1.5 text-[13px] font-medium text-foreground"
      >
        다시 시도
      </button>
    </div>
  );
}
