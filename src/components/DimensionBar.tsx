import { ScoreBadge } from "./ScoreBadge";

export function DimensionBar({
  name,
  score,
  summary
}: {
  name: string;
  score: number;
  summary: string;
}) {
  return (
    <div className="rounded-md border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">{name}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{summary}</p>
        </div>
        <ScoreBadge score={score} />
      </div>
      <div className="mt-4 h-2 rounded-full bg-[#E7ECF2]">
        <div
          className="h-2 rounded-full bg-brand"
          style={{ width: `${Math.max(0, Math.min(score, 100))}%` }}
        />
      </div>
    </div>
  );
}
