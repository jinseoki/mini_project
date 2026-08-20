import { cn } from "@/lib/utils";
import type { Signal } from "@/lib/signal";

const SIGNAL_STYLE: Record<Signal, string> = {
  호재: "bg-[var(--signal-positive)] text-[var(--signal-positive-foreground)]",
  주의: "bg-[var(--signal-caution)] text-[var(--signal-caution-foreground)]",
  중립: "bg-[var(--signal-neutral)] text-[var(--signal-neutral-foreground)] border border-border",
};

const SIGNAL_GLYPH: Record<Signal, string> = {
  호재: "●",
  주의: "!",
  중립: "–",
};

export function SignalBadge({ signal }: { signal: Signal }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
        SIGNAL_STYLE[signal]
      )}
    >
      {SIGNAL_GLYPH[signal]} {signal}
    </span>
  );
}
