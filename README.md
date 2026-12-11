# 💌 Giftlet

Handmade gifts, made virtual. Giftlet is a clickable prototype for making e-gifts that feel crafted: folded cards, flower bouquets, photo albums, letters with wax seals, and scrapbook collages. Make one from scratch, or describe your idea and let (simulated) AI draft it for you. Then share a link that opens with a little reveal.

## What you can do

| Gift | Editor | What the recipient sees |
| --- | --- | --- |
| 💌 **Card** | Cover and inside pages | The card folds open |
| 💐 **Bouquet** | Pick flowers, arrange stems, choose wrap and ribbon, write a tag | Stems bloom in one by one |
| 📔 **Photo album** | Multiple pages with photos and captions | Pages flip |
| ✉️ **Letter** | Textured paper, handwritten fonts, envelope and wax seal | Tap the seal, the envelope opens, the letter slides out |
| 🖼️ **Collage** | Free-form scrapbook canvas | Pieces drop in |

- **Make it from scratch.** Drag, rotate and scale text, stickers, washi tape and your own photos. There are 7 handwriting fonts, 6 paper textures and 7 palettes.
- **Let AI make it.** Say who it's for, the occasion, the vibe, and a few memories or inside jokes. Giftlet drafts the words, palette and layout, and everything stays editable. Use "Try another draft" to reroll.
- **Share.** Copy a link. Opening it shows a wrapped gift box, then the reveal animation for that gift type.
- **My gifts.** Drafts autosave in your browser and are listed on the home page.

## Run it locally

Requires Node.js 20 LTS or 22.12+ (see the note below) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Lint: `npm run lint`

## How it works (prototype notes)

- **The AI is simulated.** `src/lib/ai.ts` is a deterministic, on-device template generator that uses the recipient, occasion, vibe and memories you type. There are no API keys and no network calls. You could swap in a real LLM later by returning the same `Gift` shape.
- **No backend.** Gifts are stored in `localStorage` (`giftlet:gifts:v1`). Share links carry the whole gift, compressed with [lz-string](https://github.com/pieroxy/lz-string), in the URL hash: `/g#<data>`. Hash data isn't sent to a server. Uploaded photos are downscaled before saving, but gifts with many photos still produce long links.
- **Responsive canvas.** Element sizes use container-query units (`cqw`), so a gift looks the same in the editor, the preview and on the recipient's phone.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · lz-string. The editor is plain DOM with pointer events, so it needs no canvas library. Fonts are Google Fonts: Fraunces, Nunito, Caveat, Patrick Hand, Shadows Into Light, Homemade Apple, Dancing Script and Indie Flower.

## Project structure

```
src/
  app/
    page.tsx              Landing page, gift types, "My gifts"
    create/[type]/        Choose "from scratch" or "Let AI make it"
    edit/[id]/            The editor (canvas + panels + preview + share)
    g/                    Recipient view (/g#<encoded gift>)
  components/
    editor/               CanvasEditor (drag/rotate/scale) and side panels
    views/GiftView.tsx    Reveal animations for all five gift types
    Bouquet.tsx           SVG bouquet renderer
    PageView.tsx          Read-only page renderer
  lib/
    types.ts              Gift data model
    design.ts             Palettes, papers, fonts, stickers, flowers
    store.ts              localStorage persistence and share-link encoding
    ai.ts                 Mock "AI" draft generator
```

## Note on Node versions

`package.json` pins `magic-string` to `^0.30.17` via `overrides`. Newer releases are ESM-only, and Node 22.0–22.11 can't `require()` them, which breaks `next build`. With the override, the project builds on Node 20 and 22.
