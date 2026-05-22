"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import { useReminderCheck } from "./hooks/useReminderCheck";
import { NotificationBanner } from "./components/NotificationBanner";
import { QuickActions } from "./components/QuickActions";

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORY SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

type Category =
  | "Money"
  | "Tasks"
  | "People"
  | "Memories"
  | "Reminders"
  | "Ideas"
  | "Health"
  | "Life";

const ALL_CATEGORIES: Category[] = [
  "Money", "Tasks", "People", "Memories", "Reminders", "Ideas", "Health", "Life",
];

function detectCategory(text: string): Category {
  const t = text.toLowerCase();

  if (
    t.includes("₹") || t.includes("rs") || t.includes("rupee") ||
    t.includes("petrol") || t.includes("bill") || t.includes("payment") ||
    t.includes("paid") || t.includes("upi") || t.includes("money") ||
    t.includes("lent") || t.includes("borrowed") || t.includes("dena") ||
    t.includes("lena") || t.includes("aaye") || t.includes("diye") ||
    t.includes("pending") || t.includes("due") || t.includes("cash") ||
    t.includes("invest") || t.includes("expense") || t.includes("salary") ||
    t.includes("emi") || t.includes("loan") || t.includes("fee")
  ) return "Money";

  if (
    t.includes("tomorrow") || t.includes("kal") || t.includes("remind") ||
    t.includes("reminder") || t.includes("deadline") || t.includes("by ") ||
    t.includes("before ") || t.includes("don't forget") || t.includes("mat bhulna") ||
    t.includes("schedule") || t.includes("appointment") || t.includes("book")
  ) return "Reminders";

  if (
    t.includes("call") || t.includes("meeting") || t.includes("submit") ||
    t.includes("send") || t.includes("follow up") || t.includes("check") ||
    t.includes("reply") || t.includes("fix") || t.includes("update") ||
    t.includes("review") || t.includes("finish") || t.includes("complete") ||
    t.includes("karna") || t.includes("karo") || t.includes("bhejo")
  ) return "Tasks";

  if (
    t.includes("met") || t.includes("meet") || t.includes("amit") ||
    t.includes("rahul") || t.includes("bhai") || t.includes("dost") ||
    t.includes("friend") || t.includes("uncle") || t.includes("aunty") ||
    t.includes("sir") || t.includes("madam") || t.includes("client") ||
    t.includes("told me") || t.includes("said") || t.includes("asked me") ||
    t.includes("milna") || t.includes("se baat") || t.includes("ne kaha")
  ) return "People";

  if (
    t.includes("idea") || t.includes("what if") || t.includes("maybe") ||
    t.includes("should build") || t.includes("feature") || t.includes("plan") ||
    t.includes("could") || t.includes("explore") || t.includes("concept") ||
    t.includes("soch") || t.includes("try") || t.includes("experiment")
  ) return "Ideas";

  if (
    t.includes("gym") || t.includes("doctor") || t.includes("walk") ||
    t.includes("run") || t.includes("health") || t.includes("medicine") ||
    t.includes("diet") || t.includes("sleep") || t.includes("slept") ||
    t.includes("sick") || t.includes("pain") || t.includes("tablet") ||
    t.includes("hospital") || t.includes("yoga") || t.includes("weight") ||
    t.includes("calories") || t.includes("steps")
  ) return "Health";

  if (
    t.includes("remember") || t.includes("today was") || t.includes("happened") ||
    t.includes("visited") || t.includes("went to") || t.includes("gaya") ||
    t.includes("trip") || t.includes("enjoyed") || t.includes("memory") ||
    t.includes("felt") || t.includes("saw") || t.includes("watched") ||
    t.includes("realized") || t.includes("learnt") || t.includes("found out")
  ) return "Memories";

  return "Life";
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────

const CAT_BADGE: Record<Category, string> = {
  Money:     "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  Tasks:     "bg-sky-500/15     text-sky-300     border-sky-500/25",
  People:    "bg-violet-500/15  text-violet-300  border-violet-500/25",
  Memories:  "bg-pink-500/15    text-pink-300    border-pink-500/25",
  Reminders: "bg-amber-500/15   text-amber-300   border-amber-500/25",
  Ideas:     "bg-orange-500/15  text-orange-300  border-orange-500/25",
  Health:    "bg-rose-500/15    text-rose-300    border-rose-500/25",
  Life:      "bg-zinc-600/20    text-zinc-300    border-zinc-500/25",
};

const CAT_DOT: Record<Category, string> = {
  Money:     "bg-emerald-400",
  Tasks:     "bg-sky-400",
  People:    "bg-violet-400",
  Memories:  "bg-pink-400",
  Reminders: "bg-amber-400",
  Ideas:     "bg-orange-400",
  Health:    "bg-rose-400",
  Life:      "bg-zinc-500",
};

const CAT_CHIP_ACTIVE: Record<Category | "All", string> = {
  All:       "bg-white text-black border-white",
  Money:     "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  Tasks:     "bg-sky-500/20     text-sky-300     border-sky-500/30",
  People:    "bg-violet-500/20  text-violet-300  border-violet-500/30",
  Memories:  "bg-pink-500/20    text-pink-300    border-pink-500/30",
  Reminders: "bg-amber-500/20   text-amber-300   border-amber-500/30",
  Ideas:     "bg-orange-500/20  text-orange-300  border-orange-500/30",
  Health:    "bg-rose-500/20    text-rose-300    border-rose-500/30",
  Life:      "bg-zinc-700/40    text-zinc-200    border-zinc-500/30",
};

// ─────────────────────────────────────────────────────────────────────────────
// ROTATING PLACEHOLDERS
// ─────────────────────────────────────────────────────────────────────────────

const PLACEHOLDERS = [
  "Petrol 1200 paid…",
  "Call Rahul tomorrow…",
  "Lent ₹500 to Amit…",
  "Gym nahi gaya today…",
  "Internet bill pending…",
  "Great idea for the app…",
  "Met Priya at the café…",
  "Felt really productive today…",
];

function usePlaceholder() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % PLACEHOLDERS.length), 3000);
    return () => clearInterval(t);
  }, []);
  return PLACEHOLDERS[idx];
}

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface LogEntry {
  id: string;
  text: string;
  category: Category;
  time: string;
  date: string; // YYYY-MM-DD local — used for date grouping
  reminderAt?: string | null;
}

