"use client";
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <div className="mx-auto max-w-xl px-5 pt-8 pb-24">

        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <Link href="/" className="text-zinc-600 hover:text-zinc-300 transition-colors text-[13px]">
            ← Back
          </Link>
        </div>

        <div className="mb-10 flex items-center gap-3">
          <div className="h-[14px] w-[14px] rounded-full border-[1.5px] border-white/35 flex items-center justify-center">
            <div className="h-[5px] w-[5px] rounded-full bg-white/75" />
          </div>
          <h1 className="text-[22px] tracking-[0.1em] font-semibold text-white">
            Life<span className="text-zinc-500 font-light">OS</span>
          </h1>
        </div>

        <div className="space-y-8 text-[15px] leading-relaxed text-zinc-300">

          <section>
            <h2 className="mb-3 text-[11px] uppercase tracking-widest text-zinc-600 font-semibold">What is LifeOS?</h2>
            <p>
              LifeOS is your second brain — a fast, minimal space to capture
              anything that matters in your life. Money, tasks, people,
              memories, ideas, reminders, health, and more.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-[11px] uppercase tracking-widest text-zinc-600 font-semibold">Why we built it</h2>
            <p>
              Our brains aren&apos;t built to hold everything. Every small thing
              you force yourself to remember takes mental energy away from the
              things that matter. LifeOS lets you offload it all — instantly,
              without friction.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-[11px] uppercase tracking-widest text-zinc-600 font-semibold">Design philosophy</h2>
            <ul className="space-y-2">
              {[
                "One tap to capture. No categories to pick manually.",
                "AI auto-detects what you're logging.",
                "Dark, minimal, and fast — built for mobile.",
                "Reminders that actually remind you.",
                "Your data is yours. Stored securely with Supabase.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-zinc-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-[11px] uppercase tracking-widest text-zinc-600 font-semibold">Categories</h2>
            <div className="flex flex-wrap gap-2">
              {["Money", "Tasks", "People", "Memories", "Reminders", "Ideas", "Health", "Life"].map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-white/10 px-3 py-1 text-[12px] text-zinc-400"
                >
                  {cat}
                </span>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-[11px] uppercase tracking-widest text-zinc-600 font-semibold">Version</h2>
            <p className="text-zinc-500 text-[13px]">
              LifeOS v0.3 — Batch 1 · Built with Next.js, Tailwind, Supabase
            </p>
          </section>

        </div>

        {/* CTA */}
        <div className="mt-12 flex items-center gap-4">
          <Link
            href="/feedback"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-[13px] text-zinc-300 hover:bg-white/[0.08] transition-colors"
          >
            Send Feedback →
          </Link>
          <Link href="/" className="text-[13px] text-zinc-600 hover:text-zinc-400 transition-colors">
            Back to app
          </Link>
        </div>

      </div>
    </main>
  );
}
