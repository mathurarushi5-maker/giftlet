export type GiftType =
  | "card" | "bouquet" | "album" | "letter" | "collage"
  | "postcard" | "recipe" | "bookmark" | "coupons" | "jar"
  | "mixtape" | "bracelet" | "papercraft" | "puzzle" | "wall" | "carepackage" | "capsule";

export type ElementKind = "text" | "sticker" | "photo" | "tape";

export interface GiftElement {
  id: string;
  kind: ElementKind;
  /** Center position, as a percentage of the page width / height. */
  x: number;
  y: number;
  /** Width as a percentage of the page width. */
  w: number;
  /** Rotation in degrees. */
  rot: number;
  // text
  text?: string;
  font?: string;
  color?: string;
  /** Font size in container-width units (cqw), so it scales with the page. */
  size?: number;
  align?: "left" | "center" | "right";
  // sticker
  sticker?: string;
  // photo
  src?: string;
  /** Placeholder "photo" used by the AI draft until a real photo is added. */
  scene?: { emoji: string; gradient: string };
  frame?: "polaroid" | "plain" | "wide" | "round";
  caption?: string;
  // tape
  tint?: string;
}

export interface Page {
  id: string;
  elements: GiftElement[];
}

export interface LetterData {
  body: string;
  signoff: string;
  font: string;
  envelope: string;
  seal: string;
  sealIcon: string;
}

export interface Stem {
  id: string;
  flower: string;
  color?: string;
  /** Flower head position in the 400x500 bouquet viewBox. */
  x: number;
  y: number;
  rot: number;
  scale: number;
}

export interface BouquetData {
  stems: Stem[];
  wrap: string;
  ribbon: string;
  tag: string;
}

export interface Coupon {
  id: string;
  emoji: string;
  title: string;
  detail: string;
}

export interface CouponData {
  items: Coupon[];
  color: string;
}

export interface JarNote {
  id: string;
  text: string;
}

export interface JarData {
  label: string;
  lid: string;
  notes: JarNote[];
}

export interface PostcardData {
  stamp: string;
  place: string;
}

export interface RecipeData {
  dish: string;
  emoji: string;
  serves: string;
  time: string;
  ingredients: string[];
  steps: string[];
  note: string;
  font: string;
}

export interface BookmarkData {
  tassel: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  url?: string;
}

export interface MixtapeData {
  label: string;
  shell: string;
  note: string;
  tracks: Track[];
}

export interface BraceletData {
  threads: string[];
  pattern: "chevron" | "stripes" | "diamond" | "candy";
  beads: string;
  charm: string;
  note: string;
}

export interface PaperCraftData {
  shape: "crane" | "heart" | "star" | "boat" | "popup";
  paper: string;
}

export interface PuzzleData {
  grid: 3 | 4;
}

export interface WallNote {
  id: string;
  author: string;
  text: string;
  color: string;
  emoji: string;
  rot: number;
}

export interface WallData {
  heading: string;
  board: "cork" | "felt" | "paper";
  notes: WallNote[];
}

export interface CareItem {
  id: string;
  emoji: string;
  title: string;
  message: string;
}

export interface CarePackageData {
  box: string;
  label: string;
  items: CareItem[];
}

export interface CapsuleData {
  /** Epoch ms when the capsule unlocks for the recipient. */
  unlockAt: number;
  teaser: string;
}

export interface AIBrief {
  to: string;
  from: string;
  occasion: string;
  vibe: string;
  idea: string;
}

export interface Gift {
  id: string;
  type: GiftType;
  title: string;
  to: string;
  from: string;
  palette: string;
  texture: string;
  /** card/postcard: [front, back] · album: inner pages · collage, bookmark, papercraft, puzzle, capsule: [canvas] · others: [] */
  pages: Page[];
  letter?: LetterData;
  bouquet?: BouquetData;
  coupons?: CouponData;
  jar?: JarData;
  postcard?: PostcardData;
  recipe?: RecipeData;
  bookmark?: BookmarkData;
  mixtape?: MixtapeData;
  bracelet?: BraceletData;
  papercraft?: PaperCraftData;
  puzzle?: PuzzleData;
  wall?: WallData;
  carepackage?: CarePackageData;
  capsule?: CapsuleData;
  aiBrief?: AIBrief;
  createdAt: number;
  updatedAt: number;
}
