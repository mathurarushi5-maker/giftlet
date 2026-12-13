"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bouquet } from "@/components/Bouquet";
import { Header, Logo } from "@/components/Header";
import { PageView } from "@/components/PageView";
import { toast } from "@/components/Toaster";
import { WaxSeal } from "@/components/views/GiftView";
import {
  BookmarkArt, BraceletArt, CapsuleArt, CareBox, Cassette, CouponTicket, JarArt, OrigamiShape, PuzzleCuts, RecipeCard, WallBoard,
} from "@/components/views/MoreViews";
import { EXAMPLE_IDEAS, generateDraft } from "@/lib/ai";
import { GIFT_GROUPS, GIFT_TYPES, PAGE_ASPECT, paletteVars } from "@/lib/design";
import { blankGift, deleteGift, listGifts, saveGift, shareUrl } from "@/lib/store";
import type { Gift, GiftType } from "@/lib/types";

const FLOATERS = [
  { e: "💌", x: "6%", y: "18%", r: -12, d: 0 },
  { e: "🌷", x: "88%", y: "14%", r: 10, d: 0.8 },
  { e: "📸", x: "10%", y: "72%", r: 8, d: 1.6 },
  { e: "🎀", x: "84%", y: "68%", r: -8, d: 0.4 },
  { e: "✂️", x: "3%", y: "46%", r: 16, d: 1.2 },
  { e: "🧸", x: "91%", y: "42%", r: -14, d: 2 },
];

