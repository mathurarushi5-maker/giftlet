"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { Bouquet } from "@/components/Bouquet";
import { PageView } from "@/components/PageView";
import { fontCss, PAGE_ASPECT, paletteVars } from "@/lib/design";
import type { Gift } from "@/lib/types";
import { MORE_VIEWS, type ViewProps } from "./MoreViews";

/* ---------------- Card: folds open ---------------- */
export function CardView({ gift, animate = true }: { gift: Gift; animate?: boolean }) {
  const [open, setOpen] = useState(false);
  const [cover, inside] = gift.pages;
  return (
    <div className="flex flex-col items-center gap-5">
      <div style={{ perspective: 2200 }} className="w-[min(640px,88vw)]">
        <div
          className="relative flex cursor-pointer"
          onClick={() => setOpen((o) => !o)}
          style={{ transform: `translateX(${open ? 0 : -25}%)`, transition: "transform .9s cubic-bezier(.6,.1,.2,1)" }}
          role="button"
          aria-label={open ? "Close card" : "Open card"}
        >
          <div className="w-1/2" />
          <div className="w-1/2">
            {inside && <PageView page={inside} texture={gift.texture} aspect={PAGE_ASPECT.card} className="deckle rounded-r-md" animate={animate && open} delay={0.5} />}
          </div>
          <div
            className="preserve-3d absolute left-1/2 top-0 h-full w-1/2"
            style={{
              transformOrigin: "left center",
              transform: `rotateY(${open ? -180 : 0}deg)`,
              transition: "transform 1.1s cubic-bezier(.6,.1,.2,1)",
              zIndex: 2,
            }}
          >
            <div className="backface-hidden absolute inset-0">
              {cover && <PageView page={cover} texture={gift.texture} aspect={PAGE_ASPECT.card} className="deckle h-full rounded-r-md" />}
            </div>
            <div className="backface-hidden absolute inset-0" style={{ transform: "rotateY(180deg)" }}>
              <div className={`paper tex-${gift.texture} deckle flex h-full items-center justify-center rounded-l-md`}>
                <div className="text-center opacity-60" style={{ fontFamily: fontCss("caveat"), fontSize: "7cqw" }}>
                  {gift.to ? `for ${gift.to}` : "for you"}
                  <div style={{ fontSize: "10cqw" }}>♡</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="text-sm font-bold text-ink-soft">{open ? "Tap the card to close it" : "Tap the card to open it ✨"}</p>
    </div>
  );
}

/* ---------------- Album: page flip ---------------- */
export function AlbumView({ gift, animate = true }: { gift: Gift; animate?: boolean }) {
  const total = gift.pages.length + 2;
  const [[i, dir], setI] = useState<[number, number]>([0, 1]);
  const go = (d: number) => setI(([cur]) => [Math.max(0, Math.min(total - 1, cur + d)), d]);

  let content;
  if (i === 0) {
    content = (
      <div className="paper deckle flex h-full w-full flex-col items-center justify-center rounded-r-lg rounded-l-sm" style={{ background: "var(--accent)", backgroundImage: "var(--fibers), var(--noise)" }}>
        <div className="absolute inset-y-0 left-0 w-[6%] bg-black/10" />
        <div className={`paper tex-${gift.texture} w-[70%] rotate-[-1.5deg] rounded-sm px-[6%] py-[8%] text-center shadow-md`}>
          <div style={{ fontFamily: fontCss("caveat"), fontSize: "9cqw", lineHeight: 1 }}>{gift.title || "Our album"}</div>
          {(gift.to || gift.from) && (
            <div className="mt-2 opacity-70" style={{ fontFamily: fontCss("patrick"), fontSize: "4cqw" }}>
              {gift.to && `for ${gift.to}`} {gift.from && `· from ${gift.from}`}
            </div>
          )}
        </div>
        <div className="mt-[8%] font-bold opacity-70" style={{ fontSize: "3.4cqw", color: "var(--ink)" }}>tap to open →</div>
      </div>
    );
  } else if (i === total - 1) {
    content = (
      <div className="paper deckle flex h-full w-full items-center justify-center rounded-l-lg rounded-r-sm" style={{ background: "var(--accent)", backgroundImage: "var(--fibers), var(--noise)" }}>
        <div className="text-center" style={{ fontFamily: fontCss("caveat"), fontSize: "8cqw", color: "var(--ink)" }}>
          the end ♡<div style={{ fontSize: "3.6cqw", fontFamily: fontCss("patrick"), opacity: 0.7 }}>made with Giftlet</div>
        </div>
      </div>
    );
  } else {
    content = <PageView page={gift.pages[i - 1]} texture={gift.texture} aspect={PAGE_ASPECT.album} className="deckle h-full rounded-r-md" animate={animate} delay={0.35} />;
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-[min(460px,86vw)]" style={{ perspective: 1800 }}>
        {/* stacked page edges */}
        <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-md bg-white/70 shadow" />
        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-md bg-white/90 shadow" />
        <div className="relative aspect-square" style={{ containerType: "inline-size" }}>
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={i}
              custom={dir}
              className="absolute inset-0 cursor-pointer"
              style={{ transformOrigin: "left center" }}
              initial={{ rotateY: dir > 0 ? 70 : -70, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1, zIndex: 1 }}
              exit={{ rotateY: dir > 0 ? -100 : 100, opacity: 0, zIndex: 2 }}
              transition={{ duration: 0.7, ease: [0.6, 0.1, 0.2, 1] }}
              onClick={(e) => {
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                go(e.clientX - r.left < r.width * 0.3 && i > 0 ? -1 : 1);
              }}
            >
              {content}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn btn-soft !px-4 !py-2" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous page">←</button>
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, k) => (
            <button key={k} onClick={() => setI([k, k > i ? 1 : -1])} aria-label={`Go to page ${k + 1}`} className={`h-2.5 rounded-full transition-all ${k === i ? "w-6 bg-ink" : "w-2.5 bg-ink/20"}`} />
          ))}
        </div>
        <button className="btn btn-soft !px-4 !py-2" onClick={() => go(1)} disabled={i === total - 1} aria-label="Next page">→</button>
      </div>
    </div>
  );
}

