import type { Scores, Temperament } from "@/lib/quiz/types";
import { TEMPERAMENTS } from "@/lib/quiz/types";
import { SCORE_LABELS } from "@/lib/content/report";

export function ScoreChart({ scores, highlight }: { scores: Scores; highlight: Temperament[] }) {
  const total = TEMPERAMENTS.reduce((a, t) => a + scores[t], 0) || 1;
  const rows = [...TEMPERAMENTS].sort((a, b) => scores[b] - scores[a]);
  return (
    <figure aria-label="Score distribution" className="space-y-3">
      {rows.map((t) => {
        const pct = Math.round((scores[t] / total) * 100);
        const lead = highlight.includes(t);
        return (
          <div key={t}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className={lead ? "font-semibold text-forest" : ""}>{SCORE_LABELS[t]}</span>
              <span className="tabular-nums text-charcoal/75">{scores[t]} of {total} · {pct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-sage-100" role="img" aria-label={`${SCORE_LABELS[t]}: ${pct} percent`}>
              <div className={`h-full rounded-full ${lead ? "bg-forest" : "bg-sage"}`} style={{ width: `${pct}%`, transition: "width .8s ease" }} />
            </div>
          </div>
        );
      })}
    </figure>
  );
}
