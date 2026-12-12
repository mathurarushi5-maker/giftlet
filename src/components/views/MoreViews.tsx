"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ElementContent, elementBoxStyle, PageView } from "@/components/PageView";
import { toast } from "@/components/Toaster";
import { fontCss, NOTE_COLORS, PAGE_ASPECT } from "@/lib/design";
import { contributeUrl, uid } from "@/lib/store";
import type { BraceletData, Gift, WallNote } from "@/lib/types";

export interface ViewProps {
  gift: Gift;
  animate?: boolean;
  /** Sender-side preview (editor). Allows peeking into locked capsules. */
  preview?: boolean;
  /** Memory wall opened from a "collect notes" link. */
  contribute?: boolean;
  /** Rendered as the live preview inside the editor. */
  editing?: boolean;
}

const cq: CSSProperties = { containerType: "inline-size" };
const hand = (id = "caveat") => ({ fontFamily: fontCss(id) });

function Confetti({ count = 26 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r = 140 + (i % 4) * 45;
        return { e: ["🎉", "✨", "💖", "⭐", "🌸", "🎊"][i % 6], x: Math.cos(a) * r, y: Math.sin(a) * r - 40, rot: (i * 53) % 360 };
      }),
    [count],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-30">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute text-2xl"
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
          animate={{ x: b.x, y: b.y, opacity: [0, 1, 0], scale: 1.1, rotate: b.rot }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          {b.e}
        </motion.span>
      ))}
    </div>
  );
}

/* =============================== Postcard =============================== */
export function PostmarkLines({ gift }: { gift: Gift }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute bottom-[8%] left-[52%] top-[8%] w-px" style={{ background: "color-mix(in srgb, var(--ink) 30%, transparent)" }} />
      {[50, 62, 74, 86].map((y) => (
        <div key={y} className="absolute left-[57%] right-[6%] h-px" style={{ top: `${y}%`, background: "color-mix(in srgb, var(--ink) 22%, transparent)" }} />
      ))}
      <Stamp emoji={gift.postcard?.stamp ?? "🌷"} />
    </div>
  );
}

function Stamp({ emoji }: { emoji: string }) {
  return (
    <div
      className="absolute right-[5%] top-[7%] grid w-[15%] place-items-center bg-white p-[1%] shadow"
      style={{ aspectRatio: "4 / 5", rotate: "3deg" }}
    >
      <div className="grid h-full w-full place-items-center" style={{ background: "var(--accent)", outline: "0.4cqw dashed white", outlineOffset: "-1.4cqw" }}>
        <span style={{ fontSize: "7cqw" }}>{emoji}</span>
      </div>
    </div>
  );
}

function Postmark({ place, stamped }: { place: string; stamped: boolean }) {
  const date = new Date().toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  return (
    <motion.div
      className="pointer-events-none absolute right-[13%] top-[12%] z-10 grid aspect-square w-[20%] place-items-center rounded-full text-center font-bold"
      style={{ border: "0.5cqw solid #3c4a73", color: "#3c4a73", opacity: 0.75, fontSize: "1.6cqw", letterSpacing: ".08em" }}
      initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
      animate={stamped ? { scale: 1, opacity: 0.75, rotate: -14 } : { scale: 2.4, opacity: 0, rotate: -30 }}
      transition={{ type: "spring", stiffness: 380, damping: 16, delay: stamped ? 0.9 : 0 }}
    >
      <div>
        <div className="truncate px-[10%]">{place.toUpperCase().slice(0, 18)}</div>
        <div className="my-[4%] h-[0.3cqw] bg-current" />
        <div>{date}</div>
      </div>
    </motion.div>
  );
}

export function PostcardView({ gift, animate = true }: ViewProps) {
  const [back, setBack] = useState(false);
  const [front, rear] = gift.pages;
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="w-[min(680px,92vw)]" style={{ perspective: 2000 }}>
        <div
          className="preserve-3d relative cursor-pointer"
          style={{ aspectRatio: PAGE_ASPECT.postcard, transform: `rotateY(${back ? 180 : 0}deg)`, transition: "transform 1s cubic-bezier(.6,.1,.2,1)" }}
          onClick={() => setBack((b) => !b)}
          role="button"
          aria-label={back ? "Flip to the front" : "Flip to read the back"}
        >
          <div className="backface-hidden absolute inset-0">
            {front && <PageView page={front} texture={gift.texture} aspect={PAGE_ASPECT.postcard} className="deckle h-full rounded-md" />}
          </div>
          <div className="backface-hidden absolute inset-0" style={{ transform: "rotateY(180deg)" }}>
            {rear && (
              <PageView page={rear} texture={gift.texture} aspect={PAGE_ASPECT.postcard} className="deckle h-full rounded-md" animate={animate && back} delay={0.5} underlay={<PostmarkLines gift={gift} />}>
                <Postmark place={gift.postcard?.place ?? ""} stamped={back} />
              </PageView>
            )}
          </div>
        </div>
      </div>
      <p className="text-sm font-bold text-ink-soft">{back ? "Tap to see the front" : "Tap the postcard to flip it over ✨"}</p>
    </div>
  );
}

/* =============================== Recipe =============================== */
export function RecipeCard({ gift, className = "" }: { gift: Gift; className?: string }) {
  const r = gift.recipe!;
  return (
    <div
      className={`relative overflow-hidden rounded-md shadow-lg ${className}`}
      style={{
        ...cq,
        aspectRatio: PAGE_ASPECT.recipe,
        background: "#fffdf7",
        backgroundImage: "var(--noise), linear-gradient(transparent 0 calc(100% - 1px), color-mix(in srgb, #7fb2e5 55%, transparent) 0)",
        backgroundSize: "auto, 100% 4.4cqw",
        backgroundPosition: "0 0, 0 1.6cqw",
        color: "var(--ink)",
      }}
    >
      <div className="absolute inset-x-0 top-0 h-[17%]" style={{ background: "#fffdf7", backgroundImage: "var(--noise)" }} />
      <div className="absolute inset-x-0 top-[17%] h-[0.35cqw] bg-[#e88a9a]" />
      <div className="absolute bottom-0 left-[6%] top-0 w-[0.2cqw] bg-[#e88a9a]/60" />
      <div className="absolute inset-0 flex flex-col px-[8%] pb-[3%] pt-[2.4%]" style={{ ...hand(r.font) }}>
        <div className="flex items-baseline gap-[2%]" style={{ fontSize: "4.4cqw", lineHeight: 1.25 }}>
          <span className="shrink-0 font-sans font-extrabold opacity-50" style={{ fontSize: "1.6cqw", letterSpacing: ".1em" }}>RECIPE FOR</span>
          <span className="truncate">{r.dish}</span>
          <span className="ml-auto">{r.emoji}</span>
        </div>
        <div className="font-sans font-bold opacity-60" style={{ fontSize: "1.5cqw", marginTop: "0.6cqw" }}>
          SERVES: {r.serves} · TIME: {r.time}
        </div>
        <div className="mt-[1.6%] grid min-h-0 flex-1 grid-cols-[1fr_1.35fr] gap-[4%]" style={{ fontSize: "2.5cqw", lineHeight: "4.4cqw" }}>
          <ul className="min-h-0 overflow-hidden">
            {r.ingredients.filter(Boolean).map((x, i) => (
              <li key={i} className="truncate">• {x}</li>
            ))}
          </ul>
          <ol className="min-h-0 overflow-hidden">
            {r.steps.filter(Boolean).map((x, i) => (
              <li key={i} className="line-clamp-2">{i + 1}. {x}</li>
            ))}
          </ol>
        </div>
        {r.note && (
          <div className="truncate text-right" style={{ fontSize: "2.7cqw", lineHeight: "4.4cqw", color: "#c2577a" }}>♡ {r.note}</div>
        )}
      </div>
    </div>
  );
}

