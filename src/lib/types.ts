export type GiftType = "card" | "bouquet" | "album" | "letter" | "collage";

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
  frame?: "polaroid" | "plain" | "round";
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
  /** card: [cover, inside] · album: inner pages · collage: [canvas] */
  pages: Page[];
  letter?: LetterData;
  bouquet?: BouquetData;
  aiBrief?: AIBrief;
  createdAt: number;
  updatedAt: number;
}
