"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type FeedbackType = "bug" | "feature" | "general";

const TYPE_LABELS: Record<FeedbackType, string> = {
  bug: "🐛 Bug Report",
  feature: "✨ Feature Request",
  general: "💬 General",
};

export default function FeedbackPage() {
  const [type, setType] = useState<FeedbackType>("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!message.trim() || submitting) return;
    setSubmitting(true);
    setError("");

    // Store in Supabase feedback table (best-effort — falls back to console)
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { error: dbErr } = await supabase.from("feedback").insert({
        type,
        message: message.trim(),
        email: email.trim() || user?.email || null,
        user_id: user?.id ?? null,
      });
      if (dbErr) {
        // Table may not exist yet — log and continue
        console.warn("Feedback insert:", dbErr.message);
      }
      setSubmitted(true);
    } catch (e) {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-[#111111] text-white flex items-center justify-center px-5">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10">
            <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 20 20">
              <path d="M4 10l4 4 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-[16px] font-medium text-zinc-100">Thanks for the feedback!</p>
          <p className="text-[13px] text-zinc-500">We read every message and use it to improve LifeOS.</p>
          <Link href="/" className="mt-4 inline-block text-[13px] text-zinc-600 hover:text-zinc-400 transition-colors">
            ← Back to app
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <div className="mx-auto max-w-xl px-5 pt-8 pb-24">

        {/* Back */}
        <div className="mb-8">
          <Link href="/" className="text-zinc-600 hover:text-zinc-300 transition-colors text-[13px]">
            ← Back
          </Link>
        </div>

        <h1 className="mb-1 text-[20px] font-semibold text-zinc-100">Send Feedback</h1>
        <p className="mb-8 text-[13px] text-zinc-500">Help us make LifeOS better.</p>

        {/* Type tabs */}
        <div className="mb-5 flex gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
          {(Object.entries(TYPE_LABELS) as [FeedbackType, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 rounded-lg py-2 text-[12px] font-medium transition-all ${
                type === t
                  ? "bg-white/[0.10] text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] p-5 space-y-3">
          {error && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-2.5">
              <p className="text-[12px] text-rose-400">{error}</p>
            </div>
          )}

          <textarea
            rows={5}
            placeholder={
              type === "bug"
                ? "Describe what happened and what you expected…"
                : type === "feature"
                ? "What would make LifeOS more useful for you?"
                : "What's on your mind?"
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full resize-none rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] leading-relaxed text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
          />

          <input
            type="email"
            placeholder="Email (optional — for follow-up)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
          />

          <button
            onClick={handleSubmit}
            disabled={submitting || !message.trim()}
            className="w-full h-12 rounded-xl bg-white text-[14px] font-semibold text-black transition-all hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {submitting ? "…" : "Send Feedback"}
          </button>
        </div>

      </div>
    </main>
  );
}
