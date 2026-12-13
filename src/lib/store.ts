import LZString from "lz-string";
import type { Gift, GiftElement, GiftType, Page } from "./types";

const KEY = "giftlet:gifts:v1";

export const uid = () => Math.random().toString(36).slice(2, 10);

function readAll(): Record<string, Gift> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function listGifts(): Gift[] {
  return Object.values(readAll()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getGift(id: string): Gift | null {
  return readAll()[id] ?? null;
}

/** Returns false when localStorage is full (usually because of large photos). */
export function saveGift(gift: Gift): boolean {
  const all = readAll();
  all[gift.id] = { ...gift, updatedAt: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

export function deleteGift(id: string) {
  const all = readAll();
  delete all[id];
  localStorage.setItem(KEY, JSON.stringify(all));
}

function encodeGift(gift: Gift): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(gift));
}

export function decodeGift(code: string): Gift | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(code);
    if (!json) return null;
    const g = JSON.parse(json) as Gift;
    return g && g.type && Array.isArray(g.pages) ? g : null;
  } catch {
    return null;
  }
}

export function shareUrl(gift: Gift): string {
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/g/#${encodeGift(gift)}`;
}

/** Downscale an uploaded image so gifts stay small enough for localStorage and share links. */
export function fileToDataUrl(file: File, max = 560, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// ---------- element + page factories ----------

export const textEl = (p: Partial<GiftElement> = {}): GiftElement => ({
  id: uid(), kind: "text", x: 50, y: 50, w: 70, rot: 0, text: "Write something sweet", font: "caveat", color: "", size: 7, align: "center", ...p,
});

export const stickerEl = (sticker: string, p: Partial<GiftElement> = {}): GiftElement => ({
  id: uid(), kind: "sticker", x: 50, y: 50, w: 16, rot: 0, sticker, ...p,
});

export const photoEl = (p: Partial<GiftElement> = {}): GiftElement => ({
  id: uid(), kind: "photo", x: 50, y: 45, w: 50, rot: 0, frame: "polaroid", caption: "", ...p,
});

export const tapeEl = (tint: string, p: Partial<GiftElement> = {}): GiftElement => ({
  id: uid(), kind: "tape", x: 50, y: 12, w: 26, rot: -6, tint, ...p,
});

export const page = (elements: GiftElement[] = []): Page => ({ id: uid(), elements });

export function blankGift(type: GiftType): Gift {
  const base: Gift = {
    id: uid(), type, title: "", to: "", from: "", palette: "blush", texture: "cotton", pages: [],
    createdAt: Date.now(), updatedAt: Date.now(),
  };
  switch (type) {
    case "card":
      return {
        ...base,
        title: "A little card",
        pages: [
          page([
            tapeEl("#f7c6d0", { x: 50, y: 6, w: 30, rot: -3 }),
            textEl({ text: "For you", y: 42, size: 14, font: "caveat" }),
            stickerEl("🌷", { x: 50, y: 70, w: 22 }),
          ]),
          page([
            textEl({ text: "Dear ___,\n\nWrite your message here…", y: 40, w: 80, size: 6.5, align: "left" }),
            textEl({ text: "With love,\nme", x: 70, y: 82, w: 40, size: 6, align: "right" }),
          ]),
        ],
      };
    case "album":
      return {
        ...base,
        title: "Our little album",
        palette: "cocoa",
        texture: "kraft",
        pages: [0, 1, 2].map((i) =>
          page([
            photoEl({ y: 44, w: 62, rot: i % 2 ? 3 : -3 }),
            textEl({ text: "Add a caption", y: 88, size: 5.5, w: 80 }),
          ]),
        ),
      };
    case "collage":
      return {
        ...base,
        title: "A collage for you",
        palette: "lavender",
        texture: "dotted",
        pages: [
          page([
            textEl({ text: "Drag things around!", x: 50, y: 14, size: 6 }),
            photoEl({ x: 28, y: 52, w: 30, rot: -6 }),
            photoEl({ x: 70, y: 56, w: 30, rot: 5 }),
            tapeEl("#fbe3a1", { x: 28, y: 22, w: 16, rot: -12 }),
            stickerEl("✨", { x: 50, y: 82, w: 9 }),
          ]),
        ],
      };
    case "letter":
      return {
        ...base,
        title: "A letter",
        palette: "peach",
        texture: "linen",
        pages: [],
        letter: {
          body: "Dear ___,\n\nI've been meaning to write to you…",
          signoff: "Always yours,\nme",
          font: "homemade",
          envelope: "#f6d9c7",
          seal: "#b0323f",
          sealIcon: "♥",
        },
      };
    case "bouquet":
      return {
        ...base,
        title: "A bouquet",
        palette: "mint",
        pages: [],
        bouquet: {
          stems: [
            { id: uid(), flower: "eucalyptus", x: 140, y: 150, rot: -20, scale: 1 },
            { id: uid(), flower: "rose", color: "#f4a6b8", x: 200, y: 140, rot: 0, scale: 1.1 },
            { id: uid(), flower: "daisy", x: 255, y: 165, rot: 15, scale: 0.9 },
          ],
          wrap: "kraft",
          ribbon: "#e85d75",
          tag: "For you ♡",
        },
      };
    case "postcard":
      return {
        ...base,
        title: "Wish you were here",
        palette: "sky",
        pages: [
          page([
            photoEl({ x: 50, y: 50, w: 100, frame: "wide", rot: 0 }),
            textEl({ text: "Greetings from\nsomewhere lovely", x: 30, y: 80, w: 50, size: 5, color: "#ffffff", font: "dancing" }),
          ]),
          page([
            textEl({ text: "Hi ___!\n\nWrite a little note here…", x: 27, y: 45, w: 44, size: 3.6, align: "left" }),
            textEl({ text: "To: ___", x: 76, y: 58, w: 38, size: 3.8, align: "left" }),
          ]),
        ],
        postcard: { stamp: "🌷", place: "Somewhere lovely" },
      };
    case "recipe":
      return {
        ...base,
        title: "A recipe for you",
        palette: "peach",
        pages: [],
        recipe: {
          dish: "Grandma's cinnamon cookies",
          emoji: "🍪",
          serves: "a whole family",
          time: "30 min",
          ingredients: ["2 cups flour", "1 cup butter, softened", "¾ cup brown sugar", "2 tsp cinnamon", "a pinch of love"],
          steps: ["Cream the butter and sugar.", "Fold in the flour and cinnamon.", "Roll into balls and bake at 180°C for 12 minutes."],
          note: "Best eaten warm, together.",
          font: "patrick",
        },
      };
    case "bookmark":
      return {
        ...base,
        title: "A bookmark",
        palette: "lavender",
        texture: "watercolor",
        pages: [
          page([
            stickerEl("🌙", { x: 50, y: 12, w: 40 }),
            textEl({ text: "Write a favorite quote here", x: 50, y: 48, w: 84, size: 11 }),
            textEl({ text: "for ___", x: 50, y: 86, w: 80, size: 10, font: "dancing" }),
          ]),
        ],
        bookmark: { tassel: "#bfaaf2" },
      };
    case "papercraft":
      return {
        ...base,
        title: "A little paper crane",
        palette: "blush",
        pages: [
          page([
            textEl({ text: "Unfold me ♡\n\nWrite your hidden message here…", y: 46, w: 78, size: 6.5 }),
            stickerEl("🌸", { x: 80, y: 82, w: 12, rot: 10 }),
          ]),
        ],
        papercraft: { shape: "crane", paper: "#f4a6b8" },
      };
    case "puzzle":
      return {
        ...base,
        title: "Solve me!",
        palette: "mint",
        pages: [
          page([
            photoEl({ x: 50, y: 42, w: 74, frame: "plain", rot: 0 }),
            textEl({ text: "Your secret message", x: 50, y: 88, w: 84, size: 7 }),
            stickerEl("✨", { x: 12, y: 10, w: 10 }),
          ]),
        ],
        puzzle: { grid: 3 },
      };
    case "capsule":
      return {
        ...base,
        title: "Open in a year",
        palette: "night",
        texture: "cotton",
        pages: [
          page([
            textEl({ text: "Dear future you,", x: 50, y: 12, w: 80, size: 7, font: "dancing" }),
            textEl({ text: "Write what you hope for them, what you want them to remember…", x: 50, y: 48, w: 82, size: 5.4, align: "left" }),
            stickerEl("⭐", { x: 84, y: 86, w: 12 }),
          ]),
        ],
        capsule: { unlockAt: Date.now() + 365 * 86400000, teaser: "Something from the past is waiting for you." },
      };
    case "coupons":
      return {
        ...base,
        title: "A book of coupons",
        palette: "peach",
        pages: [],
        coupons: {
          color: "#ffb98a",
          items: [
            { id: uid(), emoji: "🥞", title: "Breakfast in bed", detail: "Pancakes, coffee, the works." },
            { id: uid(), emoji: "🎬", title: "Movie night, your pick", detail: "No complaining. Snacks included." },
            { id: uid(), emoji: "🫂", title: "One giant hug", detail: "Redeemable any time, no expiry." },
          ],
        },
      };
    case "jar":
      return {
        ...base,
        title: "A jar of notes",
        palette: "blush",
        pages: [],
        jar: {
          label: "Open when you need a smile",
          lid: "#d7b48a",
          notes: ["You make every room warmer.", "Remember that terrible karaoke night? Iconic.", "I'm proud of you. Always."].map((text) => ({ id: uid(), text })),
        },
      };
    case "mixtape":
      return {
        ...base,
        title: "A mixtape for you",
        palette: "lavender",
        pages: [],
        mixtape: {
          label: "songs for you",
          shell: "#bfaaf2",
          note: "Press play when you miss me.",
          tracks: [
            { id: uid(), title: "Here Comes the Sun", artist: "The Beatles" },
            { id: uid(), title: "Dreams", artist: "Fleetwood Mac" },
            { id: uid(), title: "Lovely Day", artist: "Bill Withers" },
          ],
        },
      };
    case "bracelet":
      return {
        ...base,
        title: "A friendship bracelet",
        palette: "peach",
        pages: [],
        bracelet: { threads: ["#f4a6b8", "#f6c453", "#94d3b4", "#9fc8f2"], pattern: "chevron", beads: "BFF", charm: "💖", note: "Matching ones, forever." },
      };
    case "wall":
      return {
        ...base,
        title: "From all of us",
        palette: "cocoa",
        pages: [],
        wall: {
          heading: "We love you!",
          board: "cork",
          notes: [{ id: uid(), author: "me", text: "Pin your first note here, then share the link so friends can add theirs.", color: "#fff3a8", emoji: "📌", rot: -3 }],
        },
      };
    case "carepackage":
      return {
        ...base,
        title: "A care package",
        palette: "mint",
        pages: [],
        carepackage: {
          box: "#d7b48a",
          label: "Handle with care",
          items: [
            { id: uid(), emoji: "🍵", title: "A cup of tea", message: "Put the kettle on and take five minutes for yourself." },
            { id: uid(), emoji: "🧦", title: "Fuzzy socks", message: "For maximum couch comfort." },
            { id: uid(), emoji: "💌", title: "A pep talk", message: "You've got this. You always do." },
          ],
        },
      };
  }
}

/** URL that opens a memory wall straight into "add your note" mode. */
export function contributeUrl(gift: Gift): string {
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/g/?add=1#${encodeGift(gift)}`;
}