function Thumb({ gift }: { gift: Gift }) {
  const vars = paletteVars(gift.palette);
  if (gift.type === "bouquet")
    return (
      <div className="mx-auto w-[62%]" style={vars}>
        <Bouquet data={gift.bouquet!} />
      </div>
    );
  if (gift.type === "letter")
    return (
      <div className="relative mx-auto mt-6 aspect-[3/2] w-[78%] rounded-md shadow-md" style={{ ...vars, background: gift.letter!.envelope }}>
        <div
          className="absolute inset-x-0 top-0 h-[62%]"
          style={{ background: gift.letter!.envelope, clipPath: "polygon(0 0,100% 0,50% 100%)", filter: "brightness(0.95)" }}
        />
        <div className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2">
          <WaxSeal color={gift.letter!.seal} icon={gift.letter!.sealIcon} size={44} />
        </div>
        <p className="absolute bottom-2 left-3 font-hand text-sm" style={{ color: "var(--ink)" }}>to {gift.to || "you"}</p>
      </div>
    );
  const wrap = (w: string, node: ReactNode) => (
    <div className={`mx-auto ${w}`} style={vars}>
      {node}
    </div>
  );
  switch (gift.type) {
    case "recipe":
      return wrap("w-[92%] -rotate-2", <RecipeCard gift={gift} />);
    case "bookmark":
      return wrap("w-[24%] mt-8 rotate-6", <BookmarkArt gift={gift} />);
    case "papercraft":
      return wrap("w-[62%]", <OrigamiShape shape={gift.papercraft!.shape} color={gift.papercraft!.paper} className="w-full" />);
    case "puzzle":
      return wrap("w-[56%] rotate-2", <PageView page={gift.pages[0]} texture={gift.texture} aspect={1} className="rounded-md shadow-lg" underlay={<PuzzleCuts n={gift.puzzle!.grid} />} />);
    case "capsule":
      return wrap("w-[34%]", <CapsuleArt />);
    case "coupons":
      return wrap(
        "w-[90%] space-y-2",
        gift.coupons!.items.slice(0, 2).map((c, i) => (
          <div key={c.id} style={{ rotate: `${i ? 2 : -2}deg` }}>
            <CouponTicket c={c} i={i} color={gift.coupons!.color} />
          </div>
        )),
      );
    case "jar":
      return wrap("w-[44%]", <JarArt gift={gift} />);
    case "mixtape":
      return wrap("w-[82%] -rotate-3", <Cassette gift={gift} />);
    case "bracelet":
      return wrap("w-full", <BraceletArt data={gift.bracelet!} className="w-full" />);
    case "wall":
      return wrap("w-[150%] -ml-[25%] scale-[.62] origin-top", <WallBoard gift={{ ...gift, to: "" }} notes={gift.wall!.notes.slice(0, 4)} compact />);
    case "carepackage":
      return wrap("w-[60%]", <CareBox gift={gift} />);
  }
  const pg = gift.pages[0];
  const width = gift.type === "card" ? "w-[56%]" : gift.type === "album" ? "w-[66%]" : gift.type === "postcard" ? "w-[90%] -rotate-2" : "w-[86%]";
  return (
    <div className={`mx-auto ${width}`} style={vars}>
      <PageView page={pg} texture={gift.texture} aspect={PAGE_ASPECT[gift.type]} className={`rounded-md shadow-lg ${gift.type === "collage" ? "deckle" : ""}`} />
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [mine, setMine] = useState<Gift[] | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMine(listGifts());
    setMounted(true);
  }, []);

  const samples = useMemo(
    () => (mounted ? Object.fromEntries(GIFT_TYPES.map((g, i) => [g.type, generateDraft(g.type, EXAMPLE_IDEAS[g.type], 7 + i)])) : {}) as Record<GiftType, Gift>,
    [mounted],
  );

  const scratch = (type: GiftType) => {
    const g = blankGift(type);
    saveGift(g);
    router.push(`/edit?id=${g.id}`);
  };

  const remove = (id: string) => {
    deleteGift(id);
    setMine(listGifts());
    toast("Gift deleted");
  };

  const copy = async (g: Gift) => {
    await navigator.clipboard.writeText(shareUrl(g)).catch(() => {});
    toast("Share link copied 💌");
  };

  return (
    <div className="min-h-screen">
      <Header />

      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blush/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-32 h-96 w-96 rounded-full bg-lilac/50 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-mint/50 blur-3xl" />
        {FLOATERS.map((f) => (
          <span
            key={f.e}
            className="floaty pointer-events-none absolute hidden text-5xl drop-shadow-md md:block"
            style={{ left: f.x, top: f.y, rotate: `${f.r}deg`, animationDelay: `${f.d}s` }}
          >
            {f.e}
          </span>
        ))}
        <div className="relative mx-auto max-w-4xl px-5 pb-24 pt-20 text-center sm:pt-28">
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-hand text-2xl text-blush-deep">
            cards · bouquets · mixtapes · jars of notes · and more
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-3 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl"
          >
            Handmade gifts,
            <br />
            <span className="squiggle italic">made virtual.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-ink-soft sm:text-xl"
          >
            Craft a digital gift on paper textures with handwriting, stickers and your own photos. Or describe your idea and let AI draft one for you to finish. Then send it as a link.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="mt-9 flex flex-wrap justify-center gap-3"
          >
            <Link href="#types" className="btn btn-soft !px-6 !py-3.5 text-lg">✂️ Make from scratch</Link>
            <Link href="/create/card?mode=ai" className="btn btn-primary !px-6 !py-3.5 text-lg">✨ Let AI make it</Link>
          </motion.div>
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { n: "1", t: "Pick a gift", d: `${GIFT_TYPES.length} kinds, from cards and bouquets to mixtapes, puzzles and group memory walls.`, e: "🎁", bg: "bg-blush/50" },
            { n: "2", t: "Make it yours", d: "Build it by hand, or share the idea and let AI draft it. You can change every detail.", e: "🖍️", bg: "bg-lilac/50" },
            { n: "3", t: "Send the link", d: "They open it with a little unwrap: cards fold open, flowers bloom, jars shake, puzzles get solved.", e: "💌", bg: "bg-mint/60" },
          ].map((s, i) => (
            <div key={s.n} className={`card-paper relative p-6 ${i === 1 ? "md:translate-y-4" : ""}`}>
              <div className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl ${s.bg}`}>{s.e}</div>
              <h3 className="mt-4 font-display text-xl font-bold">
                <span className="font-hand text-2xl text-blush-deep">{s.n}.</span> {s.t}
              </h3>
              <p className="mt-1 text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* gift types */}
      <section id="types" className="scroll-mt-20 bg-white/40 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-4xl font-bold">What are we making?</h2>
          <p className="mt-2 text-lg text-ink-soft">{GIFT_TYPES.length} kinds of gifts, each with its own reveal.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {GIFT_GROUPS.map((grp) => (
              <a key={grp.id} href={`#group-${grp.id}`} className="chip">{grp.id}</a>
            ))}
          </div>
          {GIFT_GROUPS.map((grp, gi) => (
            <div key={grp.id} id={`group-${grp.id}`} className="mt-14 scroll-mt-24">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-dashed border-ink/15 pb-3">
                <h3 className="font-display text-3xl font-bold">{grp.id}</h3>
                <p className="font-hand text-xl text-blush-deep">{grp.blurb}</p>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {GIFT_TYPES.filter((g) => g.group === grp.id).map((g, i) => (
                  <motion.div
                    key={g.type}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 3) * 0.06 }}
                    className="card-paper group flex flex-col overflow-hidden"
                  >
                    <div
                      className="relative grid h-60 place-items-center overflow-hidden p-4"
                      style={samples[g.type] ? { ...paletteVars(samples[g.type].palette), background: "var(--gift-bg)" } : undefined}
                    >
                      <div className="w-full transition duration-500 group-hover:-rotate-2 group-hover:scale-[1.04]">
                        {samples[g.type] ? <Thumb gift={samples[g.type]} /> : <div className="text-center text-6xl">{g.emoji}</div>}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-2xl font-bold">
                        {g.emoji} {g.name}
                      </h3>
                      <p className="mt-1 text-ink-soft">{g.blurb}</p>
                      <p className="mt-2 font-hand text-xl text-blush-deep">↳ {g.touch}</p>
                      <div className="flex-1" />
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        <button className="btn btn-soft whitespace-nowrap !px-3 !py-2.5 text-sm" onClick={() => scratch(g.type)}>✂️ From scratch</button>
                        <Link href={`/create/${g.type}?mode=ai`} className="btn btn-primary whitespace-nowrap !px-3 !py-2.5 text-sm">✨ With AI</Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {gi === GIFT_GROUPS.length - 1 && (
                <div className="card-paper flex flex-col items-center justify-center gap-3 p-8 text-center" style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--color-butter) 70%, white), color-mix(in srgb, var(--color-peach) 70%, white))" }}>
                  <div className="text-5xl">🪄</div>
                  <h3 className="font-display text-2xl font-bold">Not sure what to make?</h3>
                  <p className="text-ink-soft">Tell us who it&apos;s for and what you remember about them. We&apos;ll draft a card to start from.</p>
                  <Link href="/create/card?mode=ai" className="btn btn-primary mt-2">Start with an idea</Link>
                </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* my gifts */}
      <section id="my-gifts" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <h2 className="font-display text-4xl font-bold">My gifts</h2>
        <p className="mt-2 text-ink-soft">Gifts are saved in this browser only.</p>
        {mine && mine.length === 0 && (
          <div className="card-paper mt-8 p-10 text-center">
            <div className="text-5xl">📭</div>
            <p className="mt-3 font-hand text-2xl">Nothing here yet. Your first gift is waiting to be made.</p>
            <Link href="#types" className="btn btn-soft mt-4">Make a gift</Link>
          </div>
        )}
        {mine && mine.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {mine.map((g) => (
              <div key={g.id} className="card-paper flex flex-col overflow-hidden">
                <Link href={`/edit?id=${g.id}`} className="grid h-44 place-items-center overflow-hidden p-3" style={{ ...paletteVars(g.palette), background: "var(--gift-bg)" }}>
                  <div className="w-full scale-90">
                    <Thumb gift={g} />
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-bold leading-tight">{g.title || "Untitled gift"}</p>
                  <p className="text-sm text-ink-soft">
                    {GIFT_TYPES.find((t) => t.type === g.type)?.name}
                    {g.to ? ` · for ${g.to}` : ""} · {new Date(g.updatedAt).toLocaleDateString()}
                  </p>
                  <div className="flex-1" />
                  <div className="mt-3 flex gap-1.5">
                    <Link href={`/edit?id=${g.id}`} className="btn btn-soft flex-1 !px-2 !py-1.5 text-sm">Edit</Link>
                    <button className="btn btn-ghost !px-2 !py-1.5 text-sm" title="Copy share link" onClick={() => copy(g)}>🔗</button>
                    <a href={shareUrl(g)} target="_blank" rel="noreferrer" className="btn btn-ghost !px-2 !py-1.5 text-sm" title="Open as recipient">👀</a>
                    <button className="btn btn-ghost !px-2 !py-1.5 text-sm" title="Delete" onClick={() => remove(g.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-ink/5 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-ink-soft">
          <Logo />
          <p className="font-hand text-lg">made with paper, glue & a little magic ✨</p>
          <p>Prototype · AI is simulated · gifts live in your browser and in links</p>
        </div>
      </footer>
    </div>
  );
}
