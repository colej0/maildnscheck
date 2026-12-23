export function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const color = score >= 80 ? "var(--ok)" : score >= 60 ? "var(--warn)" : "var(--danger)";
  return (
    <div className="flex items-center gap-4">
      <div
        className="h-24 w-24 rounded-full grid place-items-center text-2xl font-bold"
        style={{
          background: `conic-gradient(${color} ${score * 3.6}deg, #1b2b40 0)`,
        }}
      >
        <div className="h-[76px] w-[76px] rounded-full bg-[var(--bg-card)] grid place-items-center">
          {score}
        </div>
      </div>
      <div>
        <div className="text-sm muted">Deliverability score</div>
        <div className="text-3xl font-semibold">Grade {grade}</div>
      </div>
    </div>
  );
}