export function RecipeView({ gift, animate = true }: ViewProps) {
  const [out, setOut] = useState(!animate);
  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setOut(true), 500);
    return () => clearTimeout(t);
  }, [animate]);
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[min(680px,94vw)]" style={{ paddingTop: "8%" }}>
        <motion.div
          className="relative z-10"
          initial={false}
          animate={out ? { y: 0, rotate: -1.5 } : { y: "62%", rotate: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 15 }}
        >
          <RecipeCard gift={gift} />
        </motion.div>
        {/* recipe tin */}
        <motion.div
          className="relative z-20 mx-auto -mt-[12%] h-[clamp(70px,16vw,120px)] w-[106%] -translate-x-[3%] rounded-b-2xl rounded-t-md shadow-xl"
          style={{ background: "var(--accent)", backgroundImage: "var(--noise)" }}
          animate={out ? { y: 40, opacity: 0.0 } : { y: 0, opacity: 1 }}
          transition={{ delay: out ? 1.1 : 0, duration: 0.6 }}
        >
          <div className="absolute inset-x-[30%] top-[28%] grid h-[44%] place-items-center rounded-md bg-white/85 text-center font-hand text-xl shadow-inner sm:text-2xl" style={{ color: "var(--ink)" }}>
            recipes ♡
          </div>
        </motion.div>
      </div>
      <p className="mt-6 text-sm font-bold text-ink-soft">{out ? "Straight from the recipe tin 🥧" : "Opening the recipe tin…"}</p>
    </div>
  );
}

/* =============================== Bookmark =============================== */
export function BookmarkArt({ gift, animate = false, className = "" }: { gift: Gift; animate?: boolean; className?: string }) {
  const tassel = gift.bookmark?.tassel ?? "#bfaaf2";
  return (
    <div className={`relative ${className}`}>
      {/* tassel */}
      <svg viewBox="0 0 60 90" className="absolute -top-[22%] left-1/2 w-[40%] -translate-x-1/2" aria-hidden>
        <path d="M30 88 C 26 60, 36 40, 30 18" stroke={tassel} strokeWidth="3" fill="none" />
        <circle cx="30" cy="16" r="5" fill={tassel} />
        {[-8, -4, 0, 4, 8].map((dx) => (
          <path key={dx} d={`M30 16 Q ${30 + dx} 6 ${30 + dx * 1.4} 0`} stroke={tassel} strokeWidth="2" fill="none" strokeLinecap="round" />
        ))}
      </svg>
      <PageView page={gift.pages[0]} texture={gift.texture} aspect={PAGE_ASPECT.bookmark} className="deckle rounded-t-[40%_8%] rounded-b-md" animate={animate} delay={0.9} underlay={<div className="absolute left-1/2 top-[3%] z-10 aspect-square w-[12%] -translate-x-1/2 rounded-full bg-black/15 shadow-inner" />} />
    </div>
  );
}

export function BookmarkView({ gift, animate = true }: ViewProps) {
  const [out, setOut] = useState(!animate);
  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setOut(true), 600);
    return () => clearTimeout(t);
  }, [animate]);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex h-[min(640px,120vw)] w-[min(420px,90vw)] items-end justify-center">
        <motion.div
          className="absolute left-1/2 z-10 w-[44%]"
          style={{ x: "-50%", bottom: "8%" }}
          initial={false}
          animate={out ? { y: "-2%", rotate: 3 } : { y: "40%", rotate: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 14 }}
        >
          <BookmarkArt gift={gift} animate={animate} />
        </motion.div>
        {/* the book */}
        <motion.div
          className="relative z-20 h-[38%] w-full rounded-r-xl rounded-l-sm shadow-2xl"
          style={{ background: "var(--accent2)", backgroundImage: "var(--fibers), var(--noise)" }}
          animate={out ? { y: 90, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ delay: out ? 1.2 : 0, duration: 0.7 }}
        >
          <div className="absolute inset-y-0 left-0 w-[7%] bg-black/10" />
          <div className="absolute inset-x-[16%] top-[22%] rounded-md bg-white/70 py-3 text-center font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
            {gift.to ? `${gift.to}'s book` : "a good book"}
          </div>
        </motion.div>
      </div>
      <p className="text-sm font-bold text-ink-soft">{out ? "Keep your place, with love 🔖" : "Something's tucked in this book…"}</p>
    </div>
  );
}

