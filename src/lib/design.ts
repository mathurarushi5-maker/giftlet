import type { CSSProperties } from "react";
import type { GiftType } from "./types";

export interface Palette {
  id: string;
  name: string;
  paper: string;
  ink: string;
  accent: string;
  accent2: string;
  bg: string;
}

export const PALETTES: Palette[] = [
  { id: "blush", name: "Blush", paper: "#fff6f3", ink: "#5b3a45", accent: "#f4a6b8", accent2: "#ffd8c9", bg: "linear-gradient(135deg,#ffe4ea,#fff1e6 55%,#f3e8ff)" },
  { id: "lavender", name: "Lavender dream", paper: "#f8f4ff", ink: "#463b6b", accent: "#bfaaf2", accent2: "#f8c8e8", bg: "linear-gradient(135deg,#ece4ff,#ffe6f4 60%,#e3f0ff)" },
  { id: "mint", name: "Mint meadow", paper: "#f3fbf6", ink: "#2f5244", accent: "#94d3b4", accent2: "#fde8a6", bg: "linear-gradient(135deg,#dff5ea,#fffbe5 60%,#e6f3ff)" },
  { id: "peach", name: "Peach sunset", paper: "#fff7ee", ink: "#6b4630", accent: "#ffb98a", accent2: "#ffe29a", bg: "linear-gradient(135deg,#ffe8d6,#fff5cc 55%,#ffe0ec)" },
  { id: "sky", name: "Cloudy sky", paper: "#f3f8ff", ink: "#2e4a66", accent: "#9fc8f2", accent2: "#f9d2e5", bg: "linear-gradient(135deg,#e1efff,#f5ebff 55%,#ffe9f1)" },
  { id: "cocoa", name: "Cocoa & cream", paper: "#fbf3e4", ink: "#4a3426", accent: "#cf9a6b", accent2: "#e9c46a", bg: "linear-gradient(135deg,#f3e2c9,#fbf0de 55%,#f6dfd6)" },
  { id: "night", name: "Starry night", paper: "#2d2f55", ink: "#f6eeff", accent: "#b8a1ff", accent2: "#ffd1e8", bg: "linear-gradient(135deg,#1f2144,#3b2f63 55%,#5a3a6e)" },
];

export const paletteById = (id: string) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];

export const paletteVars = (id: string): CSSProperties => {
  const p = paletteById(id);
  return {
    "--paper": p.paper,
    "--ink": p.ink,
    "--accent": p.accent,
    "--accent2": p.accent2,
    "--gift-bg": p.bg,
  } as CSSProperties;
};

export const TEXTURES = [
  { id: "cotton", name: "Cotton paper" },
  { id: "kraft", name: "Kraft" },
  { id: "linen", name: "Linen" },
  { id: "watercolor", name: "Watercolor" },
  { id: "dotted", name: "Dot grid" },
  { id: "grid", name: "Graph paper" },
];

export const FONTS = [
  { id: "caveat", name: "Caveat", css: "var(--font-caveat)" },
  { id: "patrick", name: "Patrick Hand", css: "var(--font-patrick)" },
  { id: "shadows", name: "Shadows Into Light", css: "var(--font-shadows)" },
  { id: "homemade", name: "Homemade Apple", css: "var(--font-homemade)" },
  { id: "dancing", name: "Dancing Script", css: "var(--font-dancing)" },
  { id: "indie", name: "Indie Flower", css: "var(--font-indie)" },
  { id: "fraunces", name: "Fraunces (serif)", css: "var(--font-fraunces)" },
];

export const fontCss = (id?: string) => (FONTS.find((f) => f.id === id) ?? FONTS[0]).css;

export const INKS = ["#3d2a33", "#5b3a45", "#8a4b62", "#d4577a", "#e07a5f", "#c08a2d", "#4f7c5a", "#3f6c8f", "#6a55b5", "#ffffff"];

export const STICKER_GROUPS: { name: string; items: string[] }[] = [
  { name: "Love", items: ["💖", "💌", "💕", "🫶", "💝", "🌹", "💋", "🥰"] },
  { name: "Bloom", items: ["🌷", "🌸", "🌼", "🌻", "💐", "🌿", "🍀", "🍃"] },
  { name: "Party", items: ["🎂", "🎈", "🎉", "🎁", "🥂", "🍰", "🧁", "🎊"] },
  { name: "Dreamy", items: ["✨", "⭐", "🌙", "☁️", "🌈", "🦋", "🫧", "🪐"] },
  { name: "Cozy", items: ["☕", "🧸", "🕯️", "🍪", "📚", "🧶", "🍓", "🐻"] },
  { name: "Life", items: ["📷", "🎵", "✈️", "🏝️", "🎓", "💍", "👶", "🐾"] },
];

export const TAPES = ["#f7c6d0", "#cbe7d8", "#fbe3a1", "#cfd8f7", "#e5d4f7", "#f8d5bc"];

