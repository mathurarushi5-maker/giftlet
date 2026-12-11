"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Bouquet } from "@/components/Bouquet";
import { CanvasEditor } from "@/components/editor/CanvasEditor";
import {
  BouquetSettings, FlowerShelf, GiftSettings, Inspector, LetterSettings, StemInspector, Toolbox,
} from "@/components/editor/Panels";
import { Logo } from "@/components/Header";
import { toast } from "@/components/Toaster";
import { GiftView, WaxSeal } from "@/components/views/GiftView";
import { generateDraft } from "@/lib/ai";
import { flowerById, fontCss, giftTypeMeta, PAGE_ASPECT, paletteVars } from "@/lib/design";
import { fileToDataUrl, getGift, page as newPage, photoEl, saveGift, shareUrl, stickerEl, tapeEl, textEl, uid } from "@/lib/store";
import type { Gift, GiftElement, Stem } from "@/lib/types";

export default function EditPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}

function Editor() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const [gift, setGift] = useState<Gift | null | undefined>(undefined);
  const [pageIdx, setPageIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [share, setShare] = useState<string | null>(null);
  const [aiBanner, setAiBanner] = useState(params.get("ai") === "1");
  const fileRef = useRef<HTMLInputElement>(null);
  const photoTarget = useRef<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => setGift(getGift(id)), [id]);

  // autosave
  useEffect(() => {
    if (!gift) return;
    const t = setTimeout(() => {
      if (!saveGift(gift)) toast("Storage is full — try fewer or smaller photos");
    }, 350);
    return () => clearTimeout(t);
  }, [gift]);

  const update = useCallback((fn: (g: Gift) => Gift) => setGift((g) => (g ? fn(g) : g)), []);
  const patchGift = (p: Partial<Gift>) => update((g) => ({ ...g, ...p }));

  const updateElements = useCallback(
    (fn: (els: GiftElement[]) => GiftElement[]) =>
      update((g) => ({ ...g, pages: g.pages.map((p, i) => (i === pageIdx ? { ...p, elements: fn(p.elements) } : p)) })),
    [pageIdx, update],
  );
  const patchEl = useCallback(
    (elId: string, patch: Partial<GiftElement>) => updateElements((els) => els.map((e) => (e.id === elId ? { ...e, ...patch } : e))),
    [updateElements],
  );
  const addEl = (el: GiftElement) => {
    updateElements((els) => [...els, el]);
    setSelected(el.id);
  };
  const deleteSelected = useCallback(() => {
    if (!selected) return;
    if (gift?.type === "bouquet") update((g) => ({ ...g, bouquet: { ...g.bouquet!, stems: g.bouquet!.stems.filter((s) => s.id !== selected) } }));
    else updateElements((els) => els.filter((e) => e.id !== selected));
    setSelected(null);
  }, [selected, gift?.type, update, updateElements]);

  // keyboard: delete + escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        e.preventDefault();
        deleteSelected();
      }
      if (e.key === "Escape") {
        setSelected(null);
        setPreview(false);
        setShare(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, deleteSelected]);

  const requestPhoto = (target: string | null) => {
    photoTarget.current = target;
    fileRef.current?.click();
  };
  const onFile = async (file?: File) => {
    if (!file) return;
    try {
      const src = await fileToDataUrl(file);
      if (photoTarget.current) patchEl(photoTarget.current, { src });
      else addEl(photoEl({ src, x: 50 + (Math.random() - 0.5) * 20, y: 45 + (Math.random() - 0.5) * 20, w: 40, rot: Math.round((Math.random() - 0.5) * 10) }));
    } catch {
      toast("Couldn't read that image");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  if (gift === undefined) return <div className="grid min-h-screen place-items-center text-ink-soft">Unfolding your gift…</div>;
  if (gift === null)
    return (
      <div className="grid min-h-screen place-items-center text-center">
        <div>
          <p className="font-display text-2xl">We couldn&apos;t find that gift on this device.</p>
          <Link href="/" className="btn btn-primary mt-4">Back home</Link>
        </div>
      </div>
    );

  const meta = giftTypeMeta(gift.type);
  const isCanvas = gift.type === "card" || gift.type === "album" || gift.type === "collage";
  const currentPage = gift.pages[pageIdx];
  const selEl = isCanvas ? currentPage?.elements.find((e) => e.id === selected) : undefined;
  const selStem = gift.type === "bouquet" ? gift.bouquet!.stems.find((s) => s.id === selected) : undefined;

  const regenerate = () => {
    if (!gift.aiBrief) return;
    let ok = true;
    try {
      ok = window.confirm("Replace this draft with a fresh AI draft? Your edits will be lost.");
    } catch {}
    if (!ok) return;
    const g = generateDraft(gift.type, gift.aiBrief, Date.now());
    setGift({ ...g, id: gift.id, createdAt: gift.createdAt });
    setSelected(null);
    setPageIdx(0);
    toast("✨ Fresh draft ready");
  };

  const openShare = () => {
    saveGift(gift);
    setShare(shareUrl(gift));
  };

  const patchStem = (sid: string, p: Partial<Stem>) =>
    update((g) => ({ ...g, bouquet: { ...g.bouquet!, stems: g.bouquet!.stems.map((s) => (s.id === sid ? { ...s, ...p } : s)) } }));

  const addStem = (flower: string) => {
    const s: Stem = { id: uid(), flower, color: flowerById(flower).colors[0], x: 120 + Math.random() * 160, y: 110 + Math.random() * 110, rot: Math.round((Math.random() - 0.5) * 30), scale: 1 };
    update((g) => ({ ...g, bouquet: { ...g.bouquet!, stems: [...g.bouquet!.stems, s] } }));
    setSelected(s.id);
  };

  const pageLabel = (i: number) => (gift.type === "card" ? (i === 0 ? "Cover" : "Inside") : `Page ${i + 1}`);

  return (
    <div className="flex min-h-screen flex-col" style={paletteVars(gift.palette)}>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />

      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/80 backdrop-blur-md">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <Logo className="hidden sm:inline-flex" />
          <span className="hidden h-6 w-px bg-ink/10 sm:block" />
          <span className="text-xl" aria-hidden>{meta.emoji}</span>
          <input
            aria-label="Gift title"
            className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1 font-display text-lg font-bold outline-none hover:bg-white/70 focus:bg-white"
            value={gift.title}
            onChange={(e) => patchGift({ title: e.target.value })}
          />
          <span className="hidden text-xs font-bold text-ink-soft md:block">Saved on this device</span>
          <button className="btn btn-soft !py-2" onClick={() => setPreview(true)}>👀 Preview</button>
          <button className="btn btn-primary !py-2" onClick={openShare}>💌 Share</button>
        </div>
      </header>

      <AnimatePresence>
        {aiBanner && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-center gap-3 bg-gradient-to-r from-blush/60 via-lilac/60 to-sky/60 px-4 py-2.5 text-sm font-bold">
              <span>✨ AI drafted this from your idea. Everything is editable: words, colors, stickers, layout.</span>
              {gift.aiBrief && <button className="underline decoration-wavy underline-offset-4" onClick={regenerate}>Try another draft</button>}
              <button className="opacity-60 hover:opacity-100" onClick={() => setAiBanner(false)} aria-label="Dismiss">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-[270px_minmax(0,1fr)_300px]">
        {/* LEFT */}
        <aside className="card-paper order-2 h-fit p-4 lg:order-1 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-auto">
          {isCanvas && (
            <Toolbox
              onAddText={(font) => addEl(textEl({ font, text: "Your words here", x: 50 + (Math.random() - 0.5) * 16, y: 50 + (Math.random() - 0.5) * 16 }))}
              onAddSticker={(s) => addEl(stickerEl(s, { x: 30 + Math.random() * 40, y: 30 + Math.random() * 40, rot: Math.round((Math.random() - 0.5) * 24) }))}
              onAddPhoto={() => requestPhoto(null)}
              onAddTape={(t) => addEl(tapeEl(t, { x: 30 + Math.random() * 40, y: 20 + Math.random() * 30 }))}
            />
          )}
          {gift.type === "bouquet" && <FlowerShelf onAdd={addStem} />}
          {gift.type === "letter" && <LetterSettings gift={gift} onChange={(p) => update((g) => ({ ...g, letter: { ...g.letter!, ...p } }))} />}
        </aside>

        {/* STAGE */}
        <main className="order-1 flex flex-col items-center gap-4 rounded-3xl p-4 sm:p-8 lg:order-2" style={{ background: "var(--gift-bg)" }}>
          {isCanvas && currentPage && (
            <>
              <div className="w-full" style={{ maxWidth: gift.type === "collage" ? 760 : gift.type === "album" ? 520 : 440 }}>
                <CanvasEditor
                  page={currentPage}
                  texture={gift.texture}
                  aspect={PAGE_ASPECT[gift.type]}
                  selectedId={selected}
                  onSelect={setSelected}
                  onUpdate={patchEl}
                  onPhotoRequest={(eid) => requestPhoto(eid)}
                  onEditText={() => setTimeout(() => textRef.current?.focus(), 30)}
                />
              </div>
              {gift.pages.length > 1 || gift.type === "album" ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {gift.pages.map((p, i) => (
                    <button key={p.id} className="chip" data-on={i === pageIdx} onClick={() => { setPageIdx(i); setSelected(null); }}>
                      {pageLabel(i)}
                    </button>
                  ))}
                  {gift.type === "album" && (
                    <>
                      <button
                        className="chip"
                        onClick={() => {
                          update((g) => ({ ...g, pages: [...g.pages, newPage([photoEl({ y: 44, w: 62, rot: 2 }), textEl({ text: "Add a caption", y: 88, size: 5.5, w: 80 })])] }));
                          setPageIdx(gift.pages.length);
                          setSelected(null);
                        }}
                      >
                        + Add page
                      </button>
                      {gift.pages.length > 1 && (
                        <button
                          className="chip !text-red-500"
                          onClick={() => {
                            update((g) => ({ ...g, pages: g.pages.filter((_, i) => i !== pageIdx) }));
                            setPageIdx(Math.max(0, pageIdx - 1));
                            setSelected(null);
                          }}
                        >
                          Remove page
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : null}
            </>
          )}

          {gift.type === "bouquet" && (
            <div className="w-full max-w-[440px]">
              <Bouquet data={gift.bouquet!} editable selectedId={selected} onSelect={setSelected} onMove={(sid, x, y) => patchStem(sid, { x, y })} />
            </div>
          )}

          {gift.type === "letter" && (
            <div className="w-full max-w-[560px]">
              <div className={`paper tex-${gift.texture} deckle rounded-sm px-[8%] py-[8%]`}>
                <textarea
                  aria-label="Letter text"
                  className="block min-h-[420px] w-full resize-none bg-transparent outline-none"
                  style={{ fontFamily: fontCss(gift.letter!.font), fontSize: gift.letter!.font === "homemade" ? 17 : 22, lineHeight: 1.6, color: "var(--ink)", fieldSizing: "content" } as CSSProperties}
                  value={gift.letter!.body}
                  onChange={(e) => update((g) => ({ ...g, letter: { ...g.letter!, body: e.target.value } }))}
                />
                <textarea
                  aria-label="Sign-off"
                  rows={2}
                  className="mt-4 block w-full resize-none bg-transparent text-right outline-none"
                  style={{ fontFamily: fontCss(gift.letter!.font), fontSize: gift.letter!.font === "homemade" ? 18 : 24, lineHeight: 1.4, color: "var(--ink)" }}
                  value={gift.letter!.signoff}
                  onChange={(e) => update((g) => ({ ...g, letter: { ...g.letter!, signoff: e.target.value } }))}
                />
              </div>
              <div className="mt-6 flex items-center justify-center gap-4 text-sm font-bold text-ink-soft">
                <div className="relative h-16 w-24 rounded shadow-md" style={{ background: gift.letter!.envelope }}>
                  <div className="absolute inset-x-0 top-0 h-9" style={{ background: gift.letter!.envelope, filter: "brightness(1.04)", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
                  <div className="absolute left-1/2 top-9 -translate-x-1/2 -translate-y-1/2"><WaxSeal color={gift.letter!.seal} icon={gift.letter!.sealIcon} size={22} /></div>
                </div>
                Arrives sealed in this envelope
              </div>
            </div>
          )}
        </main>

        {/* RIGHT */}
        <aside className="card-paper order-3 h-fit p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-auto">
          {selEl ? (
            <Inspector
              el={selEl}
              textRef={textRef}
              onChange={(p) => patchEl(selEl.id, p)}
              onDelete={deleteSelected}
              onPhoto={() => requestPhoto(selEl.id)}
              onDuplicate={() => addEl({ ...selEl, id: uid(), x: selEl.x + 4, y: selEl.y + 4 })}
              onLayer={(d) =>
                updateElements((els) => {
                  const i = els.findIndex((e) => e.id === selEl.id);
                  const j = Math.max(0, Math.min(els.length - 1, i + d));
                  const copy = [...els];
                  [copy[i], copy[j]] = [copy[j], copy[i]];
                  return copy;
                })
              }
            />
          ) : selStem ? (
            <StemInspector
              stem={selStem}
              onChange={(p) => patchStem(selStem.id, p)}
              onDelete={deleteSelected}
              onDuplicate={() => {
                const s = { ...selStem, id: uid(), x: Math.min(340, selStem.x + 24), y: selStem.y + 10 };
                update((g) => ({ ...g, bouquet: { ...g.bouquet!, stems: [...g.bouquet!.stems, s] } }));
                setSelected(s.id);
              }}
            />
          ) : (
            <div className="space-y-6">
              <GiftSettings gift={gift} onChange={patchGift} showTexture={gift.type !== "bouquet"} />
              {gift.type === "bouquet" && <BouquetSettings gift={gift} onChange={(p) => update((g) => ({ ...g, bouquet: { ...g.bouquet!, ...p } }))} />}
              {isCanvas && <p className="text-xs text-ink-soft">Select something on the page to edit it.</p>}
            </div>
          )}
        </aside>
      </div>

      {/* preview */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-auto"
            style={{ background: "var(--gift-bg)" }}
          >
            <div className="flex items-center justify-between p-4">
              <span className="chip">Preview: what {gift.to || "they"} will see</span>
              <button className="btn btn-soft !py-2" onClick={() => setPreview(false)}>✕ Close</button>
            </div>
            <div className="flex min-h-[80vh] items-center justify-center pb-16">
              <GiftView gift={gift} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* share */}
      <AnimatePresence>
        {share && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm" onClick={() => setShare(null)}>
            <motion.div
              initial={{ y: 30, rotate: -2, scale: 0.96 }}
              animate={{ y: 0, rotate: 0, scale: 1 }}
              className="card-paper w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Share your gift"
            >
              <div className="text-4xl">💌</div>
              <h2 className="mt-2 font-display text-2xl font-bold">Your gift is ready to send</h2>
              <p className="mt-1 text-ink-soft">
                Anyone with this link can open it. The whole gift lives inside the link, so no account is needed.
              </p>
              <div className="mt-4 flex gap-2">
                <input readOnly className="field font-mono text-xs" value={share} onFocus={(e) => e.target.select()} aria-label="Share link" />
                <button
                  className="btn btn-primary shrink-0"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(share);
                      toast("Link copied 💕");
                    } catch {
                      toast("Select the link and copy it manually");
                    }
                  }}
                >
                  Copy
                </button>
              </div>
              {share.length > 60000 && <p className="mt-2 text-xs text-ink-soft">Psst: photos make this link long. It works in modern browsers, but some chat apps may trim it.</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                <a className="btn btn-soft" href={share} target="_blank" rel="noreferrer">Open as recipient ↗</a>
                <button className="btn btn-ghost" onClick={() => setShare(null)}>Keep editing</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