/* =============================== Paper craft =============================== */
export function OrigamiShape({ shape, color, className = "" }: { shape: string; color: string; className?: string }) {
  const F = ({ d, o = 0 }: { d: string; o?: number }) => (
    <>
      <polygon points={d} fill={color} stroke="rgb(0 0 0 / .12)" strokeWidth="1" strokeLinejoin="round" />
      {o > 0 && <polygon points={d} fill="black" opacity={o} />}
      {o < 0 && <polygon points={d} fill="white" opacity={-o} />}
    </>
  );
  return (
    <svg viewBox="0 0 200 160" className={className} style={{ filter: "drop-shadow(0 10px 14px rgb(60 30 40 / .25))" }} aria-hidden>
      {shape === "crane" && (
        <>
          <F d="100,92 28,22 88,82" o={0.08} />
          <F d="100,92 176,12 114,82" o={-0.2} />
          <F d="58,104 100,78 142,104 100,118" />
          <F d="58,104 100,118 100,78" o={0.12} />
          <F d="58,104 24,58 32,56 70,100" o={0.05} />
          <F d="24,58 14,64 32,56" o={0.15} />
          <F d="142,104 182,74 150,108" o={0.1} />
        </>
      )}
      {shape === "heart" && (
        <>
          <F d="100,148 26,80 26,48 52,26 100,52" />
          <F d="100,148 174,80 174,48 148,26 100,52" o={0.1} />
          <F d="26,48 52,26 64,50" o={-0.25} />
          <F d="174,48 148,26 136,50" o={0.05} />
          <F d="100,52 100,148 64,50" o={0.04} />
        </>
      )}
      {shape === "star" && (
        <>
          <F d="100,10 122,62 178,62 132,96 150,150 100,118 50,150 68,96 22,62 78,62" />
          <F d="100,10 100,82 122,62" o={0.1} />
          <F d="178,62 100,82 132,96" o={0.1} />
          <F d="150,150 100,82 100,118" o={0.1} />
          <F d="50,150 100,82 68,96" o={0.1} />
          <F d="22,62 100,82 78,62" o={0.1} />
        </>
      )}
      {shape === "boat" && (
        <>
          <F d="100,20 100,104 54,104" o={-0.2} />
          <F d="100,20 146,104 100,104" o={0.1} />
          <F d="26,104 174,104 148,140 52,140" />
          <F d="26,104 100,104 52,140" o={0.08} />
          <path d="M10 148 Q 40 138 70 148 T 130 148 T 190 148" stroke="#9fc8f2" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
      {shape === "popup" && (
        <>
          <F d="30,60 170,60 186,130 14,130" />
          <F d="30,60 170,60 100,30" o={-0.25} />
          <text x="100" y="104" textAnchor="middle" fontSize="20" fill="rgb(0 0 0 / .45)" fontFamily="var(--font-caveat)">open me ♡</text>
        </>
      )}
    </svg>
  );
}

export function CreaseLines({ shape }: { shape?: string }) {
  if (shape === "popup") return <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/10" aria-hidden />;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {["M0 0 L100 100", "M100 0 L0 100", "M50 0 L50 100", "M0 50 L100 50"].map((d) => (
        <path key={d} d={d} stroke="black" strokeOpacity=".08" strokeWidth=".4" strokeDasharray="2 1.5" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

export function PaperCraftView({ gift, animate = true }: ViewProps) {
  const c = gift.papercraft ?? { shape: "crane", paper: "#f4a6b8" };
  const [open, setOpen] = useState(!animate);
  const pg = gift.pages[0];
  const popup = c.shape === "popup";
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative grid w-[min(540px,90vw)] place-items-center" style={{ perspective: 1600 }}>
        <AnimatePresence mode="wait">
          {!open ? (
            <motion.button
              key="folded"
              className="w-[70%]"
              onClick={() => setOpen(true)}
              aria-label="Unfold the paper"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -10, 0], rotate: [-2, 2, -2] }}
              exit={{ scale: 0.2, rotate: 200, opacity: 0, transition: { duration: 0.55, ease: "easeIn" } }}
              transition={{ y: { repeat: Infinity, duration: 3 }, rotate: { repeat: Infinity, duration: 3 } }}
            >
              <OrigamiShape shape={c.shape} color={c.paper} className="w-full" />
            </motion.button>
          ) : popup ? (
            <motion.div key="popup" className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="relative" style={{ perspective: 1200 }}>
                <div className={`paper tex-${gift.texture} deckle rounded-md`} style={{ aspectRatio: 1, transformStyle: "preserve-3d" }}>
                  <CreaseLines shape="popup" />
                  {pg?.elements.map((el, i) => (
                    <div key={el.id} style={elementBoxStyle(el)}>
                      <motion.div
                        style={{ transformOrigin: "50% 100%" }}
                        initial={animate ? { rotateX: -90, opacity: 0 } : false}
                        animate={{ rotateX: 0, opacity: 1 }}
                        transition={{ delay: 0.7 + i * 0.12, type: "spring", stiffness: 180, damping: 11 }}
                      >
                        <ElementContent el={el} />
                      </motion.div>
                    </div>
                  ))}
                </div>
                {/* top half of the card folding back */}
                {animate && (
                  <motion.div
                    className="absolute inset-x-0 top-0 h-1/2 rounded-t-md"
                    style={{ background: c.paper, backgroundImage: "var(--noise)", transformOrigin: "50% 100%", backfaceVisibility: "hidden" }}
                    initial={{ rotateX: 0 }}
                    animate={{ rotateX: 180, opacity: [1, 1, 0] }}
                    transition={{ duration: 0.9, ease: [0.6, 0.1, 0.2, 1] }}
                  />
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="flat"
              className="w-full"
              initial={animate ? { scale: 0.25, rotate: -120, opacity: 0, clipPath: "polygon(50% 0,100% 50%,50% 100%,0 50%)" } : false}
              animate={{ scale: 1, rotate: 0, opacity: 1, clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }}
              transition={{ duration: 1.1, ease: [0.5, 0.1, 0.2, 1] }}
            >
              {pg && <PageView page={pg} texture={gift.texture} aspect={PAGE_ASPECT.papercraft} className="deckle rounded-sm" animate={animate} delay={0.9} underlay={<CreaseLines />} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="text-sm font-bold text-ink-soft">
        {!open ? `Tap the ${popup ? "card" : "paper " + c.shape} to unfold it ✨` : (
          <button className="underline decoration-wavy underline-offset-4" onClick={() => setOpen(false)}>↺ Fold it back up</button>
        )}
      </p>
    </div>
  );
}

/* =============================== Puzzle =============================== */
export function PuzzleCuts({ n }: { n: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
      {Array.from({ length: n - 1 }, (_, i) => (
        <div key={`v${i}`} className="absolute inset-y-0 border-l-2 border-dashed border-white/80" style={{ left: `${((i + 1) * 100) / n}%` }} />
      ))}
      {Array.from({ length: n - 1 }, (_, i) => (
        <div key={`h${i}`} className="absolute inset-x-0 border-t-2 border-dashed border-white/80" style={{ top: `${((i + 1) * 100) / n}%` }} />
      ))}
    </div>
  );
}

const shuffled = (n: number) => {
  const a = Array.from({ length: n * n }, (_, i) => i);
  do {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (a.every((v, i) => v === i));
  return a;
};

export function PuzzleView({ gift, editing = false }: ViewProps) {
  const n = gift.puzzle?.grid ?? 3;
  const pg = gift.pages[0];
  // order[slot] = piece
  const [order, setOrder] = useState<number[]>(() => Array.from({ length: n * n }, (_, i) => i));
  const [sel, setSel] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const [moves, setMoves] = useState(0);
  const solved = order.length === n * n && order.every((v, i) => v === i);

  useEffect(() => {
    // Shuffle after mount so server and client markup agree.
    const t = setTimeout(() => {
      setOrder(shuffled(n));
      setMoves(0);
    }, 0);
    return () => clearTimeout(t);
  }, [n]);

  const tap = (slot: number) => {
    if (solved) return;
    if (sel === null) return setSel(slot);
    if (sel === slot) return setSel(null);
    setOrder((o) => {
      const c = [...o];
      [c[sel], c[slot]] = [c[slot], c[sel]];
      return c;
    });
    setMoves((m) => m + 1);
    setSel(null);
  };

  if (!pg) return null;
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-[min(500px,88vw)]">
        <div className="relative aspect-square">
          {(peek ? Array.from({ length: n * n }, (_, i) => i) : order).map((piece, slot) => (
            <motion.button
              key={piece}
              layout
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={() => tap(slot)}
              aria-label={`Puzzle piece ${slot + 1}`}
              data-piece={piece}
              className="absolute overflow-hidden"
              style={{
                left: `${(slot % n) * (100 / n)}%`,
                top: `${Math.floor(slot / n) * (100 / n)}%`,
                width: `${100 / n}%`,
                height: `${100 / n}%`,
                padding: solved ? 0 : 2,
                zIndex: sel === slot ? 5 : 1,
              }}
            >
              <div
                className={`relative h-full w-full overflow-hidden transition ${solved ? "" : "rounded-md shadow-md"} ${sel === slot ? "ring-4 ring-blush-deep" : ""}`}
                style={{ transform: sel === slot ? "scale(1.04)" : undefined }}
              >
                <div className="absolute" style={{ width: `${n * 100}%`, left: `${-(piece % n) * 100}%`, top: `${-Math.floor(piece / n) * 100}%` }}>
                  <PageView page={pg} texture={gift.texture} aspect={1} />
                </div>
              </div>
            </motion.button>
          ))}
          {solved && moves > 0 && <Confetti />}
        </div>
      </div>
      <AnimatePresence mode="wait">
        {solved ? (
          <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="font-hand text-3xl" style={{ color: "var(--ink)" }}>{moves > 0 ? `Solved in ${moves} moves! 🎉` : "All put together ♡"}</p>
            <button className="btn btn-ghost mt-1 text-sm" onClick={() => { setOrder(shuffled(n)); setMoves(0); }}>🔀 Shuffle again</button>
          </motion.div>
        ) : (
          <motion.div key="play" className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold text-ink-soft">
            <span>{sel === null ? "Tap two pieces to swap them" : "Now tap where it goes"} · {moves} moves</span>
            <button
              className="btn btn-soft !px-3 !py-1.5 text-sm"
              onPointerDown={() => setPeek(true)}
              onPointerUp={() => setPeek(false)}
              onPointerLeave={() => setPeek(false)}
            >
              👀 Hold to peek
            </button>
            {editing && (
              <button className="btn btn-ghost !px-3 !py-1.5 text-sm" onClick={() => setOrder(Array.from({ length: n * n }, (_, i) => i))}>Solve</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* =============================== Time capsule =============================== */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export function CapsuleArt({ locked = true, className = "" }: { locked?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`} style={cq}>
      <div className="relative mx-auto aspect-[3/4] w-full">
        <div className="absolute inset-x-[8%] bottom-0 top-[22%] rounded-b-[40%] rounded-t-[12%] shadow-xl" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--accent) 80%, black) 0%, var(--accent) 35%, color-mix(in srgb, var(--accent) 60%, white) 55%, var(--accent) 80%)" }}>
          <div className="absolute inset-x-0 top-[18%] h-[6%] bg-black/10" />
          <div className="absolute inset-x-0 top-[34%] text-center" style={{ fontSize: "22cqw" }}>{locked ? "🔒" : "🔓"}</div>
        </div>
        <div className="absolute inset-x-[4%] top-[8%] h-[18%] rounded-[30%] shadow-lg" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--accent2) 70%, black), var(--accent2) 40%, color-mix(in srgb, var(--accent2) 60%, white) 60%, var(--accent2))" }} />
      </div>
    </div>
  );
}

function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const parts = [
    { v: d, l: "days" },
    { v: Math.floor((s % 86400) / 3600), l: "hours" },
    { v: Math.floor((s % 3600) / 60), l: "min" },
    { v: s % 60, l: "sec" },
  ];
  return parts;
}

export function CapsuleView({ gift, animate = true, preview = false }: ViewProps) {
  const unlockAt = gift.capsule?.unlockAt ?? 0;
  const [peek, setPeek] = useState(false);
  const now = useNow(true);
  const unlocked = now >= unlockAt;
  const show = unlocked || peek;
  const pg = gift.pages[0];
  return (
    <div className="flex flex-col items-center gap-5">
      <AnimatePresence mode="wait">
        {!show ? (
          <motion.div key="locked" exit={{ opacity: 0, scale: 0.9 }} className="flex flex-col items-center text-center">
            <motion.div className="w-[min(220px,50vw)]" animate={{ rotate: [-1.5, 1.5, -1.5] }} transition={{ repeat: Infinity, duration: 3 }}>
              <CapsuleArt />
            </motion.div>
            <p className="mt-6 max-w-sm font-hand text-2xl" style={{ color: "var(--ink)" }}>{gift.capsule?.teaser || "Something from the past is waiting for you."}</p>
            <div className="mt-5 flex gap-2">
              {countdown(unlockAt - now).map((p) => (
                <div key={p.l} className="card-paper min-w-16 px-3 py-2">
                  <div className="font-display text-2xl font-bold tabular-nums">{p.v}</div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-ink-soft">{p.l}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm font-bold text-ink-soft">
              Unlocks on {new Date(unlockAt).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })}
            </p>
            {preview && (
              <button className="btn btn-soft mt-4 text-sm" onClick={() => setPeek(true)}>🔑 Peek inside (only you can do this)</button>
            )}
          </motion.div>
        ) : (
          <motion.div key="open" className="flex w-[min(460px,88vw)] flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div initial={animate ? { y: 120, scale: 0.6, rotate: -6 } : false} animate={{ y: 0, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 90, damping: 14 }} className="w-full">
              {pg && <PageView page={pg} texture={gift.texture} aspect={PAGE_ASPECT.capsule} className="deckle rounded-md" animate={animate} delay={0.6} />}
            </motion.div>
            <p className="mt-4 text-sm font-bold text-ink-soft">
              {peek && !unlocked ? (
                <button className="underline decoration-wavy underline-offset-4" onClick={() => setPeek(false)}>🔒 Lock it again</button>
              ) : (
                `Sealed by ${gift.from || "someone who loves you"} · opened ${new Date(unlockAt).toLocaleDateString()}`
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* =============================== Coupons =============================== */
const redeemedKey = (id: string) => `giftlet:redeemed:${id}`;

export function CouponTicket({ c, i, color, redeemed, onRedeem }: { c: { emoji: string; title: string; detail: string }; i: number; color: string; redeemed?: boolean; onRedeem?: () => void }) {
  const notch = "radial-gradient(circle 1.6cqw at 26% 0, #0000 98%, #000) top / 100% 51% no-repeat, radial-gradient(circle 1.6cqw at 26% 100%, #0000 98%, #000) bottom / 100% 51% no-repeat";
  return (
    <div className="relative w-full" style={cq}>
      <div className="relative flex overflow-hidden rounded-xl shadow-md" style={{ aspectRatio: 4.2, mask: notch, WebkitMask: notch, background: `color-mix(in srgb, ${color} 55%, white)`, backgroundImage: "var(--noise)" }}>
        <div className="flex w-[26%] flex-col items-center justify-center border-r-[0.5cqw] border-dashed border-white/90" style={{ background: color }}>
          <span style={{ fontSize: "8cqw", lineHeight: 1 }}>{c.emoji}</span>
          <span className="font-extrabold text-white/90" style={{ fontSize: "1.9cqw", letterSpacing: ".12em" }}>No. {String(i + 1).padStart(2, "0")}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-[4%]" style={{ color: "var(--ink)" }}>
          <div className="font-extrabold uppercase opacity-60" style={{ fontSize: "1.8cqw", letterSpacing: ".18em" }}>Good for</div>
          <div className="truncate" style={{ ...hand(), fontSize: "5.4cqw", lineHeight: 1.05 }}>{c.title}</div>
          <div className="truncate opacity-75" style={{ fontSize: "2.4cqw" }}>{c.detail}</div>
        </div>
        {onRedeem && !redeemed && (
          <button className="absolute bottom-[12%] right-[3%] rounded-full bg-white/85 px-[2.4%] py-[0.8%] font-extrabold shadow-sm transition hover:bg-white" style={{ fontSize: "2.1cqw", color: "var(--ink)" }} onClick={onRedeem}>
            Redeem ✂️
          </button>
        )}
      </div>
      <AnimatePresence>
        {redeemed && (
          <motion.div
            className="pointer-events-none absolute right-[8%] top-1/2 rounded-lg border-[0.6cqw] px-[2%] font-extrabold uppercase"
            style={{ color: "#c2334f", borderColor: "#c2334f", fontSize: "3.6cqw", letterSpacing: ".1em", y: "-50%" }}
            initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 0.85, rotate: -12 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
          >
            Redeemed
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CouponsView({ gift, animate = true }: ViewProps) {
  const d = gift.coupons!;
  const [redeemed, setRedeemed] = useState<string[]>([]);
  useEffect(() => {
    try {
      setRedeemed(JSON.parse(localStorage.getItem(redeemedKey(gift.id)) || "[]"));
    } catch {}
  }, [gift.id]);
  const redeem = (id: string, title: string) => {
    const next = [...redeemed, id];
    setRedeemed(next);
    try {
      localStorage.setItem(redeemedKey(gift.id), JSON.stringify(next));
    } catch {}
    toast(`Redeemed: ${title} 🎟️ Tell ${gift.from || "them"}!`);
  };
  return (
    <div className="flex w-[min(560px,92vw)] flex-col items-center gap-3">
      <div className="mb-2 text-center">
        <p className="font-hand text-4xl" style={{ color: "var(--ink)" }}>{gift.title || "Coupons for you"}</p>
        <p className="text-sm font-bold text-ink-soft">{d.items.length} coupons · {d.items.length - d.items.filter((c) => redeemed.includes(c.id)).length} left to redeem</p>
      </div>
      {d.items.map((c, i) => (
        <motion.div
          key={c.id}
          className="w-full"
          initial={animate ? { opacity: 0, x: i % 2 ? 60 : -60, rotate: i % 2 ? 4 : -4 } : false}
          animate={{ opacity: redeemed.includes(c.id) ? 0.7 : 1, x: 0, rotate: i % 2 ? 0.6 : -0.6 }}
          transition={{ delay: animate ? 0.2 + i * 0.12 : 0, type: "spring", stiffness: 140, damping: 16 }}
        >
          <CouponTicket c={c} i={i} color={d.color} redeemed={redeemed.includes(c.id)} onRedeem={() => redeem(c.id, c.title)} />
        </motion.div>
      ))}
      {redeemed.length > 0 && (
        <button
          className="btn btn-ghost text-xs"
          onClick={() => {
            setRedeemed([]);
            try {
              localStorage.removeItem(redeemedKey(gift.id));
            } catch {}
          }}
        >
          ↺ Un-redeem all
        </button>
      )}
    </div>
  );
}

/* =============================== Jar of notes =============================== */
const NOTE_SPOTS = [
  [22, 82, -20], [44, 86, 10], [66, 83, -8], [78, 72, 24], [32, 70, 14], [55, 72, -26], [18, 62, -6], [70, 60, 18], [42, 58, -14], [60, 50, 8], [28, 48, 28], [50, 40, -18],
];

export function JarArt({ gift, remaining, shaking = false, className = "" }: { gift: Gift; remaining?: number; shaking?: boolean; className?: string }) {
  const j = gift.jar!;
  const count = Math.min(NOTE_SPOTS.length, remaining ?? j.notes.length);
  return (
    <motion.div className={`relative ${className}`} style={cq} animate={shaking ? { rotate: [0, -9, 8, -6, 5, 0] } : { rotate: 0 }} transition={{ duration: 0.7 }}>
      <div className="relative mx-auto aspect-[4/5] w-full">
        {/* lid */}
        <div className="absolute inset-x-[18%] top-0 z-20 h-[12%] rounded-[1.6cqw] shadow" style={{ background: j.lid, backgroundImage: "repeating-linear-gradient(90deg, rgb(0 0 0 / .08) 0 1.2cqw, transparent 1.2cqw 2.6cqw)" }} />
        {/* glass */}
        <div className="absolute inset-x-[8%] bottom-0 top-[10%] overflow-hidden rounded-b-[18%] rounded-t-[14%] border-[0.8cqw] border-white/80" style={{ background: "linear-gradient(90deg, rgb(255 255 255 / .55), rgb(255 255 255 / .18) 40%, rgb(255 255 255 / .35))", boxShadow: "inset 0 0 4cqw rgb(255 255 255 / .6), 0 2cqw 5cqw -2cqw rgb(60 30 40 / .35)" }}>
          {NOTE_SPOTS.slice(0, count).map(([x, y, r], i) => (
            <div
              key={i}
              className="absolute w-[20%] rounded-[0.6cqw] shadow-sm"
              style={{ left: `${x - 10}%`, top: `${y - 5}%`, aspectRatio: 1.6, rotate: `${r}deg`, background: NOTE_COLORS[i % (NOTE_COLORS.length - 1)], backgroundImage: "linear-gradient(90deg, transparent 48%, rgb(0 0 0 / .08) 50%, transparent 52%)" }}
            />
          ))}
          <div className="absolute bottom-[6%] left-[10%] top-[8%] w-[8%] rounded-full bg-white/50 blur-[0.4cqw]" />
        </div>
        {/* label */}
        <div className="absolute inset-x-[20%] top-[26%] z-10 grid min-h-[18%] place-items-center rounded-[1cqw] px-[3%] py-[2%] text-center shadow" style={{ background: "#fffdf6", backgroundImage: "var(--noise)", rotate: "-2deg" }}>
          <span style={{ ...hand(), fontSize: "6.2cqw", lineHeight: 1.05, color: "var(--ink)" }}>{j.label}</span>
        </div>
      </div>
    </motion.div>
  );
}

export function JarView({ gift, animate = true }: ViewProps) {
  const j = gift.jar!;
  const [read, setRead] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const left = j.notes.filter((n) => !read.includes(n.id));
  const note = j.notes.find((n) => n.id === current);

  const pull = () => {
    if (shaking) return;
    if (!left.length) {
      setRead([]);
      setCurrent(null);
      return;
    }
    setShaking(true);
    setCurrent(null);
    setTimeout(() => {
      const n = left[Math.floor(Math.random() * left.length)];
      setRead((r) => [...r, n.id]);
      setCurrent(n.id);
      setShaking(false);
    }, 750);
  };

  return (
    <div className="flex w-[min(560px,92vw)] flex-col items-center">
      <motion.button className="w-[min(260px,60vw)]" onClick={pull} aria-label="Shake the jar" initial={animate ? { y: 40, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }}>
        <JarArt gift={gift} remaining={left.length} shaking={shaking} />
      </motion.button>
      <div className="relative -mt-2 min-h-56 w-full">
        <AnimatePresence mode="wait">
          {note ? (
            <motion.div
              key={note.id}
              className="mx-auto mt-6 w-[min(400px,88vw)]"
              initial={{ y: -160, scale: 0.25, rotate: -20, opacity: 0 }}
              animate={{ y: 0, scale: 1, rotate: -1.5, opacity: 1 }}
              exit={{ y: 40, opacity: 0, rotate: 6 }}
              transition={{ type: "spring", stiffness: 140, damping: 15 }}
            >
              <motion.div
                className="rounded-md px-7 py-6 text-center shadow-lg"
                style={{ ...hand(), fontSize: 26, lineHeight: 1.25, color: "#4a3440", background: NOTE_COLORS[j.notes.indexOf(note) % (NOTE_COLORS.length - 1)], backgroundImage: "var(--noise)", transformOrigin: "top" }}
                initial={{ scaleY: 0.15 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.35, duration: 0.45, ease: "easeOut" }}
              >
                {note.text}
              </motion.div>
            </motion.div>
          ) : (
            <motion.p key="hint" className="mt-8 text-center font-hand text-2xl" style={{ color: "var(--ink)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {shaking ? "shake shake shake…" : `${j.notes.length} folded notes inside. Tap the jar to pull one out.`}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-2 flex items-center gap-3 text-sm font-bold text-ink-soft">
        <span>{read.length} of {j.notes.length} read</span>
        <button className="btn btn-primary !px-4 !py-2 text-sm" onClick={pull}>{left.length ? "🫙 Shake & pull a note" : "↺ Put them all back"}</button>
      </div>
    </div>
  );
}

/* =============================== Mixtape =============================== */
function Reel({ spinning }: { spinning: boolean }) {
  return (
    <motion.svg viewBox="-50 -50 100 100" className="h-full w-full" animate={spinning ? { rotate: 360 } : { rotate: 0 }} transition={spinning ? { repeat: Infinity, duration: 2.4, ease: "linear" } : { duration: 0.3 }}>
      <circle r="46" fill="#3a2e33" />
      <circle r="30" fill="#f7f1ea" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect key={a} x="-4" y="-30" width="8" height="12" rx="2" fill="#3a2e33" transform={`rotate(${a})`} />
      ))}
      <circle r="10" fill="#3a2e33" />
    </motion.svg>
  );
}

export function Cassette({ gift, spinning = false, className = "" }: { gift: Gift; spinning?: boolean; className?: string }) {
  const m = gift.mixtape!;
  return (
    <div className={`relative ${className}`} style={cq}>
      <div className="relative rounded-[4cqw] p-[4%] shadow-xl" style={{ aspectRatio: PAGE_ASPECT.mixtape, background: m.shell, backgroundImage: "linear-gradient(160deg, rgb(255 255 255 / .35), transparent 50%), var(--noise)" }}>
        {[[3, 4], [95, 4], [3, 90], [95, 90]].map(([x, y]) => (
          <span key={`${x}${y}`} className="absolute h-[3cqw] w-[3cqw] rounded-full bg-black/20" style={{ left: `${x - 1}%`, top: `${y}%` }} />
        ))}
        <div className="relative h-[72%] rounded-[2.4cqw] px-[5%] pt-[2.5%]" style={{ background: "#fffdf6", backgroundImage: "var(--noise), repeating-linear-gradient(transparent 0 4.6cqw, rgb(110 140 200 / .35) 4.6cqw calc(4.6cqw + 1px))" }}>
          <div className="flex items-baseline justify-between">
            <span className="truncate" style={{ ...hand("shadows"), fontSize: "6.4cqw", lineHeight: 1.1, color: "var(--ink)" }}>{m.label}</span>
            <span className="font-extrabold opacity-50" style={{ fontSize: "2.2cqw" }}>A</span>
          </div>
          <div className="absolute inset-x-[16%] bottom-[10%] flex h-[46%] items-center justify-between rounded-full bg-[#3a2e33]/85 px-[3%]">
            <div className="aspect-square h-[86%]"><Reel spinning={spinning} /></div>
            <div className="mx-[3%] h-[40%] flex-1 rounded-sm bg-[#5b463f]" />
            <div className="aspect-square h-[86%]"><Reel spinning={spinning} /></div>
          </div>
        </div>
        <div className="absolute bottom-0 left-1/2 h-[16%] w-[56%] -translate-x-1/2 rounded-t-[2cqw] bg-black/15" />
      </div>
    </div>
  );
}

export function MixtapeView({ gift, animate = true }: ViewProps) {
  const m = gift.mixtape!;
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(0);
  useEffect(() => {
    if (!playing || !m.tracks.length) return;
    const t = setInterval(() => setTrack((x) => (x + 1) % m.tracks.length), 3200);
    return () => clearInterval(t);
  }, [playing, m.tracks.length]);
  return (
    <div className="flex w-[min(520px,92vw)] flex-col items-center">
      <motion.div className="w-full" initial={animate ? { y: -40, rotate: -8, opacity: 0 } : false} animate={{ y: 0, rotate: -2, opacity: 1 }} transition={{ type: "spring", stiffness: 110, damping: 14 }}>
        <Cassette gift={gift} spinning={playing || (animate && !playing && track === 0)} />
      </motion.div>
      <button className="btn btn-primary mt-5 !px-5 !py-2 text-sm" onClick={() => setPlaying((p) => !p)}>{playing ? "⏸ Pause" : "▶ Play side A"}</button>
      <motion.div
        className="mt-5 w-[92%] overflow-hidden rounded-md shadow-lg"
        style={{ background: "var(--paper)", backgroundImage: "var(--noise)", color: "var(--ink)", transformOrigin: "top" }}
        initial={animate ? { scaleY: 0, opacity: 0 } : false}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ delay: animate ? 0.6 : 0, duration: 0.7, ease: "easeOut" }}
      >
        <div className="border-b border-dashed border-current/20 px-5 py-3 font-extrabold uppercase tracking-widest opacity-70" style={{ fontSize: 11 }}>Tracklist · side A</div>
        <ol className="px-3 py-2">
          {m.tracks.map((t, i) => (
            <motion.li
              key={t.id}
              className={`flex items-center gap-3 rounded-lg px-2 py-1.5 transition ${playing && i === track ? "bg-white/70" : ""}`}
              initial={animate ? { opacity: 0, x: -10 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: animate ? 0.9 + i * 0.09 : 0 }}
            >
              <span className="w-5 text-right text-xs font-extrabold opacity-50">{playing && i === track ? "♪" : i + 1}</span>
              <span className="min-w-0 flex-1 truncate" style={{ ...hand(), fontSize: 22, lineHeight: 1.1 }}>
                {t.title} <span className="opacity-60">— {t.artist}</span>
              </span>
              {t.url && (
                <a href={t.url} target="_blank" rel="noreferrer" className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold hover:bg-white" title="Listen">🎧</a>
              )}
            </motion.li>
          ))}
        </ol>
        {m.note && <p className="border-t border-dashed border-current/20 px-5 py-3 text-center" style={{ ...hand(), fontSize: 22 }}>{m.note}{gift.from ? ` — ${gift.from}` : ""}</p>}
      </motion.div>
    </div>
  );
}

/* =============================== Friendship bracelet =============================== */
const KNOT = 14;

function knotColor(b: BraceletData, row: number, col: number) {
  const n = b.threads.length;
  const mid = (n - 1) / 2;
  switch (b.pattern) {
    case "chevron":
      return b.threads[Math.round(Math.abs(row - mid) + col) % n];
    case "diamond":
      return b.threads[Math.round(Math.abs(row - mid) + Math.abs((col % (n * 2)) - n)) % n];
    case "candy":
      return b.threads[Math.floor(col / 2) % n];
    default:
      return b.threads[(row + col) % n];
  }
}

export function BraceletArt({ data, animate = false, className = "" }: { data: BraceletData; animate?: boolean; className?: string }) {
  const rows = Math.max(2, data.threads.length);
  const cols = 22;
  const tail = 46;
  const W = cols * KNOT + tail * 2;
  const H = rows * KNOT;
  const beads = data.beads.slice(0, 12).split("");
  const beadW = 15;
  const beadStart = W / 2 - (beads.length * beadW) / 2;
  const top = 30;
  const charmY = top + H + 6;
  return (
    <svg viewBox={`0 0 ${W} ${top + H + 64}`} className={className} aria-hidden>
      {/* tails */}
      {data.threads.map((c, i) => (
        <g key={i}>
          <path d={`M ${tail} ${top + i * KNOT + KNOT / 2} C ${tail - 20} ${top + H / 2}, ${12} ${top + H / 2 + (i - rows / 2) * 6}, ${2} ${top + H / 2 + (i - rows / 2) * 9}`} stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={`M ${W - tail} ${top + i * KNOT + KNOT / 2} C ${W - tail + 20} ${top + H / 2}, ${W - 12} ${top + H / 2 + (i - rows / 2) * 6}, ${W - 2} ${top + H / 2 + (i - rows / 2) * 9}`} stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* knots */}
      {Array.from({ length: cols }).map((_, col) =>
        Array.from({ length: rows }).map((__, row) => {
          const x = tail + col * KNOT + KNOT / 2;
          const y = top + row * KNOT + KNOT / 2;
          const dir = data.pattern === "chevron" ? (row < rows / 2 ? 45 : -45) : data.pattern === "diamond" ? ((col % (rows * 2)) < rows ? 45 : -45) : 45;
          const fill = knotColor({ ...data, threads: data.threads.length ? data.threads : ["#ccc"] }, row, col);
          return (
            <motion.ellipse
              key={`${col}-${row}`}
              cx={x}
              cy={y}
              rx={KNOT * 0.55}
              ry={KNOT * 0.34}
              fill={fill}
              stroke="rgb(0 0 0 / .12)"
              strokeWidth=".8"
              transform={`rotate(${dir} ${x} ${y})`}
              initial={animate ? { opacity: 0, scale: 0.2 } : false}
              animate={{ opacity: 1, scale: 1 }}
              style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}
              transition={{ delay: animate ? col * 0.045 + row * 0.02 : 0, duration: 0.25 }}
            />
          );
        }),
      )}
      {/* beads */}
      {beads.map((ch, i) => (
        <motion.g key={i} initial={animate ? { y: -30, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ delay: animate ? 1.6 + i * 0.08 : 0, type: "spring", stiffness: 300, damping: 14 }}>
          <rect x={beadStart + i * beadW} y={top + H / 2 - 8} width={beadW - 2} height={16} rx={ch === " " ? 8 : 3} fill={ch === " " ? data.threads[0] ?? "#fff" : "#ffffff"} stroke="rgb(0 0 0 / .18)" />
          {ch !== " " && (
            <text x={beadStart + i * beadW + (beadW - 2) / 2} y={top + H / 2 + 4.5} textAnchor="middle" fontSize="11" fontWeight="800" fill="#4a3440" fontFamily="system-ui, sans-serif">{ch}</text>
          )}
        </motion.g>
      ))}
      {/* charm */}
      {data.charm && (
        <motion.g
          initial={animate ? { opacity: 0 } : false}
          animate={animate ? { opacity: 1, rotate: [0, 12, -9, 5, 0] } : { opacity: 1 }}
          style={{ transformOrigin: `${W / 2}px ${top + H}px`, transformBox: "view-box" }}
          transition={{ delay: animate ? 2.4 : 0, duration: 1.6 }}
        >
          <circle cx={W / 2} cy={charmY} r="5" fill="none" stroke="#c9a227" strokeWidth="2.5" />
          <text x={W / 2} y={charmY + 30} textAnchor="middle" fontSize="26">{data.charm}</text>
        </motion.g>
      )}
    </svg>
  );
}

export function BraceletView({ gift, animate = true }: ViewProps) {
  const b = gift.bracelet!;
  return (
    <div className="flex w-[min(720px,94vw)] flex-col items-center">
      <div className="card-paper w-full px-4 py-8 sm:px-8" style={{ background: "var(--paper)", backgroundImage: "var(--fibers), var(--noise)" }}>
        <BraceletArt data={b} animate={animate} className="w-full" />
      </div>
      {b.note && (
        <motion.p className="mt-6 max-w-md text-center font-hand text-3xl" style={{ color: "var(--ink)" }} initial={animate ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ delay: animate ? 2.6 : 0 }}>
          {b.note}
          {gift.from && <span className="mt-1 block text-xl opacity-70">— {gift.from}</span>}
        </motion.p>
      )}
      {animate && <p className="mt-3 text-sm font-bold text-ink-soft">Woven knot by knot, just for you 🧶</p>}
    </div>
  );
}

/* =============================== Memory wall =============================== */
const BOARDS: Record<string, CSSProperties> = {
  cork: { background: "#c9a073", backgroundImage: "radial-gradient(rgb(90 55 25 / .35) 1px, transparent 1.6px), radial-gradient(rgb(255 240 220 / .25) 1px, transparent 1.4px), var(--noise)", backgroundSize: "9px 9px, 13px 13px, auto", boxShadow: "inset 0 0 0 12px #8a6142, inset 0 0 30px rgb(0 0 0 / .3), 0 20px 40px -20px rgb(60 30 20 / .5)" },
  felt: { background: "color-mix(in srgb, var(--accent) 70%, #3a2e4a)", backgroundImage: "var(--fibers), var(--noise)", boxShadow: "inset 0 0 0 12px color-mix(in srgb, var(--accent) 40%, #2a2030), inset 0 0 40px rgb(0 0 0 / .25), 0 20px 40px -20px rgb(60 30 20 / .5)" },
  paper: { background: "var(--paper)", backgroundImage: "var(--noise)", boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .06), 0 20px 40px -20px rgb(60 30 20 / .4)" },
};

export function WallNoteCard({ note, delay = 0, animate = false }: { note: WallNote; delay?: number; animate?: boolean }) {
  return (
    <motion.div
      className="relative mb-4 break-inside-avoid rounded-sm px-4 pb-3 pt-6 shadow-md"
      style={{ background: note.color, backgroundImage: "var(--noise)", color: "#4a3440" }}
      initial={animate ? { opacity: 0, y: -60, rotate: note.rot - 20, scale: 1.1 } : false}
      animate={{ opacity: 1, y: 0, rotate: note.rot, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 160, damping: 13 }}
    >
      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-xl drop-shadow">📌</span>
      <p style={{ ...hand(), fontSize: 21, lineHeight: 1.2, whiteSpace: "pre-wrap" }}>{note.text}</p>
      <p className="mt-2 flex items-center justify-between text-sm font-bold opacity-70">
        <span>— {note.author || "a friend"}</span>
        <span className="text-lg">{note.emoji}</span>
      </p>
    </motion.div>
  );
}

const NOTE_EMOJIS = ["💖", "🌸", "⭐", "🎉", "🫶", "☕", "🌈", "🍀", "🎈", "🐾"];

function AddNoteForm({ onAdd }: { onAdd: (n: WallNote) => void }) {
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [color, setColor] = useState(NOTE_COLORS[0]);
  const [emoji, setEmoji] = useState(NOTE_EMOJIS[0]);
  return (
    <div className="card-paper w-full max-w-md space-y-3 p-5 text-left">
      <h3 className="font-display text-xl font-bold">Pin your note 📌</h3>
      <input className="field" placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={30} />
      <textarea className="field min-h-24" style={{ ...hand(), fontSize: 20, background: color }} placeholder="Write something kind…" value={text} onChange={(e) => setText(e.target.value)} maxLength={280} />
      <div className="flex flex-wrap items-center gap-1.5">
        {NOTE_COLORS.map((c) => (
          <button key={c} aria-label={`Note color ${c}`} onClick={() => setColor(c)} className={`h-7 w-7 rounded-md ring-1 ring-black/10 ${color === c ? "outline-2 outline-offset-2 outline-ink" : ""}`} style={{ background: c }} />
        ))}
        <span className="mx-1 h-5 w-px bg-ink/10" />
        {NOTE_EMOJIS.map((e) => (
          <button key={e} className="chip !px-1.5 !py-0.5" data-on={emoji === e} onClick={() => setEmoji(e)}>{e}</button>
        ))}
      </div>
      <button
        className="btn btn-primary w-full"
        disabled={!text.trim()}
        onClick={() => onAdd({ id: uid(), author: author.trim() || "a friend", text: text.trim(), color, emoji, rot: Math.round((Math.random() - 0.5) * 10) })}
      >
        Pin it to the wall
      </button>
    </div>
  );
}

export function WallBoard({ gift, notes, animate = false, compact = false }: { gift: Gift; notes: WallNote[]; animate?: boolean; compact?: boolean }) {
  const w = gift.wall!;
  const dark = w.board !== "paper";
  return (
    <div className={`relative rounded-xl ${compact ? "p-4" : "p-6 sm:p-9"}`} style={BOARDS[w.board] ?? BOARDS.cork}>
      <div className="mb-6 text-center">
        <span className="inline-block -rotate-1 rounded-sm px-5 py-1.5 shadow-md" style={{ background: "#fffdf6", backgroundImage: "var(--noise)" }}>
          <span style={{ ...hand("dancing"), fontSize: compact ? 22 : 34, color: "#4a3440" }}>{w.heading}</span>
        </span>
        {gift.to && !compact && <p className={`mt-2 text-sm font-bold ${dark ? "text-white/85" : "text-ink-soft"}`}>for {gift.to} · {notes.length} notes</p>}
      </div>
      <div className={compact ? "columns-2 gap-3" : "columns-1 gap-4 sm:columns-2 md:columns-3"}>
        {notes.map((n, i) => (
          <WallNoteCard key={n.id} note={n} animate={animate} delay={animate ? 0.2 + i * 0.12 : 0} />
        ))}
      </div>
    </div>
  );
}

export function WallView({ gift, animate = true, contribute = false, editing = false }: ViewProps) {
  const [notes, setNotes] = useState(gift.wall!.notes);
  const [adding, setAdding] = useState(contribute);
  const [link, setLink] = useState<string | null>(null);
  useEffect(() => setNotes(gift.wall!.notes), [gift.wall]);

  const add = (n: WallNote) => {
    const next = [...notes, n];
    setNotes(next);
    setAdding(false);
    const updated = { ...gift, wall: { ...gift.wall!, notes: next } };
    const url = contributeUrl(updated);
    setLink(url);
    try {
      history.replaceState(null, "", url);
    } catch {}
  };

  return (
    <div className="flex w-[min(1000px,94vw)] flex-col items-center gap-6">
      {contribute && (
        <div className="text-center">
          <p className="font-hand text-3xl" style={{ color: "var(--ink)" }}>You&apos;re invited to add a note ✍️</p>
          <p className="text-ink-soft">This is a group gift for <b>{gift.to || "someone special"}</b>. Pin your note, then send the new link back.</p>
        </div>
      )}
      <div className="w-full">
        <WallBoard gift={gift} notes={notes} animate={animate} />
      </div>
      {!editing && (
        <AnimatePresence mode="wait">
          {adding ? (
            <motion.div key="form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex w-full justify-center">
              <AddNoteForm onAdd={add} />
            </motion.div>
          ) : link ? (
            <motion.div key="link" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-paper w-full max-w-lg p-5 text-center">
              <p className="font-display text-xl font-bold">Pinned! 📌</p>
              <p className="mt-1 text-sm text-ink-soft">
                Your note lives in this new link. Send it back to {gift.from ? <b>{gift.from}</b> : "the organizer"}, or pass it on to the next friend.
              </p>
              <div className="mt-3 flex gap-2">
                <input readOnly className="field font-mono text-xs" value={link} onFocus={(e) => e.target.select()} aria-label="Updated wall link" />
                <button
                  className="btn btn-primary shrink-0"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      toast("Link copied 📌");
                    } catch {
                      toast("Select the link and copy it manually");
                    }
                  }}
                >
                  Copy
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.button key="btn" className="btn btn-soft" onClick={() => setAdding(true)}>＋ Add your note</motion.button>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

/* =============================== Care package =============================== */
export function CareBox({ gift, open = false, className = "", onClick }: { gift: Gift; open?: boolean; className?: string; onClick?: () => void }) {
  const c = gift.carepackage!;
  const box: CSSProperties = { background: c.box, backgroundImage: "var(--fibers), var(--noise)" };
  return (
    <div className={`relative ${className}`} style={{ ...cq, perspective: 800 }} onClick={onClick}>
      <div className="relative mx-auto aspect-[5/4] w-full">
        {/* flaps */}
        <motion.div className="absolute left-0 top-[18%] z-10 h-[16%] w-1/2 rounded-tl-md" style={{ ...box, filter: "brightness(1.05)", transformOrigin: "0% 100%" }} animate={{ rotateZ: open ? -120 : 0 }} transition={{ type: "spring", stiffness: 90, damping: 12 }} />
        <motion.div className="absolute right-0 top-[18%] z-10 h-[16%] w-1/2 rounded-tr-md" style={{ ...box, filter: "brightness(.97)", transformOrigin: "100% 100%" }} animate={{ rotateZ: open ? 120 : 0 }} transition={{ type: "spring", stiffness: 90, damping: 12 }} />
        <div className="absolute inset-x-0 bottom-0 top-[34%] rounded-b-md shadow-xl" style={box}>
          {!open && <div className="absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2 bg-white/35" />}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-3 rounded-sm px-[5%] py-[2%] text-center shadow" style={{ background: "#fffdf6", backgroundImage: "var(--noise)", minWidth: "50%" }}>
            <span style={{ ...hand(), fontSize: "7cqw", lineHeight: 1.1, color: "var(--ink)" }}>{c.label}</span>
          </div>
          <span className="absolute bottom-[6%] right-[5%] font-extrabold uppercase opacity-40" style={{ fontSize: "2.4cqw", letterSpacing: ".12em" }}>this side up ↑</span>
        </div>
      </div>
    </div>
  );
}

export function CarePackageView({ gift, animate = true }: ViewProps) {
  const c = gift.carepackage!;
  const [open, setOpen] = useState(!animate);
  const [pick, setPick] = useState<string | null>(null);
  const item = c.items.find((i) => i.id === pick);
  return (
    <div className="flex w-[min(720px,94vw)] flex-col items-center">
      <AnimatePresence>
        {open && (
          <motion.div className="relative z-20 mb-[-4%] grid w-full grid-cols-3 gap-3 sm:grid-cols-6" initial={false}>
            {c.items.map((it, i) => (
              <motion.button
                key={it.id}
                onClick={() => setPick(it.id === pick ? null : it.id)}
                className={`card-paper flex flex-col items-center gap-1 p-2 text-center transition ${pick === it.id ? "ring-2 ring-ink" : ""}`}
                initial={animate ? { y: 160, scale: 0.3, opacity: 0, rotate: (i - 2) * 20 } : false}
                animate={{ y: 0, scale: 1, opacity: 1, rotate: (i % 2 ? 3 : -3) }}
                transition={{ delay: animate ? 0.5 + i * 0.18 : 0, type: "spring", stiffness: 150, damping: 12 }}
                whileHover={{ y: -4 }}
              >
                <span className="text-4xl">{it.emoji}</span>
                <span className="text-xs font-bold leading-tight">{it.title}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <CareBox gift={gift} open={open} className="w-[min(360px,70vw)] cursor-pointer" onClick={() => setOpen(true)} />
      <div className="mt-5 min-h-28 w-full max-w-md">
        <AnimatePresence mode="wait">
          {item ? (
            <motion.div key={item.id} className="rounded-md px-6 py-5 text-center shadow-lg" style={{ background: "var(--paper)", backgroundImage: "var(--noise)", color: "var(--ink)" }} initial={{ opacity: 0, y: 14, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -1 }} exit={{ opacity: 0, y: -8 }}>
              <div className="text-3xl">{item.emoji}</div>
              <p className="font-display text-lg font-bold">{item.title}</p>
              <p style={{ ...hand(), fontSize: 24, lineHeight: 1.2 }}>{item.message}</p>
            </motion.div>
          ) : (
            <motion.p key="hint" className="text-center text-sm font-bold text-ink-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {open ? "Tap anything in the box to read its note" : (
                <button className="btn btn-primary" onClick={() => setOpen(true)}>📦 Open the box</button>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export const MORE_VIEWS: Record<string, (p: ViewProps) => ReactNode> = {
  postcard: PostcardView,
  recipe: RecipeView,
  bookmark: BookmarkView,
  papercraft: PaperCraftView,
  puzzle: PuzzleView,
  capsule: CapsuleView,
  coupons: CouponsView,
  jar: JarView,
  mixtape: MixtapeView,
  bracelet: BraceletView,
  wall: WallView,
  carepackage: CarePackageView,
};