/* ---------------- Letter: envelope + wax seal ---------------- */
export function LetterPaper({ gift, className = "" }: { gift: Gift; className?: string }) {
  const l = gift.letter!;
  const scale = l.font === "homemade" ? 0.72 : l.font === "dancing" || l.font === "fraunces" ? 0.9 : 1;
  return (
    <div className={`paper tex-${gift.texture} deckle rounded-sm ${className}`} style={{ aspectRatio: 3 / 4 }}>
      <div className="absolute inset-0 overflow-auto px-[9%] py-[10%]" style={{ fontFamily: fontCss(l.font), color: "var(--ink)" }}>
        <div style={{ fontSize: `${4.6 * scale}cqw`, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{l.body}</div>
        <div className="mt-[6%] text-right" style={{ fontSize: `${4.8 * scale}cqw`, lineHeight: 1.4, whiteSpace: "pre-wrap" }}>{l.signoff}</div>
      </div>
    </div>
  );
}

export function WaxSeal({ color, icon, size = 64 }: { color: string; icon: string; size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full font-bold text-white/85"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${color} 70%, white), ${color} 55%, color-mix(in srgb, ${color} 70%, black))`,
        boxShadow: `0 3px 8px rgb(0 0 0 / .3), inset 0 0 0 ${size * 0.09}px color-mix(in srgb, ${color} 80%, black)`,
        borderRadius: "48% 52% 50% 50% / 52% 48% 52% 48%",
        textShadow: "0 1px 1px rgb(0 0 0 / .4)",
      }}
    >
      {icon}
    </div>
  );
}

