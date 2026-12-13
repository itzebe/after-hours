import { pct } from "@/lib/format";
import type { VerdictTone } from "@/lib/premium";

export function PremiumStamp({
  premium,
  tone = "neutral",
  label,
  title,
  small,
}: {
  premium?: number | null;
  tone?: VerdictTone;
  label?: string;
  title?: string;
  small?: boolean;
}) {
  const text = label ?? (premium == null ? "—" : pct(premium));
  return (
    <span className={`stamp ${tone}${small ? " stamp-sm" : ""}`} title={title}>
      {text}
    </span>
  );
}
