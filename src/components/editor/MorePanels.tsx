"use client";

import { useState, type ReactNode } from "react";
import { toast } from "@/components/Toaster";
import {
  BOX_COLORS, BRACELET_PATTERNS, CHARMS, COUPON_COLORS, CRAFT_PAPERS, CRAFT_SHAPES, FONTS, fontCss, LID_COLORS, NOTE_COLORS, RIBBONS, SHELL_COLORS, STAMPS, THREADS,
} from "@/lib/design";
import { decodeGift, uid } from "@/lib/store";
import type { Gift, Track } from "@/lib/types";
import { Section, Swatches } from "./Panels";

type Patch<K extends keyof Gift> = (p: Partial<NonNullable<Gift[K]>>) => void;
const hand = { fontFamily: fontCss("caveat"), fontSize: 19 };

/* ---------- generic list editor ---------- */
function ListEditor<T extends { id?: string }>({
  items,
  onChange,
  render,
  make,
  addLabel,
  max = 20,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, set: (p: Partial<T>) => void, i: number) => ReactNode;
  make: () => T;
  addLabel: string;
  max?: number;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const c = [...items];
    [c[i], c[j]] = [c[j], c[i]];
    onChange(c);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={it.id ?? i} className="group relative rounded-xl bg-white/80 p-2 ring-1 ring-ink/10">
          {render(it, (p) => onChange(items.map((x, k) => (k === i ? { ...x, ...p } : x))), i)}
          <div className="mt-1 flex justify-end gap-0.5 text-xs">
            <button className="rounded px-1.5 py-0.5 hover:bg-ink/5 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
            <button className="rounded px-1.5 py-0.5 hover:bg-ink/5 disabled:opacity-30" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
            <button className="rounded px-1.5 py-0.5 text-red-500 hover:bg-red-50" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label="Remove">Remove</button>
          </div>
        </div>
      ))}
      {items.length < max && (
        <button className="btn btn-soft w-full !py-2 text-sm" onClick={() => onChange([...items, make()])}>{addLabel}</button>
      )}
    </div>
  );
}

const Row = ({ children }: { children: ReactNode }) => <div className="flex gap-1.5">{children}</div>;
const Emoji = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <input className="field !w-12 shrink-0 !px-1 text-center text-lg" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Emoji" maxLength={4} />
);

/* ---------- right-panel settings for canvas-based new types ---------- */
export function PostcardSettings({ gift, onChange }: { gift: Gift; onChange: Patch<"postcard"> }) {
  const p = gift.postcard!;
  return (
    <div className="space-y-5">
      <Section title="Stamp">
        <div className="flex flex-wrap gap-1">
          {STAMPS.map((s) => (
            <button key={s} className="chip !px-2" data-on={p.stamp === s} onClick={() => onChange({ stamp: s })}>{s}</button>
          ))}
        </div>
      </Section>
      <Section title="Postmarked from">
        <input className="field" value={p.place} maxLength={24} onChange={(e) => onChange({ place: e.target.value })} placeholder="Lisbon" />
      </Section>
    </div>
  );
}

export function BookmarkSettings({ gift, onChange }: { gift: Gift; onChange: Patch<"bookmark"> }) {
  return (
    <Section title="Tassel">
      <Swatches colors={RIBBONS} value={gift.bookmark!.tassel} onChange={(c) => onChange({ tassel: c })} />
    </Section>
  );
}

export function PaperCraftSettings({ gift, onChange }: { gift: Gift; onChange: Patch<"papercraft"> }) {
  const c = gift.papercraft!;
  return (
    <div className="space-y-5">
      <Section title="Fold it into">
        <div className="grid grid-cols-2 gap-1.5">
          {CRAFT_SHAPES.map((s) => (
            <button key={s.id} className="chip justify-center" data-on={c.shape === s.id} onClick={() => onChange({ shape: s.id })}>{s.emoji} {s.name}</button>
          ))}
        </div>
      </Section>
      <Section title="Paper color">
        <Swatches colors={CRAFT_PAPERS} value={c.paper} onChange={(v) => onChange({ paper: v })} />
      </Section>
      <p className="text-xs text-ink-soft">The page you design is what they see once it unfolds.</p>
    </div>
  );
}