export function LetterView({ gift }: { gift: Gift }) {
  const l = gift.letter!;
  const [stage, setStage] = useState<"sealed" | "opening" | "reading">("sealed");
  const open = () => {
    if (stage !== "sealed") return;
    setStage("opening");
    setTimeout(() => setStage("reading"), 2100);
  };
  const env = { backgroundColor: l.envelope, backgroundImage: "var(--noise)" };

  return (
    <div className="flex w-full flex-col items-center">
      <AnimatePresence mode="wait">
        {stage !== "reading" ? (
          <motion.div key="env" exit={{ opacity: 0, y: 80, transition: { duration: 0.5 } }} className="flex flex-col items-center gap-5">
            <div className="relative mt-[22vh] w-[min(520px,88vw)] sm:mt-40" style={{ aspectRatio: 3 / 2, perspective: 1200 }}>
              {/* back of envelope */}
              <div className="absolute inset-0 rounded-md shadow-xl" style={{ ...env, filter: "brightness(.93)" }} />
              {/* the letter inside */}
              <motion.div
                className="absolute inset-x-[7%] top-[6%] h-[88%] overflow-hidden rounded-sm"
                style={{ zIndex: 10 }}
                animate={stage === "opening" ? { y: "-62%" } : { y: 0 }}
                transition={{ delay: 0.75, duration: 0.9, ease: "easeOut" }}
              >
                <div className={`paper tex-${gift.texture} h-full px-[8%] py-[6%]`} style={{ fontFamily: fontCss(l.font), fontSize: "3.4cqw" }}>
                  <div className="line-clamp-3 whitespace-pre-wrap opacity-80">{l.body}</div>
                </div>
              </motion.div>
              {/* front pocket */}
              <div
                className="absolute inset-0 rounded-md"
                style={{ ...env, zIndex: 20, clipPath: "polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)" }}
              >
                <div className="absolute bottom-[14%] left-[8%] text-ink/80" style={{ fontFamily: fontCss("caveat"), fontSize: "min(5vw, 28px)" }}>
                  To: {gift.to || "you"}
                </div>
                <div className="absolute right-[6%] bottom-[12%] grid h-[26%] w-[15%] rotate-3 place-items-center border-2 border-dashed border-white/80 text-2xl" style={{ background: "var(--accent)" }}>
                  {l.sealIcon === "♥" ? "💌" : "🌸"}
                </div>
              </div>
              {/* flap */}
              <div
                className="absolute inset-x-0 top-0 h-[58%] origin-top"
                style={{
                  zIndex: stage === "sealed" ? 30 : 5,
                  transform: `rotateX(${stage === "sealed" ? 0 : 180}deg)`,
                  transition: "transform .7s ease, z-index 0s .35s",
                  transformStyle: "preserve-3d",
                }}
              >
                <div className="absolute inset-0" style={{ ...env, filter: "brightness(1.03) drop-shadow(0 2px 2px rgb(0 0 0/.15))", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
              </div>
              {/* wax seal */}
              <AnimatePresence>
                {stage === "sealed" && (
                  <motion.button
                    onClick={open}
                    exit={{ scale: 0, rotate: 40, opacity: 0 }}
                    whileHover={{ scale: 1.08 }}
                    className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2"
                    style={{ zIndex: 40 }}
                    aria-label="Break the wax seal"
                  >
                    <WaxSeal color={l.seal} icon={l.sealIcon} size={68} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
            <p className="text-sm font-bold text-ink-soft">{stage === "sealed" ? "Tap the wax seal to open ✉️" : "Opening…"}</p>
          </motion.div>
        ) : (
          <motion.div
            key="paper"
            initial={{ opacity: 0, y: 60, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className="w-[min(560px,92vw)]"
          >
            <LetterPaper gift={gift} />
            <div className="mt-4 text-center">
              <button className="btn btn-ghost text-sm" onClick={() => setStage("sealed")}>↺ Put it back in the envelope</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Bouquet + Collage ---------------- */
export function BouquetView({ gift, animate = true }: { gift: Gift; animate?: boolean }) {
  return (
    <div className="w-[min(440px,86vw)]">
      <Bouquet data={gift.bouquet!} bloom={animate} />
    </div>
  );
}

export function CollageView({ gift, animate = true }: { gift: Gift; animate?: boolean }) {
  return (
    <div className="w-[min(780px,92vw)]">
      <PageView page={gift.pages[0]} texture={gift.texture} aspect={PAGE_ASPECT.collage} className="deckle rounded-md" animate={animate} delay={0.2} />
    </div>
  );
}

export function GiftView({ gift, animate = true, preview, contribute, editing }: ViewProps) {
  const More = MORE_VIEWS[gift.type];
  const views: Partial<Record<Gift["type"], ReactNode>> = {
    card: <CardView gift={gift} animate={animate} />,
    album: <AlbumView gift={gift} animate={animate} />,
    letter: <LetterView gift={gift} />,
    bouquet: <BouquetView gift={gift} animate={animate} />,
    collage: <CollageView gift={gift} animate={animate} />,
  };
  return (
    <div style={paletteVars(gift.palette)} className="flex w-full justify-center">
      {More ? <More gift={gift} animate={animate} preview={preview} contribute={contribute} editing={editing} /> : views[gift.type]}
    </div>
  );
}
