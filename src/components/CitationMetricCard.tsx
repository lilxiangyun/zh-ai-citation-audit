import { metricLabel } from "@/lib/citation";

export function CitationMetricCard({
  label,
  value,
  helper
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <div className="rounded-md border border-line bg-white p-4">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-normal text-ink">
        {metricLabel(value)}
      </p>
      <p className="mt-2 text-sm leading-6 text-muted">{helper}</p>
    </div>
  );
}
