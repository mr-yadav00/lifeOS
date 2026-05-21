import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";

export interface DueReminder {
  id: string;
  text: string;
  reminder_at: string;
}

interface UseReminderCheckOptions {
  userId: string | null;
  pollInterval?: number; // ms, default 60 000
}

/**
 * Polls Supabase every `pollInterval` ms for reminders that are due
 * (reminder_at <= now AND reminder_sent = false).
 * Returns the list of due reminders and a `dismiss` callback that marks them sent.
 */
export function useReminderCheck({
  userId,
  pollInterval = 60_000,
}: UseReminderCheckOptions) {
  const [dueReminders, setDueReminders] = useState<DueReminder[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const check = useCallback(async () => {
    if (!userId) return;

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("logs")
      .select("id, text, reminder_at")
      .eq("user_id", userId)
      .eq("reminder_sent", false)
      .lte("reminder_at", now)
      .not("reminder_at", "is", null);

    if (error) {
      console.warn("[LifeOS] Reminder check error:", error.message);
      return;
    }

    if (data && data.length > 0) {
      setDueReminders(data as DueReminder[]);

      // Fire Web Notification if permitted — best-effort, never throws
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          data.forEach((r) => {
            try {
              new Notification("LifeOS Reminder", {
                body: r.text,
                icon: "/icons/icon-192.png",
                tag: r.id,
              });
            } catch (_) {
              /* ignore */
            }
          });
        } else if (Notification.permission === "default") {
          // Request permission once — no-op if already denied
          Notification.requestPermission().catch(() => {});
        }
      }
    }
  }, [userId]);

  const dismiss = useCallback(
    async (ids: string[]) => {
      if (!ids.length) return;
      setDueReminders((prev) => prev.filter((r) => !ids.includes(r.id)));
      await supabase
        .from("logs")
        .update({ reminder_sent: true })
        .in("id", ids);
    },
    []
  );

  // Run immediately on mount / user change, then on interval
  useEffect(() => {
    if (!userId) {
      setDueReminders([]);
      return;
    }
    check();
    timerRef.current = setInterval(check, pollInterval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [userId, pollInterval, check]);

  return { dueReminders, dismiss };
}
