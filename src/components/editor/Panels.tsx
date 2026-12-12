"use client";

import { useState, type ReactNode, type RefObject } from "react";
import { FlowerHead } from "@/components/Bouquet";
import { WaxSeal } from "@/components/views/GiftView";
import {
  ENVELOPES, FLOWERS, flowerById, FONTS, fontCss, INKS, PALETTES, RIBBONS, SEAL_ICONS, SEALS, STICKER_GROUPS, TAPES, TEXTURES, WRAPS,
} from "@/lib/design";
import type { Gift, GiftElement, Stem } from "@/lib/types";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="label">{title}</h3>
      {children}
    </section>
  );
}

export function Swatches({ colors, value, onChange, round = true }: { colors: string[]; value?: string; onChange: (c: string) => void; round?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          aria-label={c ? `Color ${c}` : "Palette color"}
          title={c ? undefined : "Palette color"}
          onClick={() => onChange(c)}
          className={`grid h-7 w-7 place-items-center text-[10px] font-bold text-ink-soft ${round ? "rounded-full" : "rounded-md"} ring-offset-2 transition hover:scale-110 ${value === c ? "ring-2 ring-ink" : "ring-1 ring-ink/15"}`}
          style={{ background: c || "conic-gradient(#f4b6c2, #c9b8f0, #b8e0d2, #f8d6a8, #f4b6c2)" }}
        >
          {c ? null : "A"}
        </button>
      ))}
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-xs font-bold text-ink-soft">
        <span>{label}</span>
        <span>{Math.round(value * 10) / 10}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#e8849e]" />
    </label>
  );
}

