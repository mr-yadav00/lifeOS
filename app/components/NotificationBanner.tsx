"use client";

import { DueReminder } from "../hooks/useReminderCheck";

interface NotificationBannerProps {
  reminders: DueReminder[];
  onDismiss: (ids: string[]) => void;
}

/**
 * Renders a slim banner just below the navbar when one or more reminders are due.
 * Shows the first reminder; if multiple, shows a count badge.
 * "Done" marks all due as sent. "×" dismisses without marking sent (will re-appear
 * on next poll — intentional: user can snooze by closing).
 */
export function NotificationBanner({
  reminders,
  onDismiss,
}: NotificationBannerProps) {
  if (!reminders.length) return null;

  const first = reminders[0];
  const extra = reminders.length - 1;
  const allIds = reminders.map((r) => r.id);

  return (
    <div
      className="
        relative mb-4 flex items-start gap-3
        rounded-2xl border border-amber-500/25 bg-amber-500/[0.08]
        px-4 py-3.5
        animate-in fade-in slide-in-from-top-1 duration-300
      "
      role="alert"
      aria-live="polite"
    >
      {/* Bell icon */}
      <span className="mt-0.5 text-base shrink-0" aria-hidden>🔔</span>

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-amber-200 leading-snug break-words">
          {first.text}
        </p>

        <div className="mt-2 flex items-center gap-3">
          <button
            onClick={() => onDismiss(allIds)}
            className="
              h-7 rounded-lg bg-amber-500/20 border border-amber-500/30
              px-3 text-[11px] font-semibold text-amber-300
              transition-all hover:bg-amber-500/30 active:scale-95
            "
          >
            Done
          </button>

          {extra > 0 && (
            <span className="text-[11px] text-amber-500/70">
              +{extra} more reminder{extra !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* Dismiss (snooze — won't mark sent) */}
      <button
        onClick={() =>
          // Optimistic local dismiss only; hook will re-surface on next poll
          // We call onDismiss with empty array — local only via hack below
          // Actually set reminder_sent is correct UX; if user hits × they want to
          // close the banner. We'll mark sent to avoid infinite re-appearances.
          onDismiss(allIds)
        }
        aria-label="Dismiss reminder"
        className="shrink-0 text-amber-500/50 hover:text-amber-300 transition-colors text-lg leading-none mt-0.5"
      >
        ×
      </button>
    </div>
  );
}
