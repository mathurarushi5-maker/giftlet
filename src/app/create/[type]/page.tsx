"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { toast } from "@/components/Toaster";
import { AI_STEPS, EXAMPLE_IDEAS, generateDraft } from "@/lib/ai";
import { CANVAS_TYPES, GIFT_TYPES, giftTypeMeta, OCCASIONS, VIBES } from "@/lib/design";
import { blankGift, saveGift } from "@/lib/store";
import type { AIBrief, GiftType } from "@/lib/types";

const CANVAS_POINTS = ["🖍️ 7 handwriting fonts", "📜 6 paper textures & 7 palettes", "🌷 Stickers, tape & photo upload"];
const SCRATCH: Partial<Record<GiftType, { intro: string; points: string[] }>> = {
  bouquet: { intro: "Pick flowers from the shelf, drag them into an arrangement, then choose a wrap, ribbon and tag.", points: ["🌸 12 flowers in many colors", "🎀 Wraps, ribbons & a gift tag", "🎨 7 palettes"] },
  letter: { intro: "Write a long letter in a handwriting font on textured paper, then pick the envelope and wax seal.", points: ["🖍️ 7 handwriting fonts", "📜 6 paper textures", "🕯️ Envelope & wax seal colors"] },
  recipe: { intro: "Fill in a lined index card: the dish, ingredients, steps and a little note at the bottom.", points: ["🥧 Real recipes or a recipe for something sweeter", "🖍️ Handwriting fonts", "🎨 7 palettes"] },
  coupons: { intro: "Write a booklet of promises they can redeem: breakfast in bed, one free hug, movie pick.", points: ["🎟️ Up to 12 coupons", "✂️ Recipients tear them off to redeem", "🎨 Coupon colors & palettes"] },
  jar: { intro: "Fill a jar with folded notes: reasons you love them, memories, open-when notes.", points: ["🫙 Up to 24 notes", "🏷️ Label & lid color", "🎲 They shake it to pull one at random"] },
  mixtape: { intro: "Label a cassette, choose its color and write out a tracklist with a liner note.", points: ["📼 Up to 16 tracks", "🎧 Each track links to a listen", "🎨 Shell colors & palettes"] },
  bracelet: { intro: "Choose 2–6 threads and a knot pattern, spell something in letter beads and hang a charm.", points: ["🧶 10 thread colors, 4 patterns", "🔤 Up to 12 letter beads", "💖 Charms & a note"] },
  wall: { intro: "Set up a board, pin the first note, then share a link so friends can pin theirs too.", points: ["📌 Cork, felt or paper boards", "🫶 Friends add notes via a link", "📥 Import their notes back in"] },
  carepackage: { intro: "Tuck little things into a box, each with a note about why it's there.", points: ["📦 Up to 12 items", "🏷️ Box color & label", "💌 A note on every item"] },
};

export default function CreatePage() {
  return (
    <Suspense>
      <Create />
    </Suspense>
  );
}

// Switching type via the chip row keeps the scroll position instead of jumping to the AI form.
let typeSwitchAt = 0;

