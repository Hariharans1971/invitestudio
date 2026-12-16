"use client";

import type { HealthReport } from "@/lib/api";

const severityStyles: Record<string, { label: string; className: string }> = {
  blocking: { label: "Blocking", className: "bg-[#f7e2e0] text-[var(--is-color-semantic-danger)]" },
  warning: { label: "Warning", className: "bg-[#f7edd6] text-[var(--is-color-semantic-warning)]" },
  suggestion: { label: "Suggestion", className: "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-700)]" },
};

/**
 * Health check report (FR-HC-011): each issue deep-links to its field.
 * Honesty statement always visible (FR-HC-014).
 */
export function HealthPanel({
  report,
  onFix,
  onClose,
}: {
  report: HealthReport;
  onFix: (fieldPath: string) => void;
  onClose: () => void;
}) {
  const order = { blocking: 0, warning: 1, suggestion: 2 } as const;
  const issues = [...report.issues].sort((a, b) => order[a.severity] - order[b.severity]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--is-color-ink-950)]/40 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Invitation health check">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-[14px] bg-[var(--is-color-paper-50)] p-6 sm:rounded-[14px]">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-2xl">Health check</h2>
            <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
              {report.blockingCount > 0
                ? `${report.blockingCount} blocking issue${report.blockingCount === 1 ? "" : "s"} — publishing is paused until these are fixed.`
                : report.publishEligible
                  ? "No blocking issues. This invitation is ready to publish."
                  : "Review the notes below."}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close health check" className="min-h-11 min-w-11 rounded-full text-xl hover:bg-[var(--is-color-paper-200)]">
            ×
          </button>
        </div>

        <div className="mt-4 flex gap-2 text-xs">
          <span className="rounded-full bg-[#f7e2e0] px-3 py-1 text-[var(--is-color-semantic-danger)]">{report.blockingCount} blocking</span>
          <span className="rounded-full bg-[#f7edd6] px-3 py-1 text-[var(--is-color-semantic-warning)]">{report.warningCount} warnings</span>
          <span className="rounded-full bg-[var(--is-color-paper-200)] px-3 py-1 text-[var(--is-color-ink-700)]">{report.suggestionCount} suggestions</span>
        </div>

        <ul className="mt-5 space-y-3">
          {issues.map((issue, i) => {
            const style = severityStyles[issue.severity]!;
            return (
              <li key={`${issue.ruleId}-${i}`} className="flex items-start justify-between gap-3 rounded-[10px] border border-[var(--is-color-ink-800)]/10 bg-white p-3">
                <div>
                  <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-medium ${style.className}`}>{style.label}</span>
                  <p className="mt-1.5 text-sm">{issue.message}</p>
                  <p className="mt-0.5 font-mono text-[0.65rem] text-[var(--is-color-ink-500)]">{issue.ruleId}</p>
                </div>
                <button
                  onClick={() => onFix(issue.fieldPath)}
                  className="shrink-0 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-xs font-medium hover:bg-[var(--is-color-paper-200)]"
                >
                  Fix
                </button>
              </li>
            );
          })}
          {issues.length === 0 && (
            <li className="rounded-[10px] bg-[#e3f2e9] p-4 text-sm text-[var(--is-color-semantic-success)]">
              Everything checks out. Re-run any time before publishing.
            </li>
          )}
        </ul>

        <p className="mt-5 text-xs leading-relaxed text-[var(--is-color-ink-600)]">
          Automated checks cannot verify spelling, ritual order or family preferences.
          Please re-read names and timings yourself before sharing.
        </p>
      </div>
    </div>
  );
}