/* ---------- Left toolbox for canvas gifts ---------- */
export function Toolbox({
  onAddText,
  onAddSticker,
  onAddPhoto,
  onAddTape,
}: {
  onAddText: (font: string) => void;
  onAddSticker: (s: string) => void;
  onAddPhoto: () => void;
  onAddTape: (c: string) => void;
}) {
  const [group, setGroup] = useState(0);
  return (
    <div className="space-y-6">
      <Section title="Text">
        <div className="grid grid-cols-2 gap-2">
          {FONTS.slice(0, 6).map((f) => (
            <button key={f.id} onClick={() => onAddText(f.id)} className="card-paper rounded-xl px-2 py-2 text-lg transition hover:-rotate-2" style={{ fontFamily: f.css }}>
              Hello!
            </button>
          ))}
        </div>
      </Section>
      <Section title="Photos">
        <button onClick={onAddPhoto} className="btn btn-soft w-full">📷 Upload a photo</button>
      </Section>
      <Section title="Stickers">
        <div className="flex flex-wrap gap-1">
          {STICKER_GROUPS.map((g, i) => (
            <button key={g.name} onClick={() => setGroup(i)} className="chip !px-2.5 !py-1 !text-xs" data-on={i === group}>
              {g.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1">
          {STICKER_GROUPS[group].items.map((s) => (
            <button key={s} onClick={() => onAddSticker(s)} className="rounded-xl p-1 text-3xl transition hover:scale-125 hover:bg-white" aria-label={`Add ${s} sticker`}>
              {s}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Washi tape">
        <div className="grid grid-cols-3 gap-2">
          {TAPES.map((t) => (
            <button key={t} onClick={() => onAddTape(t)} aria-label="Add washi tape" className="washi h-6 transition hover:scale-105" style={{ ["--tint" as string]: t }} />
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------- Element inspector ---------- */
export function Inspector({
  el,
  onChange,
  onDelete,
  onDuplicate,
  onLayer,
  onPhoto,
  textRef,
}: {
  el: GiftElement;
  onChange: (p: Partial<GiftElement>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (d: 1 | -1) => void;
  onPhoto: () => void;
  textRef: RefObject<HTMLTextAreaElement | null>;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold capitalize">{el.kind === "tape" ? "Washi tape" : el.kind}</h2>
        <div className="flex gap-1">
          <button className="btn btn-ghost !p-2 text-sm" title="Bring forward" onClick={() => onLayer(1)}>⬆︎</button>
          <button className="btn btn-ghost !p-2 text-sm" title="Send backward" onClick={() => onLayer(-1)}>⬇︎</button>
          <button className="btn btn-ghost !p-2 text-sm" title="Duplicate" onClick={onDuplicate}>⧉</button>
          <button className="btn btn-ghost !p-2 text-sm text-red-500" title="Delete (Del)" onClick={onDelete}>🗑</button>
        </div>
      </div>

      {el.kind === "text" && (
        <>
          <Section title="Words">
            <textarea ref={textRef} className="field min-h-28 text-lg" style={{ fontFamily: fontCss(el.font) }} value={el.text} onChange={(e) => onChange({ text: e.target.value })} />
          </Section>
          <Section title="Handwriting">
            <div className="grid grid-cols-2 gap-1.5">
              {FONTS.map((f) => (
                <button key={f.id} onClick={() => onChange({ font: f.id })} className="chip !rounded-lg !text-base text-left" data-on={el.font === f.id} style={{ fontFamily: f.css }}>
                  {f.name.split(" (")[0]}
                </button>
              ))}
            </div>
          </Section>
          <Section title="Ink">
            <Swatches colors={["", ...INKS]} value={el.color ?? ""} onChange={(c) => onChange({ color: c })} />
            <p className="text-xs text-ink-soft">First swatch (A) follows the palette ink.</p>
          </Section>
          <Section title="Align">
            <div className="flex gap-1">
              {(["left", "center", "right"] as const).map((a) => (
                <button key={a} className="chip capitalize" data-on={(el.align ?? "center") === a} onClick={() => onChange({ align: a })}>{a}</button>
              ))}
            </div>
          </Section>
          <Slider label="Text size" value={el.size ?? 6} min={2} max={20} step={0.2} onChange={(v) => onChange({ size: v })} />
        </>
      )}

      {el.kind === "photo" && (
        <>
          <button className="btn btn-primary w-full" onClick={onPhoto}>{el.src ? "Replace photo" : "📷 Add a photo"}</button>
          {el.scene && !el.src && <p className="text-xs text-ink-soft">This is an AI placeholder — swap in a real photo.</p>}
          <Section title="Frame">
            <div className="flex gap-1">
              {(["polaroid", "plain", "wide", "round"] as const).map((f) => (
                <button key={f} className="chip capitalize" data-on={(el.frame ?? "polaroid") === f} onClick={() => onChange({ frame: f })}>{f}</button>
              ))}
            </div>
          </Section>
        </>
      )}

      {el.kind === "sticker" && (
        <Section title="Swap sticker">
          <div className="grid grid-cols-8 gap-0.5">
            {STICKER_GROUPS.flatMap((g) => g.items).map((s) => (
              <button key={s} className="rounded p-0.5 text-xl hover:bg-white" onClick={() => onChange({ sticker: s })}>{s}</button>
            ))}
          </div>
        </Section>
      )}

      {el.kind === "tape" && (
        <Section title="Tape color">
          <Swatches colors={TAPES} value={el.tint} onChange={(c) => onChange({ tint: c })} round={false} />
        </Section>
      )}

      <Slider label="Size" value={el.w} min={4} max={120} onChange={(v) => onChange({ w: v })} />
      <Slider label="Rotation" value={el.rot} min={-180} max={180} onChange={(v) => onChange({ rot: v })} />
      <p className="text-xs text-ink-soft">Tip: drag to move, use the handles to rotate & resize. Delete key removes.</p>
    </div>
  );
}

/* ---------- Gift-wide settings ---------- */
export function GiftSettings({ gift, onChange, showTexture = true }: { gift: Gift; onChange: (p: Partial<Gift>) => void; showTexture?: boolean }) {
  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg font-bold">Gift details</h2>
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className="label">To</span>
          <input className="field" placeholder="Their name" value={gift.to} onChange={(e) => onChange({ to: e.target.value })} />
        </label>
        <label>
          <span className="label">From</span>
          <input className="field" placeholder="Your name" value={gift.from} onChange={(e) => onChange({ from: e.target.value })} />
        </label>
      </div>
      <Section title="Palette">
        <div className="grid grid-cols-2 gap-2">
          {PALETTES.map((p) => (
            <button
              key={p.id}
              onClick={() => onChange({ palette: p.id })}
              className={`flex items-center gap-2 rounded-xl bg-white px-2 py-1.5 text-left text-xs font-bold transition ${gift.palette === p.id ? "ring-2 ring-ink" : "ring-1 ring-ink/10 hover:ring-ink/30"}`}
            >
              <span className="flex">
                {[p.paper, p.accent, p.accent2, p.ink].map((c, i) => (
                  <span key={i} className="-ml-1 h-4 w-4 rounded-full ring-1 ring-black/10 first:ml-0" style={{ background: c }} />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </Section>
      {showTexture && (
        <Section title="Paper">
          <div className="grid grid-cols-3 gap-2">
            {TEXTURES.map((t) => (
              <button
                key={t.id}
                onClick={() => onChange({ texture: t.id })}
                className={`overflow-hidden rounded-lg text-[11px] font-bold transition ${gift.texture === t.id ? "ring-2 ring-ink" : "ring-1 ring-ink/10"}`}
              >
                <div className={`paper tex-${t.id} h-10`} />
                <div className="bg-white py-1">{t.name}</div>
              </button>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

/* ---------- Letter ---------- */
export function LetterSettings({ gift, onChange }: { gift: Gift; onChange: (p: Partial<NonNullable<Gift["letter"]>>) => void }) {
  const l = gift.letter!;
  return (
    <div className="space-y-5">
      <Section title="Handwriting">
        <div className="grid grid-cols-2 gap-1.5">
          {FONTS.map((f) => (
            <button key={f.id} onClick={() => onChange({ font: f.id })} className="chip !rounded-lg !text-base text-left" data-on={l.font === f.id} style={{ fontFamily: f.css }}>
              {f.name.split(" (")[0]}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Envelope">
        <Swatches colors={ENVELOPES} value={l.envelope} onChange={(c) => onChange({ envelope: c })} round={false} />
      </Section>
      <Section title="Wax seal">
        <div className="flex items-center gap-4">
          <WaxSeal color={l.seal} icon={l.sealIcon} size={52} />
          <div className="space-y-2">
            <Swatches colors={SEALS} value={l.seal} onChange={(c) => onChange({ seal: c })} />
            <div className="flex gap-1">
              {SEAL_ICONS.map((i) => (
                <button key={i} className="chip !px-2.5" data-on={l.sealIcon === i} onClick={() => onChange({ sealIcon: i })}>{i}</button>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}

/* ---------- Bouquet ---------- */
export function FlowerShelf({ onAdd }: { onAdd: (flower: string) => void }) {
  return (
    <Section title="Flower shelf — tap to add">
      <div className="grid grid-cols-3 gap-2">
        {FLOWERS.map((f) => (
          <button key={f.id} onClick={() => onAdd(f.id)} className="card-paper flex flex-col items-center rounded-xl p-1.5 transition hover:-translate-y-0.5 hover:rotate-2">
            <svg viewBox="-50 -55 100 100" className="h-14 w-14">
              <FlowerHead flower={f.id} />
            </svg>
            <span className="text-[11px] font-bold">{f.name}</span>
          </button>
        ))}
      </div>
    </Section>
  );
}

export function StemInspector({ stem, onChange, onDelete, onDuplicate }: { stem: Stem; onChange: (p: Partial<Stem>) => void; onDelete: () => void; onDuplicate: () => void }) {
  const meta = flowerById(stem.flower);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">{meta.name}</h2>
        <div className="flex gap-1">
          <button className="btn btn-ghost !p-2 text-sm" title="Duplicate" onClick={onDuplicate}>⧉</button>
          <button className="btn btn-ghost !p-2 text-sm text-red-500" title="Remove" onClick={onDelete}>🗑</button>
        </div>
      </div>
      {meta.colors.length > 1 && (
        <Section title="Petal color">
          <Swatches colors={meta.colors} value={stem.color ?? meta.colors[0]} onChange={(c) => onChange({ color: c })} />
        </Section>
      )}
      <Slider label="Size" value={stem.scale} min={0.5} max={1.8} step={0.05} onChange={(v) => onChange({ scale: v })} />
      <Slider label="Tilt" value={stem.rot} min={-60} max={60} onChange={(v) => onChange({ rot: v })} />
      <p className="text-xs text-ink-soft">Drag flowers to arrange them.</p>
    </div>
  );
}

export function BouquetSettings({ gift, onChange }: { gift: Gift; onChange: (p: Partial<NonNullable<Gift["bouquet"]>>) => void }) {
  const b = gift.bouquet!;
  return (
    <div className="space-y-5">
      <Section title="Wrap">
        <div className="grid grid-cols-2 gap-2">
          {WRAPS.map((w) => (
            <button key={w.id} onClick={() => onChange({ wrap: w.id })} className={`flex items-center gap-2 rounded-xl bg-white px-2 py-1.5 text-xs font-bold ${b.wrap === w.id ? "ring-2 ring-ink" : "ring-1 ring-ink/10"}`}>
              <span className="h-5 w-5 rounded" style={{ background: `linear-gradient(135deg, ${w.back}, ${w.front})` }} />
              {w.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Ribbon">
        <Swatches colors={RIBBONS} value={b.ribbon} onChange={(c) => onChange({ ribbon: c })} />
      </Section>
      <Section title="Gift tag">
        <input className="field" style={{ fontFamily: fontCss("caveat"), fontSize: 20 }} maxLength={40} value={b.tag} onChange={(e) => onChange({ tag: e.target.value })} placeholder="A little note" />
      </Section>
    </div>
  );
}
