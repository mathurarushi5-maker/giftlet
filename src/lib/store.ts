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

export function encodeGift(gift: Gift): string {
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
  return `${window.location.origin}/g#${encodeGift(gift)}`;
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
  }
}
