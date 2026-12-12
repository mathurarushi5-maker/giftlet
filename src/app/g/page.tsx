"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/Header";
import { GiftView } from "@/components/views/GiftView";
import { giftTypeMeta, paletteVars } from "@/lib/design";
import { decodeGift } from "@/lib/store";
import type { Gift } from "@/lib/types";

type Stage = "loading" | "invalid" | "closed" | "opening" | "open";

const BURST = ["🌸", "✨", "💖", "🎀", "⭐", "🌷", "💫", "🫧"];

export default function RecipientPage() {
  const [gift, setGift] = useState<Gift | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [contribute, setContribute] = useState(false);

  useEffect(() => {
    const read = () => {
      const g = decodeGift(window.location.hash.slice(1));
      const add = new URLSearchParams(window.location.search).get("add") === "1" && g?.type === "wall";
      setGift(g);
      setContribute(add);
      setStage(g ? (add ? "open" : "closed") : "invalid");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const open = () => {
    setStage("opening");
    setTimeout(() => setStage("open"), 1300);
  };

  const burst = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
        const r = 160 + (i % 4) * 50;
        return { e: BURST[i % BURST.length], x: Math.cos(a) * r, y: Math.sin(a) * r - 60, rot: (i * 47) % 360 };
      }),
    [],
  );

  if (stage === "loading") return <div className="min-h-screen" />;

  if (stage === "invalid" || !gift)
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div className="card-paper max-w-md p-8">
          <div className="text-5xl">🥀</div>
          <h1 className="mt-3 font-display text-2xl font-bold">This gift link looks unwrapped already</h1>
          <p className="mt-2 text-ink-soft">The link seems incomplete or broken. Ask the sender to copy it again.</p>
          <Link href="/" className="btn btn-primary mt-6">Make your own gift</Link>
        </div>
      </div>
    );

  const meta = giftTypeMeta(gift.type);

  return (
    <div className={`relative min-h-screen overflow-x-hidden ${gift.palette === "night" ? "on-dark" : ""}`} style={{ ...paletteVars(gift.palette), background: "var(--gift-bg)" }}>
      <header className="relative z-10 flex items-center justify-between px-5 py-4">
        <Logo />
        {stage === "open" && (
          <Link href="/" className="btn btn-soft !py-2 text-sm">💝 Make one back</Link>
        )}
      </header>

      <AnimatePresence mode="wait">
        {stage !== "open" ? (
          <motion.div
            key="intro"
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.35 }}
            className="flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-6 pb-16 text-center"
          >
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-hand text-3xl" style={{ color: "var(--ink)" }}>
              {gift.to ? `For ${gift.to},` : "Something for you,"}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-1 text-ink-soft">
              a little {meta.name.toLowerCase()} {gift.from ? <>from <b>{gift.from}</b></> : "made by hand"}
            </motion.p>

            <div className="relative mt-12 h-56 w-56">
              {/* burst */}
              {stage === "opening" &&
                burst.map((b, i) => (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 text-3xl"
                    initial={{ x: "-50%", y: "-50%", opacity: 0, scale: 0.3 }}
                    animate={{ x: b.x, y: b.y, opacity: [0, 1, 0], scale: 1.1, rotate: b.rot }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.25 }}
                  >
                    {b.e}
                  </motion.span>
                ))}
              {/* box */}
              <motion.div
                className="absolute inset-x-4 bottom-0 h-36 rounded-b-xl shadow-xl"
                style={{ background: "var(--accent)" }}
                animate={stage === "opening" ? { y: 40, opacity: 0 } : { rotate: [0, -2, 2, -1, 0] }}
                transition={stage === "opening" ? { delay: 0.6, duration: 0.5 } : { repeat: Infinity, duration: 2.4, repeatDelay: 1 }}
              >
                <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-white/70" />
                <div className="absolute inset-0 rounded-b-xl" style={{ backgroundImage: "var(--noise)", opacity: 0.35 }} />
              </motion.div>
              {/* lid */}
              <motion.div
                className="absolute inset-x-0 top-8 h-14 rounded-lg shadow-lg"
                style={{ background: "var(--accent2)" }}
                animate={stage === "opening" ? { y: -220, x: 90, rotate: 38, opacity: 0 } : { y: [0, -4, 0] }}
                transition={stage === "opening" ? { duration: 0.8, ease: "easeIn" } : { repeat: Infinity, duration: 2.4, repeatDelay: 1 }}
              >
                <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-white/70" />
                <div className="absolute -top-9 left-1/2 flex -translate-x-1/2 gap-0">
                  <span className="block h-10 w-12 rotate-[-25deg] rounded-full border-[7px] border-white/80" />
                  <span className="block h-10 w-12 rotate-[25deg] rounded-full border-[7px] border-white/80" />
                </div>
              </motion.div>
            </div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: stage === "opening" ? 0 : 1, y: 0 }}
              transition={{ delay: 0.4 }}
              onClick={open}
              disabled={stage === "opening"}
              className="btn btn-primary mt-12 !px-8 !py-3.5 text-lg"
            >
              Open your gift {meta.emoji}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="gift"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className="flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-4 pb-16"
          >
            <GiftView gift={gift} contribute={contribute} />
            <p className="mt-10 text-center text-sm text-ink-soft">
              Made with <Link href="/" className="font-bold underline decoration-wavy">Giftlet</Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