export function PuzzleSettings({ gift, onChange }: { gift: Gift; onChange: Patch<"puzzle"> }) {
  return (
    <Section title="Difficulty">
      <div className="flex gap-1.5">
        {([3, 4] as const).map((n) => (
          <button key={n} className="chip" data-on={gift.puzzle!.grid === n} onClick={() => onChange({ grid: n })}>
            {n}×{n} · {n === 3 ? "easy" : "tricky"}
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-soft">Design the picture here. It gets cut into {gift.puzzle!.grid ** 2} pieces and shuffled when they open it.</p>
    </Section>
  );
}

const toLocalInput = (ms: number) => {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function CapsuleSettings({ gift, onChange }: { gift: Gift; onChange: Patch<"capsule"> }) {
  const c = gift.capsule!;
  const quick = [
    { l: "1 minute (test)", ms: 60_000 },
    { l: "1 week", ms: 7 * 864e5 },
    { l: "1 month", ms: 30 * 864e5 },
    { l: "1 year", ms: 365 * 864e5 },
    { l: "5 years", ms: 5 * 365 * 864e5 },
  ];
  return (
    <div className="space-y-5">
      <Section title="Unlocks on">
        <input
          type="datetime-local"
          className="field"
          value={toLocalInput(c.unlockAt)}
          onChange={(e) => {
            const t = new Date(e.target.value).getTime();
            if (!Number.isNaN(t)) onChange({ unlockAt: t });
          }}
        />
        <div className="flex flex-wrap gap-1">
          {quick.map((q) => (
            <button key={q.l} className="chip !px-2 !py-1 text-xs" onClick={() => onChange({ unlockAt: Date.now() + q.ms })}>{q.l}</button>
          ))}
        </div>
      </Section>
      <Section title="Teaser (shown while locked)">
        <textarea className="field min-h-16" style={hand} value={c.teaser} maxLength={120} onChange={(e) => onChange({ teaser: e.target.value })} />
      </Section>
    </div>
  );
}

/* ---------- left-panel editors for list-based types ---------- */
export function RecipeEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"recipe"> }) {
  const r = gift.recipe!;
  const lines = (v: string) => v.split("\n");
  return (
    <div className="space-y-4">
      <Section title="Dish">
        <Row>
          <Emoji value={r.emoji} onChange={(v) => onChange({ emoji: v })} />
          <input className="field" value={r.dish} maxLength={40} onChange={(e) => onChange({ dish: e.target.value })} />
        </Row>
        <Row>
          <input className="field" value={r.serves} maxLength={20} onChange={(e) => onChange({ serves: e.target.value })} placeholder="Serves" aria-label="Serves" />
          <input className="field" value={r.time} maxLength={20} onChange={(e) => onChange({ time: e.target.value })} placeholder="Time" aria-label="Time" />
        </Row>
      </Section>
      <Section title="Ingredients (one per line)">
        <textarea className="field min-h-28 text-sm" value={r.ingredients.join("\n")} onChange={(e) => onChange({ ingredients: lines(e.target.value) })} />
      </Section>
      <Section title="Steps (one per line)">
        <textarea className="field min-h-28 text-sm" value={r.steps.join("\n")} onChange={(e) => onChange({ steps: lines(e.target.value) })} />
      </Section>
      <Section title="A note at the bottom">
        <input className="field" style={hand} value={r.note} maxLength={60} onChange={(e) => onChange({ note: e.target.value })} />
      </Section>
      <Section title="Handwriting">
        <div className="grid grid-cols-2 gap-1.5">
          {FONTS.slice(0, 6).map((f) => (
            <button key={f.id} className="chip justify-center" data-on={r.font === f.id} style={{ fontFamily: f.css, fontSize: 16 }} onClick={() => onChange({ font: f.id })}>{f.name.split(" ")[0]}</button>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function CouponsEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"coupons"> }) {
  const d = gift.coupons!;
  return (
    <div className="space-y-4">
      <Section title="Coupon color">
        <Swatches colors={COUPON_COLORS} value={d.color} onChange={(c) => onChange({ color: c })} />
      </Section>
      <Section title={`Coupons (${d.items.length})`}>
        <ListEditor
          items={d.items}
          onChange={(items) => onChange({ items })}
          max={12}
          addLabel="＋ Add a coupon"
          make={() => ({ id: uid(), emoji: "🎁", title: "One surprise", detail: "Redeem anytime" })}
          render={(c, set) => (
            <div className="space-y-1.5">
              <Row>
                <Emoji value={c.emoji} onChange={(v) => set({ emoji: v })} />
                <input className="field" style={hand} value={c.title} maxLength={32} onChange={(e) => set({ title: e.target.value })} aria-label="Coupon title" />
              </Row>
              <input className="field text-xs" value={c.detail} maxLength={50} onChange={(e) => set({ detail: e.target.value })} aria-label="Fine print" placeholder="Fine print" />
            </div>
          )}
        />
      </Section>
    </div>
  );
}

export function JarEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"jar"> }) {
  const j = gift.jar!;
  return (
    <div className="space-y-4">
      <Section title="Jar label">
        <input className="field" style={hand} value={j.label} maxLength={28} onChange={(e) => onChange({ label: e.target.value })} />
      </Section>
      <Section title="Lid">
        <Swatches colors={LID_COLORS} value={j.lid} onChange={(c) => onChange({ lid: c })} />
      </Section>
      <Section title={`Notes (${j.notes.length})`}>
        <ListEditor
          items={j.notes}
          onChange={(notes) => onChange({ notes })}
          max={24}
          addLabel="＋ Fold another note"
          make={() => ({ id: uid(), text: "" })}
          render={(n, set) => <textarea className="field min-h-14" style={{ ...hand, fontSize: 18 }} value={n.text} maxLength={200} placeholder="A reason, a memory, an open-when…" onChange={(e) => set({ text: e.target.value })} aria-label="Note text" />}
        />
      </Section>
    </div>
  );
}

export function MixtapeEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"mixtape"> }) {
  const m = gift.mixtape!;
  return (
    <div className="space-y-4">
      <Section title="Tape label">
        <input className="field" style={{ fontFamily: fontCss("shadows"), fontSize: 19 }} value={m.label} maxLength={30} onChange={(e) => onChange({ label: e.target.value })} />
      </Section>
      <Section title="Cassette shell">
        <Swatches colors={SHELL_COLORS} value={m.shell} onChange={(c) => onChange({ shell: c })} />
      </Section>
      <Section title={`Tracks (${m.tracks.length})`}>
        <ListEditor<Track>
          items={m.tracks}
          onChange={(tracks) => onChange({ tracks })}
          max={16}
          addLabel="＋ Add a track"
          make={() => ({ id: uid(), title: "", artist: "" })}
          render={(t, set) => (
            <div className="space-y-1.5">
              <input
                className="field text-sm"
                value={t.title}
                placeholder="Song"
                aria-label="Song title"
                onChange={(e) => set({ title: e.target.value, url: `https://open.spotify.com/search/${encodeURIComponent(`${e.target.value} ${t.artist}`)}` })}
              />
              <input
                className="field text-sm"
                value={t.artist}
                placeholder="Artist"
                aria-label="Artist"
                onChange={(e) => set({ artist: e.target.value, url: `https://open.spotify.com/search/${encodeURIComponent(`${t.title} ${e.target.value}`)}` })}
              />
            </div>
          )}
        />
      </Section>
      <Section title="Liner note">
        <textarea className="field min-h-16" style={hand} value={m.note} maxLength={160} onChange={(e) => onChange({ note: e.target.value })} />
      </Section>
    </div>
  );
}

export function BraceletEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"bracelet"> }) {
  const b = gift.bracelet!;
  const toggle = (c: string) => {
    if (b.threads.includes(c)) {
      if (b.threads.length > 2) onChange({ threads: b.threads.filter((t) => t !== c) });
      else toast("A bracelet needs at least two threads");
    } else if (b.threads.length < 6) onChange({ threads: [...b.threads, c] });
    else toast("Six threads max");
  };
  return (
    <div className="space-y-5">
      <Section title={`Threads (${b.threads.length} of 2–6)`}>
        <div className="flex flex-wrap gap-2">
          {THREADS.map((c) => (
            <button
              key={c}
              aria-label={`Thread ${c}`}
              aria-pressed={b.threads.includes(c)}
              onClick={() => toggle(c)}
              className={`relative h-8 w-8 rounded-full ring-offset-2 transition hover:scale-110 ${b.threads.includes(c) ? "ring-2 ring-ink" : "ring-1 ring-ink/15"}`}
              style={{ background: c }}
            >
              {b.threads.includes(c) && <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-ink text-[9px] font-bold text-white">{b.threads.indexOf(c) + 1}</span>}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Pattern">
        <div className="grid grid-cols-2 gap-1.5">
          {BRACELET_PATTERNS.map((p) => (
            <button key={p.id} className="chip justify-center" data-on={b.pattern === p.id} onClick={() => onChange({ pattern: p.id })}>{p.name}</button>
          ))}
        </div>
      </Section>
      <Section title="Letter beads">
        <input className="field font-extrabold uppercase tracking-widest" value={b.beads} maxLength={12} onChange={(e) => onChange({ beads: e.target.value.toUpperCase() })} placeholder="BFF" />
      </Section>
      <Section title="Charm">
        <div className="flex flex-wrap gap-1">
          {CHARMS.map((c) => (
            <button key={c || "none"} className="chip !px-2" data-on={b.charm === c} onClick={() => onChange({ charm: c })}>{c || "None"}</button>
          ))}
        </div>
      </Section>
      <Section title="Note">
        <textarea className="field min-h-16" style={hand} value={b.note} maxLength={140} onChange={(e) => onChange({ note: e.target.value })} />
      </Section>
    </div>
  );
}

export function WallEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"wall"> }) {
  const w = gift.wall!;
  const [link, setLink] = useState("");
  const importNotes = () => {
    const hash = link.split("#")[1];
    const other = hash ? decodeGift(hash) : null;
    if (!other?.wall) return toast("That doesn't look like a memory wall link");
    const have = new Set(w.notes.map((n) => n.id));
    const fresh = other.wall.notes.filter((n) => !have.has(n.id));
    onChange({ notes: [...w.notes, ...fresh] });
    setLink("");
    toast(fresh.length ? `Pinned ${fresh.length} new note${fresh.length > 1 ? "s" : ""} 📌` : "No new notes in that link");
  };
  return (
    <div className="space-y-4">
      <Section title="Banner">
        <input className="field" style={{ fontFamily: fontCss("dancing"), fontSize: 20 }} value={w.heading} maxLength={40} onChange={(e) => onChange({ heading: e.target.value })} />
      </Section>
      <Section title="Board">
        <div className="flex gap-1.5">
          {(["cork", "felt", "paper"] as const).map((b) => (
            <button key={b} className="chip capitalize" data-on={w.board === b} onClick={() => onChange({ board: b })}>{b}</button>
          ))}
        </div>
      </Section>
      <Section title="Collect notes from friends">
        <p className="text-xs text-ink-soft">Share the &ldquo;collect notes&rdquo; link (💌 Share). When friends send their updated link back, paste it here.</p>
        <Row>
          <input className="field text-xs" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste a friend's link" aria-label="Friend's wall link" />
          <button className="btn btn-soft shrink-0 !px-3 !py-1.5 text-sm" onClick={importNotes} disabled={!link}>Import</button>
        </Row>
      </Section>
      <Section title={`Notes (${w.notes.length})`}>
        <ListEditor
          items={w.notes}
          onChange={(notes) => onChange({ notes })}
          max={40}
          addLabel="＋ Pin a note"
          make={() => ({ id: uid(), author: gift.from || "", text: "", color: NOTE_COLORS[w.notes.length % NOTE_COLORS.length], emoji: "💖", rot: Math.round((Math.random() - 0.5) * 8) })}
          render={(n, set) => (
            <div className="space-y-1.5">
              <textarea className="field min-h-14" style={{ ...hand, fontSize: 18, background: n.color }} value={n.text} maxLength={280} onChange={(e) => set({ text: e.target.value })} aria-label="Note text" placeholder="Write something kind…" />
              <Row>
                <input className="field text-xs" value={n.author} maxLength={30} onChange={(e) => set({ author: e.target.value })} placeholder="From" aria-label="Author" />
                <Emoji value={n.emoji} onChange={(v) => set({ emoji: v })} />
              </Row>
              <div className="flex gap-1">
                {NOTE_COLORS.map((c) => (
                  <button key={c} aria-label={`Note color ${c}`} onClick={() => set({ color: c })} className={`h-5 w-5 rounded ${n.color === c ? "ring-2 ring-ink" : "ring-1 ring-ink/15"}`} style={{ background: c }} />
                ))}
              </div>
            </div>
          )}
        />
      </Section>
    </div>
  );
}

export function CarePackageEditor({ gift, onChange }: { gift: Gift; onChange: Patch<"carepackage"> }) {
  const c = gift.carepackage!;
  return (
    <div className="space-y-4">
      <Section title="Box label">
        <input className="field" style={hand} value={c.label} maxLength={28} onChange={(e) => onChange({ label: e.target.value })} />
      </Section>
      <Section title="Box">
        <Swatches colors={BOX_COLORS} value={c.box} onChange={(v) => onChange({ box: v })} round={false} />
      </Section>
      <Section title={`Inside the box (${c.items.length})`}>
        <ListEditor
          items={c.items}
          onChange={(items) => onChange({ items })}
          max={12}
          addLabel="＋ Tuck something in"
          make={() => ({ id: uid(), emoji: "🍪", title: "Something sweet", message: "" })}
          render={(it, set) => (
            <div className="space-y-1.5">
              <Row>
                <Emoji value={it.emoji} onChange={(v) => set({ emoji: v })} />
                <input className="field text-sm font-bold" value={it.title} maxLength={30} onChange={(e) => set({ title: e.target.value })} aria-label="Item name" />
              </Row>
              <textarea className="field min-h-12" style={{ ...hand, fontSize: 17 }} value={it.message} maxLength={160} placeholder="Why it's in the box" onChange={(e) => set({ message: e.target.value })} aria-label="Item note" />
            </div>
          )}
        />
      </Section>
    </div>
  );
}
