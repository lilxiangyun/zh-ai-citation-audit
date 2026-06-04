export function scoreTone(score: number) {
  if (score >= 80) return "text-ok bg-[#E8F5F1] border-[#B6DED2]";
  if (score >= 60) return "text-warn bg-[#FFF7ED] border-[#FED7AA]";
  return "text-bad bg-[#FEF3F2] border-[#FECDCA]";
}

export function ScoreBadge({
  score,
  label
}: {
  score: number;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-sm font-semibold ${scoreTone(
        score
      )}`}
    >
      {label ? `${label} ` : ""}
      {score}
    </span>
  );
}
