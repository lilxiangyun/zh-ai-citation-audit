import { ScoreBadge } from "./ScoreBadge";

export function ReportStatus({
  label,
  status,
  durationMs,
  ok
}: {
  label: string;
  status?: number;
  durationMs: number;
  ok: boolean;
}) {
  return (
    <div className="rounded-md border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <ScoreBadge score={ok ? 100 : 0} label={ok ? "成功" : "失败"} />
      </div>
      <p className="mt-2 text-sm text-muted">
        状态码：{status ?? "无"} · 耗时：{durationMs}ms
      </p>
    </div>
  );
}