function Create() {
  const { type: raw } = useParams<{ type: string }>();
  const type = (GIFT_TYPES.some((g) => g.type === raw) ? raw : "card") as GiftType;
  const router = useRouter();
  const params = useSearchParams();
  const meta = giftTypeMeta(type);
  const chipsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chipsRef.current;
    const on = row?.querySelector<HTMLElement>('[data-on="true"]');
    if (row && on && row.scrollWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [type]);
  const nameWords = meta.name.toLowerCase().split(" ");
  const nameTail = nameWords.pop();
  const nameHead = nameWords.join(" ");
  const scratchCopy = SCRATCH[type] ?? {
    intro: `Start with a blank ${meta.name.toLowerCase()}. Drag in stickers, washi tape and your own photos, then write in handwritten fonts on textured paper.`,
    points: CANVAS_TYPES.includes(type) ? CANVAS_POINTS : [],
  };
  const [brief, setBrief] = useState<AIBrief>({ to: "", from: "", occasion: "", vibe: "", idea: "" });
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (Date.now() - typeSwitchAt < 1500) return;
    if (params.get("mode") === "ai") document.getElementById("ai")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [params]);

  const startScratch = () => {
    const g = blankGift(type);
    saveGift(g);
    router.push(`/edit/${g.id}`);
  };

  const generate = () => {
    if (!brief.idea.trim() && !brief.occasion) {
      toast("Tell us a little about the idea first ✍️");
      return;
    }
    setStep(0);
    AI_STEPS.forEach((_, i) => setTimeout(() => setStep(i), i * 650));
    setTimeout(() => {
      const g = generateDraft(type, brief);
      saveGift(g);
      router.push(`/edit/${g.id}?ai=1`);
    }, AI_STEPS.length * 650 + 300);
  };

  const set = (p: Partial<AIBrief>) => setBrief((b) => ({ ...b, ...p }));

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-10">
        <div ref={chipsRef} className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {GIFT_TYPES.map((g) => (
            <Link key={g.type} scroll={false} onClick={() => (typeSwitchAt = Date.now())} href={`/create/${g.type}${params.get("mode") === "ai" ? "?mode=ai" : ""}`} className="chip shrink-0" data-on={g.type === type}>
              {g.emoji} {g.name}
            </Link>
          ))}
        </div>
        <h1 className="mt-6 pb-2 font-display text-4xl font-bold leading-[1.25] sm:text-5xl">
          Let&apos;s make a{" "}
          {nameHead && <><span className="squiggle italic">{nameHead}</span>{" "}</>}
          <span className="whitespace-nowrap">
            <span className="squiggle italic">{nameTail}</span>&nbsp;{meta.emoji}
          </span>
        </h1>
        <p className="mt-3 text-lg text-ink-soft">{meta.blurb} {meta.touch}.</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.35fr]">
          {/* scratch */}
          <div className="card-paper flex flex-col p-7 lg:sticky lg:top-24 lg:self-start">
            <div className="text-5xl">✂️</div>
            <h2 className="mt-3 font-display text-2xl font-bold">Make it from scratch</h2>
            <p className="mt-2 text-ink-soft">
              {scratchCopy.intro}
            </p>
            <ul className="mt-4 space-y-1.5 text-sm font-semibold">
              {scratchCopy.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="flex-1" />
            <button className="btn btn-soft mt-6 w-full" onClick={startScratch}>
              Start with a blank {meta.name.toLowerCase()} →
            </button>
          </div>

          {/* AI */}
          <div id="ai" className="card-paper relative overflow-hidden p-7">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-lilac/50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-blush/50 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div className="text-5xl">✨</div>
                <button className="btn btn-ghost shrink-0 !px-3 !py-1.5 text-sm" onClick={() => setBrief(EXAMPLE_IDEAS[type])}>
                  🎲 Try an example
                </button>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold">Let AI make it</h2>
              <p className="mt-1 text-ink-soft">Share the idea and we&apos;ll draft the words, colors and layout. You can still edit everything afterwards.</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <label>
                  <span className="label">Who is it for?</span>
                  <input className="field" placeholder="e.g. Maya" value={brief.to} onChange={(e) => set({ to: e.target.value })} />
                </label>
                <label>
                  <span className="label">From</span>
                  <input className="field" placeholder="Your name" value={brief.from} onChange={(e) => set({ from: e.target.value })} />
                </label>
              </div>

              <div className="mt-4">
                <span className="label">Occasion</span>
                <div className="flex flex-wrap gap-1.5">
                  {OCCASIONS.map((o) => (
                    <button key={o} className="chip" data-on={brief.occasion === o} onClick={() => set({ occasion: brief.occasion === o ? "" : o })}>{o}</button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <span className="label">Vibe</span>
                <div className="flex flex-wrap gap-1.5">
                  {VIBES.map((v) => (
                    <button key={v} className="chip" data-on={brief.vibe === v} onClick={() => set({ vibe: brief.vibe === v ? "" : v })}>{v}</button>
                  ))}
                </div>
              </div>

              <label className="mt-4 block">
                <span className="label">The idea, inside jokes & memories</span>
                <textarea
                  className="field min-h-32"
                  placeholder="She's turning 25, loves cats and iced coffee. Remember when we got lost in Lisbon and found that tiny bakery…"
                  value={brief.idea}
                  onChange={(e) => set({ idea: e.target.value })}
                />
              </label>

              <button className="btn btn-primary mt-5 w-full !py-3.5 text-lg" onClick={generate}>
                ✨ Make my {meta.name.toLowerCase()}
              </button>
              <p className="mt-2 text-center text-xs text-ink-soft">Prototype: the AI here is simulated on your device. Nothing is sent anywhere.</p>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {step >= 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-cream/90 backdrop-blur-md">
            <div className="text-center">
              <div className="relative mx-auto h-36 w-36">
                {["✨", "🌸", "💌", "⭐", "🎀", "🌷"].map((e, i) => (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 h-0 w-0 text-2xl"
                    initial={{ rotate: i * 60 }}
                    animate={{ rotate: i * 60 + 360 }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                  >
                    <span className="block -translate-x-1/2 -translate-y-1/2" style={{ marginTop: -62 }}>{e}</span>
                  </motion.span>
                ))}
                <motion.div
                  className="absolute inset-0 m-auto grid h-20 w-20 place-items-center rounded-2xl bg-white text-5xl shadow-lg"
                  animate={{ rotate: [-6, 6, -6], scale: [1, 1.06, 1] }}
                  transition={{ repeat: Infinity, duration: 1.6 }}
                >
                  {meta.emoji}
                </motion.div>
              </div>
              <h2 className="mt-6 font-display text-2xl font-bold">Crafting your {meta.name.toLowerCase()}…</h2>
              <ul className="mt-4 space-y-1.5 text-left text-sm font-bold">
                {AI_STEPS.map((s, i) => (
                  <motion.li key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: i <= step ? 1 : 0.3, x: 0 }} className="flex items-center gap-2">
                    <span className="w-5">{i < step ? "✅" : i === step ? "🪄" : "·"}</span>
                    {s}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
