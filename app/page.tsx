"use client";

import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";

type Category =
  | "Finance"
  | "Reminder"
  | "Idea"
  | "Health"
  | "Work"
  | "Personal";

interface LogEntry {
  id: string;
  text: string;
  category: Category;
  time: string;
}

interface DbRow {
  id: string;
  created_at: string;
  text: string;
  category: string;
}

function detectCategory(text: string): Category {
  const lower = text.toLowerCase();

  if (
    lower.includes("aaye") ||
    lower.includes("diye") ||
    lower.includes("bill") ||
    lower.includes("payment") ||
    lower.includes("money") ||
    lower.includes("upi")
  ) {
    return "Finance";
  }

  if (
    lower.includes("call") ||
    lower.includes("tomorrow") ||
    lower.includes("kal") ||
    lower.includes("meeting") ||
    lower.includes("remind")
  ) {
    return "Reminder";
  }

  if (
    lower.includes("idea") ||
    lower.includes("feature") ||
    lower.includes("build") ||
    lower.includes("plan")
  ) {
    return "Idea";
  }

  if (
    lower.includes("gym") ||
    lower.includes("doctor") ||
    lower.includes("walk") ||
    lower.includes("health")
  ) {
    return "Health";
  }

  if (
    lower.includes("client") ||
    lower.includes("office") ||
    lower.includes("project") ||
    lower.includes("site") ||
    lower.includes("work")
  ) {
    return "Work";
  }

  return "Personal";
}

function categoryStyles(category: Category) {
  switch (category) {
    case "Finance":
      return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
    case "Reminder":
      return "bg-sky-500/10 text-sky-400 border border-sky-500/20";
    case "Idea":
      return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
    case "Health":
      return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
    case "Work":
      return "bg-violet-500/10 text-violet-400 border border-violet-500/20";
    default:
      return "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20";
  }
}