interface DbRow {
  id: string;
  created_at: string;
  text: string;
  category: string;
  reminder_at?: string | null;
  reminder_sent?: boolean;
}

function rowToEntry(row: DbRow): LogEntry {
  const d = new Date(row.created_at);
  return {
    id: row.id,
    text: row.text,
    category: (row.category as Category) ?? "Life",
    time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    date: d.toLocaleDateString("en-CA"), // YYYY-MM-DD
    reminderAt: row.reminder_at ?? null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// DATE GROUPING HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function getDateLabel(dateStr: string): string {
  const today = new Date();
  const todayStr = today.toLocaleDateString("en-CA");

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toLocaleDateString("en-CA");

  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";

  // Within the last 7 days → day of week name
  const entryDate = new Date(dateStr + "T00:00:00");
  const diffMs = today.setHours(0, 0, 0, 0) - entryDate.setHours(0, 0, 0, 0);
  const diffDays = diffMs / 86_400_000;
  if (diffDays < 7) {
    return entryDate.toLocaleDateString("en-US", { weekday: "long" });
  }

  // Older — show full date
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

interface DateGroup {
  label: string;
  entries: LogEntry[];
}

function groupByDate(logs: LogEntry[]): DateGroup[] {
  const groups: DateGroup[] = [];
  const labelMap = new Map<string, DateGroup>();

  for (const log of logs) {
    const label = getDateLabel(log.date);
    if (!labelMap.has(label)) {
      const g: DateGroup = { label, entries: [] };
      labelMap.set(label, g);
      groups.push(g);
    }
    labelMap.get(label)!.entries.push(log);
  }

  return groups;
}

// ─────────────────────────────────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────────────────────────────────

function Toast({ visible }: { visible: boolean }) {
  return (
    <div
      className={`
        fixed bottom-8 left-1/2 z-50 -translate-x-1/2
        flex items-center gap-2 rounded-full
        bg-[#1f1f1f] border border-white/10
        px-4 py-2.5 shadow-lg
        transition-all duration-300
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"}
      `}
    >
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/20">
        <svg className="w-2.5 h-2.5 text-emerald-400" fill="none" viewBox="0 0 10 10">
          <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-[13px] text-zinc-200 font-medium">Saved to memory</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORY CHIPS
// ─────────────────────────────────────────────────────────────────────────────

function CategoryChips({
  active,
  onChange,
  counts,
}: {
  active: Category | "All";
  onChange: (c: Category | "All") => void;
  counts: Record<Category | "All", number>;
}) {
  const chips: Array<Category | "All"> = ["All", ...ALL_CATEGORIES];
  return (
    <div className="flex gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      {chips.map((chip) => {
        const isActive = active === chip;
        const count = counts[chip];
        if (count === 0 && chip !== "All") return null;
        return (
          <button
            key={chip}
            onClick={() => onChange(chip)}
            className={`
              shrink-0 rounded-full border px-3.5 py-1.5
              text-[12px] font-medium tracking-wide
              transition-all duration-150 active:scale-95
              ${isActive
                ? CAT_CHIP_ACTIVE[chip]
                : "border-white/8 bg-white/[0.04] text-zinc-500 hover:text-zinc-300 hover:border-white/15"
              }
            `}
          >
            {chip}
            {count > 0 && (
              <span className={`ml-1.5 text-[10px] ${isActive ? "opacity-60" : "opacity-40"}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH LOADING SCREEN
// ─────────────────────────────────────────────────────────────────────────────

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111111]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-[14px] w-[14px] rounded-full border-[1.5px] border-white/35 flex items-center justify-center">
          <div className="h-[5px] w-[5px] rounded-full bg-white/75 animate-pulse" />
        </div>
        <p className="text-[11px] uppercase tracking-widest text-zinc-600 animate-pulse">Loading…</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH SCREEN
// ─────────────────────────────────────────────────────────────────────────────

function AuthScreen({
  authMode,
  setAuthMode,
  email,
  setEmail,
  password,
  setPassword,
  authLoading,
  authError,
  onSubmit,
}: {
  authMode: "login" | "signup";
  setAuthMode: (m: "login" | "signup") => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  authLoading: boolean;
  authError: string;
  onSubmit: () => void;
}) {
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState(email);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");

  async function handleForgot() {
    if (!forgotEmail.trim() || forgotLoading) return;
    setForgotLoading(true);
    setForgotError("");
    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setForgotLoading(false);
    if (error) setForgotError(error.message);
    else setForgotSent(true);
  }

  // ── Forgot password view ──────────────────────────────────────────────────
  if (forgotMode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] px-5">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="h-[14px] w-[14px] rounded-full border-[1.5px] border-white/35 flex items-center justify-center">
                <div className="h-[5px] w-[5px] rounded-full bg-white/75" />
              </div>
              <span className="text-[18px] tracking-[0.12em] font-semibold text-white">
                Life<span className="text-zinc-500 font-light">OS</span>
              </span>
            </div>
            <p className="text-[14px] text-zinc-500">Reset your password.</p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] p-6 space-y-3">
            {forgotError && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-2.5">
                <p className="text-[12px] text-rose-400">{forgotError}</p>
              </div>
            )}
            {forgotSent ? (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
                <p className="text-[13px] text-emerald-300 font-medium">Reset link sent!</p>
                <p className="mt-1 text-[12px] text-emerald-400/70">Check your inbox and follow the link to reset your password.</p>
              </div>
            ) : (
              <>
                <input
                  type="email"
                  placeholder="Your email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleForgot()}
                  className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
                />
                <button
                  onClick={handleForgot}
                  disabled={forgotLoading || !forgotEmail.trim()}
                  className="w-full h-12 rounded-xl bg-white text-[14px] font-semibold text-black transition-all hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {forgotLoading ? "…" : "Send Reset Link"}
                </button>
              </>
            )}
          </div>
          <button
            onClick={() => { setForgotMode(false); setForgotSent(false); setForgotError(""); }}
            className="mt-4 w-full text-center text-[13px] text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            ← Back to login
          </button>
        </div>
      </div>
    );
  }

  // ── Main auth view ────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111111] px-5">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="h-[14px] w-[14px] rounded-full border-[1.5px] border-white/35 flex items-center justify-center">
              <div className="h-[5px] w-[5px] rounded-full bg-white/75" />
            </div>
            <span className="text-[18px] tracking-[0.12em] font-semibold text-white">
              Life<span className="text-zinc-500 font-light">OS</span>
            </span>
          </div>
          <p className="text-[14px] text-zinc-500">
            {authMode === "signup" ? "Create your second brain." : "Welcome back."}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
          {(["login", "signup"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setAuthMode(mode)}
              className={`flex-1 rounded-lg py-2 text-[13px] font-medium transition-all ${
                authMode === mode
                  ? "bg-white/[0.10] text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              {mode === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] p-6 space-y-3">

          {/* Error */}
          {authError && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-2.5">
              <p className="text-[12px] text-rose-400">{authError}</p>
            </div>
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSubmit()}
            className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSubmit()}
            className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
          />

          {/* Forgot password — login mode only */}
          {authMode === "login" && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => { setForgotEmail(email); setForgotMode(true); }}
                className="text-[12px] text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            onClick={onSubmit}
            disabled={authLoading || !email || !password}
            className="w-full h-12 rounded-xl bg-white text-[14px] font-semibold text-black transition-all hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {authLoading ? "…" : authMode === "signup" ? "Create Account" : "Log In"}
          </button>
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────────────────────

export default function Home() {
  // ── Auth state ────────────────────────────────────────────────────────────
  const [user, setUser]           = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false); // prevents flash-to-auth
  const [authMode, setAuthMode]   = useState<"login" | "signup">("login");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError]     = useState("");

  // ── App state ─────────────────────────────────────────────────────────────
  const [input, setInput]             = useState("");
  const [forcedCategory, setForcedCategory] = useState<Category | null>(null);
  const [showReminder, setShowReminder]     = useState(false);
  const [reminderDate, setReminderDate]     = useState("");
  const [reminderTime, setReminderTime]     = useState("");
  const [search, setSearch]               = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [logs, setLogs]                   = useState<LogEntry[]>([]);
  const [editingId, setEditingId]         = useState<string | null>(null);
  const [editText, setEditText]           = useState("");
  const [editCategory, setEditCategory]   = useState<Category>("Life");
  const [editShowReminder, setEditShowReminder] = useState(false);
  const [editReminderDate, setEditReminderDate] = useState("");
  const [editReminderTime, setEditReminderTime] = useState("");
  const [loading, setLoading]             = useState(false);
  const [saving, setSaving]               = useState(false);
  const [deletingIds, setDeletingIds]     = useState<Set<string>>(new Set());
  const [toastVisible, setToastVisible]   = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const placeholder = usePlaceholder();

  // ── Reminder check ────────────────────────────────────────────────────────
  const { dueReminders, dismiss: dismissReminders } = useReminderCheck({
    userId: user?.id ?? null,
  });

  // ── Auth listener + initial session check ─────────────────────────────────
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setAuthReady(true); // session resolved — safe to render auth/app
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Fetch logs whenever user changes ─────────────────────────────────────
  useEffect(() => {
    if (!user) {
      setLogs([]);
      setLoading(false);
      return;
    }
    async function fetchLogs() {
      setLoading(true);
      const { data, error } = await supabase
        .from("logs")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (error) console.error("Fetch error:", error.message);
      else if (data) setLogs((data as DbRow[]).map(rowToEntry));
      setLoading(false);
    }
    fetchLogs();
  }, [user]);

  // ── Auth handler ──────────────────────────────────────────────────────────
  const handleAuth = async () => {
    if (!email || !password || authLoading) return;
    setAuthLoading(true);
    setAuthError("");

    const fn = authMode === "signup"
      ? supabase.auth.signUp({ email, password })
      : supabase.auth.signInWithPassword({ email, password });

    const { error } = await fn;

    if (error) {
      setAuthError(error.message);
    } else if (authMode === "signup") {
      setAuthError("");
    }

    setAuthLoading(false);
  };

  // ── Toast helper ──────────────────────────────────────────────────────────
  const showToast = () => {
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2200);
  };

  // ── QuickActions handler ──────────────────────────────────────────────────
  const handleQuickAction = useCallback((template: string, category: Category) => {
    if (forcedCategory === category) {
      // Tap again to deselect
      setForcedCategory(null);
      return;
    }
    setForcedCategory(category);
    if (template) {
      setInput((prev) => (prev.trim() ? prev : template));
    }
    textareaRef.current?.focus();
  }, [forcedCategory]);

  // ── Add log ───────────────────────────────────────────────────────────────
  const addLog = async () => {
    if (!input.trim() || saving || !user) return;
    const text = input.trim();
    const category = forcedCategory ?? detectCategory(text);
    setInput("");
    setForcedCategory(null);
    setSaving(true);

    const { data, error } = await supabase
      .from("logs")
      .insert({
        text,
        category,
        user_id: user.id,
        reminder_at:
          showReminder && reminderDate && reminderTime
            ? new Date(`${reminderDate}T${reminderTime}:00`).toISOString()
            : null,
        reminder_sent: false,
        category_override: forcedCategory !== null,
      })
      .select("*")
      .single();

    setSaving(false);

    if (error || !data) {
      console.error("Insert error:", error?.message);
      setInput(text);
      return;
    }

    setLogs((prev) => [rowToEntry(data as DbRow), ...prev]);
    showToast();
    setShowReminder(false);
    setReminderDate("");
    setReminderTime("");
    setActiveCategory("All");
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const startEdit = (log: LogEntry) => {
    setEditingId(log.id);
    setEditText(log.text);
    setEditCategory(log.category);
    if (log.reminderAt) {
      setEditShowReminder(true);
      const d = new Date(log.reminderAt);
      setEditReminderDate(d.toLocaleDateString("en-CA"));
      const hh = d.getHours().toString().padStart(2, "0");
      const mm = d.getMinutes().toString().padStart(2, "0");
      setEditReminderTime(`${hh}:${mm}`);
    } else {
      setEditShowReminder(false);
      setEditReminderDate("");
      setEditReminderTime("");
    }
  };

  const saveEdit = async (id: string) => {
    const newReminderAt = editShowReminder && editReminderDate && editReminderTime
      ? new Date(`${editReminderDate}T${editReminderTime}:00`).toISOString()
      : null;
    setLogs(logs.map((l) =>
      l.id === id
        ? { ...l, text: editText, category: editCategory, reminderAt: newReminderAt }
        : l
    ));
    setEditingId(null);
    const { error } = await supabase
      .from("logs")
      .update({
        text: editText,
        category: editCategory,
        reminder_at: newReminderAt,
        category_override: true,
      })
      .eq("id", id);
    if (error) console.error("Update error:", error.message);
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const deleteLog = async (id: string) => {
    if (deletingIds.has(id)) return;
    setDeletingIds((prev) => new Set(prev).add(id));
    setLogs((prev) => prev.filter((l) => l.id !== id));
    const { error } = await supabase.from("logs").delete().eq("id", id);
    if (error) {
      console.error("Delete error:", error.message);
      const { data } = await supabase
        .from("logs").select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (data) setLogs((data as DbRow[]).map(rowToEntry));
    }
    setDeletingIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  };

  // ── Filter ────────────────────────────────────────────────────────────────
  const bySearch = logs.filter((l) => l.text.toLowerCase().includes(search.toLowerCase()));
  const filtered = activeCategory === "All"
    ? bySearch
    : bySearch.filter((l) => l.category === activeCategory);

  const counts = ALL_CATEGORIES.reduce<Record<Category | "All", number>>(
    (acc, cat) => { acc[cat] = bySearch.filter((l) => l.category === cat).length; return acc; },
    { All: bySearch.length } as Record<Category | "All", number>
  );

  // ── Date groups ──────────────────────────────────────────────────────────
  const dateGroups = groupByDate(filtered);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER — auth loading (prevent flash)
  // ─────────────────────────────────────────────────────────────────────────

  if (!authReady) {
    return <AuthLoadingScreen />;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER — auth gate
  // ─────────────────────────────────────────────────────────────────────────

  if (!user) {
    return (
      <AuthScreen
        authMode={authMode}
        setAuthMode={setAuthMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authLoading={authLoading}
        authError={authError}
        onSubmit={handleAuth}
      />
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER — main app
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <Toast visible={toastVisible} />

      <div className="mx-auto max-w-2xl px-4 sm:px-6">

        {/* ── Navbar ─────────────────────────────────────────────────────── */}
        <header className="sticky top-0 z-40 bg-[#111111]/95 backdrop-blur-md border-b border-white/[0.07] py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-[14px] w-[14px] rounded-full border-[1.5px] border-white/35 flex items-center justify-center">
                <div className="h-[5px] w-[5px] rounded-full bg-white/75" />
              </div>
              <h1 className="text-[15px] tracking-[0.15em] font-semibold text-white">
                Life<span className="text-zinc-400 font-light">OS</span>
              </h1>
            </div>

            <div className="flex items-center gap-4">
              {saving && (
                <span className="text-[11px] uppercase tracking-widest text-zinc-600 animate-pulse">saving…</span>
              )}
              <p className="hidden sm:block text-[11px] text-zinc-600 tracking-wide italic">
                Remember less.
              </p>
              {/* Profile menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu((v) => !v)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.07] border border-white/10 text-[11px] font-semibold text-zinc-300 hover:bg-white/[0.12] transition-colors"
                  aria-label="Profile menu"
                >
                  {user.email?.[0].toUpperCase() ?? "U"}
                </button>
                {showProfileMenu && (
                  <>
                    {/* backdrop */}
                    <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                    <div className="absolute right-0 top-9 z-50 w-52 rounded-2xl border border-white/[0.1] bg-[#1c1c1c] shadow-2xl overflow-hidden">
                      {/* Account */}
                      <div className="px-4 py-3 border-b border-white/[0.07]">
                        <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <a
                          href="/about"
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-zinc-300 hover:bg-white/[0.06] transition-colors"
                          onClick={() => setShowProfileMenu(false)}
                        >
                          <span className="text-base">◉</span> About LifeOS
                        </a>
                        <a
                          href="/feedback"
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-zinc-300 hover:bg-white/[0.06] transition-colors"
                          onClick={() => setShowProfileMenu(false)}
                        >
                          <span className="text-base">💬</span> Send Feedback
                        </a>
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            const url = window.location.origin;
                            if (navigator.share) {
                              navigator.share({ title: "LifeOS", text: "Your second brain. Fast capture for life, money, tasks and reminders.", url });
                            } else {
                              navigator.clipboard.writeText(url);
                            }
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-zinc-300 hover:bg-white/[0.06] transition-colors"
                        >
                          <span className="text-base">🔗</span> Share LifeOS
                        </button>
                        <div className="my-1 h-px bg-white/[0.07]" />
                        <button
                          onClick={() => { setShowProfileMenu(false); supabase.auth.signOut(); }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-rose-400 hover:bg-rose-500/[0.08] transition-colors"
                        >
                          <span className="text-base">↩</span> Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <section className="pt-6 sm:pt-8">

          {/* ── Subtitle ─────────────────────────────────────────────────── */}
          <p className="mb-5 text-[13px] text-zinc-500 tracking-wide">
            What do you want to remember?
          </p>

          {/* ── Reminder notification banner ─────────────────────────────── */}
          <NotificationBanner
            reminders={dueReminders}
            onDismiss={dismissReminders}
          />

          {/* ── Search ───────────────────────────────────────────────────── */}
          <div className="group mb-3 flex items-center gap-3 rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-3.5 transition-all duration-200 focus-within:border-white/25 focus-within:bg-white/[0.07]">
            <svg className="w-4 h-4 text-zinc-500 group-focus-within:text-zinc-300 transition-colors shrink-0" fill="none" viewBox="0 0 16 16">
              <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search your memories…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setActiveCategory("All"); }}
              className="w-full bg-transparent text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 leading-none"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-zinc-600 hover:text-zinc-300 transition-colors text-xl leading-none shrink-0">×</button>
            )}
          </div>

          {/* ── Category chips ────────────────────────────────────────────── */}
          {!loading && logs.length > 0 && (
            <div className="mb-4">
              <CategoryChips active={activeCategory} onChange={setActiveCategory} counts={counts} />
            </div>
          )}

          {/* ── Quick Actions ─────────────────────────────────────────────── */}
          <div className="mb-3">
            <QuickActions
              onSelect={handleQuickAction}
              activeCategory={forcedCategory}
            />
          </div>

          {/* ── Log input ────────────────────────────────────────────────── */}
          <div className={`rounded-2xl border bg-[#1a1a1a] transition-colors duration-150 ${
            forcedCategory
              ? "border-white/20"
              : "border-white/[0.1]"
          }`}>

            {/* Forced category indicator */}
            {forcedCategory && (
              <div className="flex items-center gap-2 px-5 pt-3.5">
                <span className={`rounded-md px-2.5 py-[3px] text-[11px] font-medium border ${CAT_BADGE[forcedCategory]}`}>
                  {forcedCategory}
                </span>
                <span className="text-[11px] text-zinc-600">locked · tap category again to release</span>
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={2}
              placeholder={placeholder}
              value={input}
              disabled={saving}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); addLog(); }
              }}
              className="w-full resize-none bg-transparent px-5 pt-5 pb-1 text-[16px] leading-relaxed text-white outline-none placeholder:text-zinc-600 disabled:opacity-40"
            />
            <div className="flex items-center justify-between px-5 pb-4 pt-3">
              <div className="mb-3 flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={() => setShowReminder(!showReminder)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    showReminder
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      : "border-white/10 text-zinc-400 hover:text-zinc-300"
                  }`}
                >
                  🔔 Reminder
                </button>

                {showReminder && (
                  <>
                    <input
                      type="date"
                      value={reminderDate}
                      onChange={(e) => setReminderDate(e.target.value)}
                      className="rounded-lg border border-white/10 bg-[#1f1f1f] px-3 py-2 text-sm text-white"
                    />

                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="rounded-lg border border-white/10 bg-[#1f1f1f] px-3 py-2 text-sm text-white"
                    />
                  </>
                )}

              </div>
              <p className="text-[11px] tracking-wide text-zinc-600">
                ↵ log &nbsp;·&nbsp; shift+↵ newline
              </p>
              <button
                onClick={addLog}
                disabled={!input.trim() || saving}
                className="h-9 rounded-xl bg-white px-5 text-[13px] font-semibold text-black transition-all hover:bg-zinc-100 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {saving ? "…" : "Log it"}
              </button>
            </div>
          </div>

          {/* ── Loading ──────────────────────────────────────────────────── */}
          {loading && (
            <div className="mt-16 flex justify-center">
              <p className="text-[11px] uppercase tracking-widest text-zinc-600 animate-pulse">Loading…</p>
            </div>
          )}

          {/* ── Empty state ──────────────────────────────────────────────── */}
          {!loading && logs.length === 0 && (
            <div className="mt-14 flex flex-col items-center text-center px-4">
              <p className="text-[17px] font-medium text-zinc-200 leading-snug">Start logging your life.</p>
              <p className="mt-2.5 max-w-[260px] text-[14px] text-zinc-500 leading-relaxed">
                Type anything — LifeOS remembers and organizes it automatically.
              </p>
              <div className="mt-8 w-full max-w-xs space-y-2.5">
                {[
                  { text: "Petrol 1200", cat: "Money" as Category },
                  { text: "Call Rahul tomorrow", cat: "Reminders" as Category },
                  { text: "Lent ₹500 to Amit", cat: "People" as Category },
                  { text: "App idea — offline mode", cat: "Ideas" as Category },
                ].map(({ text, cat }) => (
                  <div key={text} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
                    <span className="text-[13px] text-zinc-400">{text}</span>
                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-medium border ${CAT_BADGE[cat]}`}>{cat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Timeline — date-grouped ───────────────────────────────────── */}
          {!loading && logs.length > 0 && (
            <div className="mt-5 pb-28">
              <p className="mb-4 text-[11px] uppercase tracking-widest text-zinc-600">
                {filtered.length === 0
                  ? "No results"
                  : `${filtered.length} ${filtered.length === 1 ? "memory" : "memories"}`}
                {activeCategory !== "All" && ` · ${activeCategory}`}
                {search && ` · "${search}"`}
              </p>

              {filtered.length === 0 && (
                <p className="pt-8 text-center text-[14px] text-zinc-600">Nothing here yet.</p>
              )}

              {dateGroups.map((group) => (
                <div key={group.label} className="mb-6">
                  {/* Date section header */}
                  <div className="mb-3 flex items-center gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-600">
                      {group.label}
                    </span>
                    <div className="flex-1 h-px bg-white/[0.05]" />
                  </div>

                  <div className="space-y-3">
                    {group.entries.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] p-4"
                      >
                        {editingId === log.id ? (
                          <div>
                            <textarea
                              rows={2}
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveEdit(log.id); }
                                if (e.key === "Escape") setEditingId(null);
                              }}
                              autoFocus
                              className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-zinc-100 outline-none border-b border-white/10 pb-2"
                            />
                            {/* Category picker in edit mode */}
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {ALL_CATEGORIES.map((cat) => (
                                <button
                                  key={cat}
                                  onClick={() => setEditCategory(cat)}
                                  className={`rounded-md px-2.5 py-[3px] text-[11px] font-medium border transition-all ${
                                    editCategory === cat
                                      ? CAT_BADGE[cat]
                                      : "border-white/10 text-zinc-600 hover:text-zinc-400"
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                            {/* Reminder toggle in edit mode */}
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditShowReminder(!editShowReminder)}
                                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                                  editShowReminder
                                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                    : "border-white/10 text-zinc-500 hover:text-zinc-300"
                                }`}
                              >
                                🔔 Reminder
                              </button>
                              {editShowReminder && (
                                <>
                                  <input
                                    type="date"
                                    value={editReminderDate}
                                    onChange={(e) => setEditReminderDate(e.target.value)}
                                    className="rounded-lg border border-white/10 bg-[#1f1f1f] px-3 py-1.5 text-xs text-white"
                                  />
                                  <input
                                    type="time"
                                    value={editReminderTime}
                                    onChange={(e) => setEditReminderTime(e.target.value)}
                                    className="rounded-lg border border-white/10 bg-[#1f1f1f] px-3 py-1.5 text-xs text-white"
                                  />
                                </>
                              )}
                            </div>
                            <div className="mt-3 flex items-center gap-3">
                              <button
                                onClick={() => saveEdit(log.id)}
                                className="h-8 rounded-lg bg-white px-4 text-[12px] font-semibold text-black transition hover:bg-zinc-100 active:scale-95"
                              >
                                Save
                              </button>
                              <button onClick={() => setEditingId(null)} className="text-[12px] text-zinc-500 hover:text-zinc-300 transition-colors">
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span className={`mt-[6px] h-2 w-2 shrink-0 rounded-full ${CAT_DOT[log.category]}`} />
                                <p className="text-[15px] leading-relaxed text-zinc-100 break-words">{log.text}</p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0 pt-0.5">
                                <button onClick={() => startEdit(log)} className="text-[12px] text-zinc-600 hover:text-zinc-300 transition-colors">Edit</button>
                                <button
                                  onClick={() => {
                                    const text = `${log.text}\n\n— logged via LifeOS`;
                                    if (navigator.share) {
                                      navigator.share({ text });
                                    } else {
                                      navigator.clipboard.writeText(text);
                                    }
                                  }}
                                  className="text-[12px] text-zinc-700 hover:text-zinc-300 transition-colors"
                                >
                                  Share
                                </button>
                                <button
                                  onClick={() => deleteLog(log.id)}
                                  disabled={deletingIds.has(log.id)}
                                  className="text-[12px] text-zinc-700 hover:text-rose-400 transition-colors disabled:opacity-30"
                                >
                                  {deletingIds.has(log.id) ? "…" : "Delete"}
                                </button>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center gap-2 pl-[18px] flex-wrap">

                              <span className={`rounded-md px-2.5 py-[3px] text-[11px] font-medium border ${CAT_BADGE[log.category]}`}>
                                {log.category}
                              </span>

                              <span className="text-[11px] text-zinc-600">
                                {log.time}
                              </span>

                              {log.reminderAt && (
                                <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-[3px] text-[11px] text-amber-300">
                                  🔔 {new Date(log.reminderAt).toLocaleString([], {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              )}

                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}
