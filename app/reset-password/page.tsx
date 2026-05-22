"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Supabase puts the access_token in the URL hash on redirect
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("access_token")) {
      // Supabase JS v2 picks this up automatically via onAuthStateChange
    }
  }, []);

  async function handleReset() {
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords don't match."); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setDone(true);
    setTimeout(() => router.push("/"), 2000);
  }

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
          <p className="text-[14px] text-zinc-500">Set a new password.</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#1a1a1a] p-6 space-y-3">
          {error && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-2.5">
              <p className="text-[12px] text-rose-400">{error}</p>
            </div>
          )}
          {done ? (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-center">
              <p className="text-[13px] text-emerald-300 font-medium">Password updated!</p>
              <p className="mt-1 text-[12px] text-emerald-400/70">Redirecting…</p>
            </div>
          ) : (
            <>
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
              />
              <input
                type="password"
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleReset()}
                className="w-full rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-3.5 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 transition-all focus:border-white/20 focus:bg-white/[0.06]"
              />
              <button
                onClick={handleReset}
                disabled={loading || !password || !confirm}
                className="w-full h-12 rounded-xl bg-white text-[14px] font-semibold text-black transition-all hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {loading ? "…" : "Update Password"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