export const SCENE_GRADIENTS = [
  "linear-gradient(160deg,#ffd1dc,#ffe9c7)",
  "linear-gradient(160deg,#c9e4ff,#f1dbff)",
  "linear-gradient(160deg,#d4f3e1,#fff4c2)",
  "linear-gradient(160deg,#ffe0c2,#ffc2d4)",
  "linear-gradient(160deg,#e6dcff,#c9f0ff)",
  "linear-gradient(160deg,#fff0c9,#d8f5d0)",
];

export interface FlowerMeta {
  id: string;
  name: string;
  colors: string[];
}

export const FLOWERS: FlowerMeta[] = [
  { id: "rose", name: "Rose", colors: ["#e85d75", "#f4a6b8", "#fff1f0", "#f9c46b"] },
  { id: "tulip", name: "Tulip", colors: ["#ff8fab", "#ffb347", "#c77dff", "#ff6b6b"] },
  { id: "peony", name: "Peony", colors: ["#f7b2c4", "#ffd6e0", "#f2a0a0"] },
  { id: "daisy", name: "Daisy", colors: ["#ffffff"] },
  { id: "sunflower", name: "Sunflower", colors: ["#ffc93c"] },
  { id: "lavender", name: "Lavender", colors: ["#a78bfa"] },
  { id: "hydrangea", name: "Hydrangea", colors: ["#9ec5fe", "#d0b3ff", "#f9b4d6"] },
  { id: "babysbreath", name: "Baby's breath", colors: ["#ffffff"] },
  { id: "eucalyptus", name: "Eucalyptus", colors: ["#8fb9a8"] },
];

export const flowerById = (id: string) => FLOWERS.find((f) => f.id === id) ?? FLOWERS[0];

export const WRAPS = [
  { id: "kraft", name: "Kraft paper", back: "#d7b48a", front: "#c99f72", line: "#a77e55" },
  { id: "blush", name: "Blush tissue", back: "#ffd6e0", front: "#f7b8c8", line: "#e391a8" },
  { id: "lilac", name: "Lilac tissue", back: "#e4d7ff", front: "#cbb7f5", line: "#a993dd" },
  { id: "mint", name: "Mint paper", back: "#d4f0e2", front: "#b5e0cb", line: "#86c0a5" },
  { id: "news", name: "Newsprint", back: "#efebe3", front: "#e2dccf", line: "#b5ad9c" },
];

export const wrapById = (id: string) => WRAPS.find((w) => w.id === id) ?? WRAPS[0];

export const RIBBONS = ["#e85d75", "#f4a6b8", "#bfaaf2", "#94d3b4", "#f6c453", "#ffffff", "#7a5c48"];

export const ENVELOPES = ["#f6d9c7", "#f8d3dc", "#e3dafc", "#d4eedf", "#f3e4c4", "#d9e7f7"];
export const SEALS = ["#b0323f", "#c25b7a", "#6c4fb0", "#2f6b55", "#b8860b", "#1f2a44"];
export const SEAL_ICONS = ["♥", "✿", "★", "☾", "❀", "✉"];

export type GiftGroup = "Classics" | "Keepsakes" | "Playful" | "Together";

export const GIFT_GROUPS: { id: GiftGroup; blurb: string }[] = [
  { id: "Classics", blurb: "The handmade staples, done the old-fashioned way." },
  { id: "Keepsakes", blurb: "Things to hold onto and come back to." },
  { id: "Playful", blurb: "Gifts you tap, shake, solve and play." },
  { id: "Together", blurb: "Gifts that hold a lot of love, or a lot of people." },
];

export const GIFT_TYPES: {
  type: GiftType;
  name: string;
  emoji: string;
  blurb: string;
  touch: string;
  group: GiftGroup;
}[] = [
  { type: "card", name: "Card", emoji: "💌", blurb: "A folded card with a cover and an inside message.", touch: "Folds open for the recipient", group: "Classics" },
  { type: "letter", name: "Letter", emoji: "✉️", blurb: "A handwritten letter on textured paper.", touch: "Envelope and wax seal", group: "Classics" },
  { type: "postcard", name: "Postcard", emoji: "🏞️", blurb: "A photo on the front, a note and a stamp on the back.", touch: "Flips over and gets postmarked", group: "Classics" },
  { type: "bouquet", name: "Bouquet", emoji: "💐", blurb: "Pick flowers, arrange them, wrap them and tie on a tag.", touch: "Blooms on arrival", group: "Classics" },
  { type: "papercraft", name: "Paper craft", emoji: "🦢", blurb: "An origami crane, heart, star or boat, or a pop-up card, with a note hidden inside.", touch: "Unfolds to reveal your message", group: "Classics" },
  { type: "album", name: "Photo album", emoji: "📔", blurb: "Pages of photos, captions and doodles.", touch: "Pages flip like a real book", group: "Keepsakes" },
  { type: "collage", name: "Collage", emoji: "🖼️", blurb: "A free-form canvas of photos, tape, notes and stickers.", touch: "Pieces drop into place", group: "Keepsakes" },
  { type: "recipe", name: "Recipe card", emoji: "🥧", blurb: "A family recipe, or a recipe for something sweeter, on a lined index card.", touch: "Slides out of a recipe tin", group: "Keepsakes" },
  { type: "bookmark", name: "Bookmark", emoji: "🔖", blurb: "A slim bookmark with a quote, a doodle and a tassel.", touch: "Slips out of a book", group: "Keepsakes" },
  { type: "capsule", name: "Time capsule", emoji: "⏳", blurb: "A message sealed until a date you choose.", touch: "Counts down, then unlocks", group: "Keepsakes" },
  { type: "coupons", name: "Coupon book", emoji: "🎟️", blurb: "Redeemable promises: breakfast in bed, one free hug, movie pick.", touch: "Tear off a coupon to redeem it", group: "Playful" },
  { type: "jar", name: "Jar of notes", emoji: "🫙", blurb: "A jar full of folded notes: reasons, memories, open-whens.", touch: "Shake it to pull a note", group: "Playful" },
  { type: "mixtape", name: "Mixtape", emoji: "📼", blurb: "A cassette with a hand-lettered label and a tracklist.", touch: "Reels spin as the tracklist unrolls", group: "Playful" },
  { type: "bracelet", name: "Friendship bracelet", emoji: "🧶", blurb: "Pick threads, a pattern, letter beads and a charm.", touch: "Weaves itself knot by knot", group: "Playful" },
  { type: "puzzle", name: "Puzzle", emoji: "🧩", blurb: "A photo and a message cut into jigsaw pieces.", touch: "They solve it to read it", group: "Playful" },
  { type: "wall", name: "Memory wall", emoji: "📌", blurb: "A group gift: everyone pins a note to the same board.", touch: "Friends add notes via a link", group: "Together" },
  { type: "carepackage", name: "Care package", emoji: "📦", blurb: "A box of little things: tea, a playlist, a pep talk, a coupon.", touch: "Items pop out of the box", group: "Together" },
];