function rowToEntry(row: DbRow): LogEntry {
  return {
    id: row.id,
    text: row.text,
    category: (row.category as Category) ?? "Personal",
    time: new Date(row.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export default function Home() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  // ── ADDED: tracks which IDs are mid-delete to prevent double-clicks ──────
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    async function fetchLogs() {
      if (!user) return;
      const { data, error } = await supabase
        .from("logs")
        .select("id, created_at, text, category")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching logs:", error.message);
      } else if (data) {
        setLogs((data as DbRow[]).map(rowToEntry));
      }
      setLoading(false);
    }
    fetchLogs();
    return () => {
      subscription.unsubscribe();
    };
  }, [user]);
  const handleAuth = async () => {
    if (!email || !password || authLoading) return;

    setAuthLoading(true);

    if (authMode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error("Signup error:", error.message);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Login error:", error.message);
      }
    }

    setAuthLoading(false);
  };
  const addLog = async () => {
    if (!input.trim() || saving) return;

    const text = input.trim();
    const category = detectCategory(text);

    setInput("");
    setSaving(true);

    const { data, error } = await supabase
      .from("logs")
      .insert({
        text,
        category,
        user_id: user?.id,
      })
      .select("id, created_at, text, category")
      .single();

    setSaving(false);

    if (error || !data) {
      console.error("Error saving log:", error?.message);
      setInput(text);
      return;
    }

    setLogs((prev) => [rowToEntry(data as DbRow), ...prev]);
  };

  const filteredLogs = logs.filter((log) =>
    log.text.toLowerCase().includes(search.toLowerCase())
  );

  const startEdit = (log: LogEntry) => {
    setEditingId(log.id);
    setEditText(log.text);
  };

  const saveEdit = async (id: string) => {
    const newCategory = detectCategory(editText);

    setLogs(
      logs.map((log) =>
        log.id === id
          ? { ...log, text: editText, category: newCategory }
          : log
      )
    );
    setEditingId(null);

    const { error } = await supabase
      .from("logs")
      .update({ text: editText, category: newCategory })
      .eq("id", id);

    if (error) {
      console.error("Error updating log:", error.message);
    }
  };

  // ── ADDED: delete handler ─────────────────────────────────────────────────
  const deleteLog = async (id: string) => {
    // Guard: ignore if already being deleted
    if (deletingIds.has(id)) return;

    // Mark as deleting + optimistically remove from UI
    setDeletingIds((prev) => new Set(prev).add(id));
    setLogs((prev) => prev.filter((log) => log.id !== id));

    const { error } = await supabase.from("logs").delete().eq("id", id);

    if (error) {
      console.error("Error deleting log:", error.message);
      // Fetch fresh list so UI stays in sync if delete failed
      const { data } = await supabase
        .from("logs")
        .select("id, created_at, text, category")
        .order("created_at", { ascending: false });
      if (data) setLogs((data as DbRow[]).map(rowToEntry));
    }

    // Always clean up deleting state
    setDeletingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-[#0c0c0c] text-white">
      {!user && (
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-sm rounded-2xl border border-white/5 bg-white/[0.03] p-6">
            <h1 className="text-xl font-semibold text-white">
              LifeOS
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Your second brain.
            </p>

            <div className="mt-6 space-y-3">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-sm outline-none placeholder:text-zinc-600"
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/5 bg-black/20 px-4 py-3 text-sm outline-none placeholder:text-zinc-600"
              />

              <button
                onClick={handleAuth}
                disabled={authLoading}
                className="w-full rounded-xl bg-white py-3 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:opacity-40"
              >
                {authLoading
                  ? "..."
                  : authMode === "signup"
                    ? "Create Account"
                    : "Login"}
              </button>

              <button
                onClick={() =>
                  setAuthMode(
                    authMode === "signup" ? "login" : "signup"
                  )
                }
                className="w-full text-sm text-zinc-500"
              >
                {authMode === "signup"
                  ? "Already have an account?"
                  : "Create new account"}
              </button>
            </div>
          </div>
        </div>
      )}
      {user && (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0c0c0c]/90 backdrop-blur py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full border border-white/30 flex items-center justify-center">
                  <div className="h-1 w-1 rounded-full bg-white/70" />
                </div>
                <h1 className="text-sm tracking-[0.2em] font-medium text-zinc-200">
                  Life
                  <span className="text-zinc-500 font-light">OS</span>
                </h1>
              </div>

              <div className="flex items-center gap-3">
                {saving && (
                  <span className="text-[10px] uppercase tracking-widest text-zinc-600 animate-pulse">
                    saving…
                  </span>
                )}
                <p className="hidden sm:block text-[10px] uppercase tracking-[0.25em] text-zinc-700">
                  Blackbox
                </p>
                <button
                  onClick={async () => {
                    await supabase.auth.signOut();
                  }}
                  className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 hover:text-zinc-300 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          <section className="pt-7 sm:pt-10">
            <div className="mb-4 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3">
              <input
                type="text"
                placeholder="Search your logs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-zinc-300 outline-none placeholder:text-zinc-600"
              />
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.03]">
              <textarea
                rows={2}
                placeholder="Type anything..."
                value={input}
                disabled={saving}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    addLog();
                  }
                }}
                className="w-full resize-none bg-transparent px-5 pt-5 text-[15px] leading-relaxed text-zinc-100 outline-none placeholder:text-zinc-600 disabled:opacity-50"
              />

              <div className="flex items-center justify-between px-5 pb-5 pt-3">
                <p className="text-[10px] tracking-wide text-zinc-700">
                  ↵ log · shift + ↵ newline
                </p>
                <button
                  onClick={addLog}
                  disabled={!input.trim() || saving}
                  className="rounded-lg bg-white px-4 py-1.5 text-xs font-medium text-black transition hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {saving ? "…" : "Log"}
                </button>
              </div>
            </div>

            {loading && (
              <div className="mt-16 flex justify-center">
                <p className="text-[10px] uppercase tracking-widest text-zinc-700 animate-pulse">
                  Loading…
                </p>
              </div>
            )}

            {!loading && logs.length === 0 && (
              <div className="mt-16 flex flex-col items-center text-center">
                <h2 className="text-[15px] text-zinc-400">
                  Start logging your life.
                </h2>
                <p className="mt-2 max-w-xs text-sm text-zinc-600 leading-relaxed">
                  Type anything and LifeOS will organize it automatically.
                </p>
                <div className="mt-8 w-full max-w-sm space-y-2">
                  {[
                    "Rahul se 5000 aaye",
                    "Call client tomorrow",
                    "Gym nahi gaya",
                    "Site idea for client",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-left text-sm text-zinc-500"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && logs.length > 0 && (
              <div className="mt-10 space-y-3 pb-24">
                {filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-white/5 bg-white/[0.02] p-4"
                  >
                    {editingId === log.id ? (
                      <div>
                        <textarea
                          rows={2}
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full resize-none bg-transparent text-sm text-zinc-200 outline-none"
                        />
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => saveEdit(log.id)}
                            className="rounded-lg bg-white px-3 py-1 text-xs text-black"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-xs text-zinc-500"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm leading-relaxed text-zinc-300">
                            {log.text}
                          </p>

                          {/* ── ADDED: Edit + Delete action row ─────────── */}
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              onClick={() => startEdit(log)}
                              className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm("Delete this log?")) {
                                  deleteLog(log.id);
                                }
                              }}
                              disabled={deletingIds.has(log.id)}
                              className="text-xs text-zinc-700 hover:text-rose-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              {deletingIds.has(log.id) ? "…" : "Delete"}
                            </button>
                          </div>
                          {/* ─────────────────────────────────────────────── */}
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-1 text-[10px] ${categoryStyles(
                              log.category
                            )}`}
                          >
                            {log.category}
                          </span>
                          <span className="text-[10px] text-zinc-700">
                            {log.time}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}