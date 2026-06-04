import type { Severity } from "@/lib/audit/types";

const LABELS: Record<Severity, string> = {
  high: "高优先级",
  medium: "中优先级",
  low: "低优先级"
};

const TONES: Record<Severity, string> = {
  high: "border-[#FECDCA] bg-[#FEF3F2] text-bad",
  medium: "border-[#FED7AA] bg-[#FFF7ED] text-warn",
  low: "border-[#CFE7F0] bg-[#EFF8FB] text-brand"
};

export function SeverityLabel({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold ${TONES[severity]}`}
    >
      {LABELS[severity]}
    </span>
  );
}