export const giftTypeMeta = (t: GiftType) => GIFT_TYPES.find((g) => g.type === t)!;

/** width / height of a page for each canvas gift type */
export const PAGE_ASPECT: Record<GiftType, number> = {
  card: 3 / 4,
  album: 1,
  collage: 4 / 3,
  letter: 3 / 4,
  bouquet: 4 / 5,
  postcard: 3 / 2,
  recipe: 5 / 3,
  bookmark: 1 / 3,
  coupons: 5 / 2,
  jar: 1,
  mixtape: 8 / 5,
  bracelet: 2,
  papercraft: 1,
  puzzle: 1,
  wall: 4 / 3,
  carepackage: 1,
  capsule: 3 / 4,
};

/** Gift types edited on the drag-and-drop page canvas. */
export const CANVAS_TYPES: GiftType[] = ["card", "album", "collage", "postcard", "bookmark", "papercraft", "puzzle", "capsule"];

export const STAMPS = ["🌷", "🏔️", "🌊", "🗼", "🌵", "🐚", "🦋", "🍋", "🌙", "🚲"];
export const THREADS = ["#f4a6b8", "#e85d75", "#ffb98a", "#f6c453", "#94d3b4", "#9fc8f2", "#bfaaf2", "#ffffff", "#4a3440", "#2f6b55"];
export const BRACELET_PATTERNS = [
  { id: "chevron", name: "Chevron" },
  { id: "stripes", name: "Candy stripe" },
  { id: "diamond", name: "Diamond" },
  { id: "candy", name: "Spiral" },
] as const;
export const CHARMS = ["", "💖", "⭐", "🌙", "🍀", "🦋", "🌸", "🐚", "🍓", "🔑"];
export const CRAFT_SHAPES = [
  { id: "crane", name: "Crane", emoji: "🦢" },
  { id: "heart", name: "Heart", emoji: "❤️" },
  { id: "star", name: "Star", emoji: "⭐" },
  { id: "boat", name: "Boat", emoji: "⛵" },
  { id: "popup", name: "Pop-up card", emoji: "🎪" },
] as const;
export const CRAFT_PAPERS = ["#f4a6b8", "#ffb98a", "#f6c453", "#94d3b4", "#9fc8f2", "#bfaaf2", "#e85d75", "#fdfaf3"];
export const NOTE_COLORS = ["#fff3a8", "#ffd6e0", "#d4f0e2", "#dbe9ff", "#eadcff", "#ffe2c7", "#ffffff"];
export const BOX_COLORS = ["#d7b48a", "#f7b8c8", "#cbb7f5", "#b5e0cb", "#9fc8f2", "#f6c453"];
export const SHELL_COLORS = ["#f4a6b8", "#bfaaf2", "#94d3b4", "#9fc8f2", "#f6c453", "#2b2b33", "#fdfaf3"];
export const LID_COLORS = ["#d7b48a", "#e85d75", "#bfaaf2", "#94d3b4", "#f6c453", "#c0c0c8"];
export const COUPON_COLORS = ["#f4a6b8", "#ffb98a", "#f6c453", "#94d3b4", "#9fc8f2", "#bfaaf2"];

export const OCCASIONS = ["Birthday", "Anniversary", "Thank you", "Just because", "Congrats", "Get well", "Sorry", "Miss you", "Graduation", "New baby", "Wedding", "Farewell"];
export const VIBES = ["Cozy", "Dreamy", "Playful", "Romantic", "Elegant", "Fresh"];
