# 💌 Giftlet

Handmade gifts, made virtual. Giftlet is a clickable prototype for making e-gifts that feel crafted. There are 17 kinds, from folded cards, bouquets and letters with wax seals to mixtapes, jars of notes, jigsaw puzzles, time capsules and group memory walls. Make one from scratch, or describe your idea and let (simulated) AI draft it for you. Then share a link that opens with a little reveal.

**Live:** https://mathurarushi5-maker.github.io/giftlet/

## What you can do

Gift types are grouped on the home page.

| | Gift | Editor | What the recipient sees |
| --- | --- | --- | --- |
| **Classics** | 💌 Card | Cover and inside pages | The card folds open |
| | ✉️ Letter | Textured paper, handwritten fonts, envelope and wax seal | Tap the seal, the envelope opens, the letter slides out |
| | 🏞️ Postcard | Photo front, message back, stamp and postmark town | Tap to flip it over. The back gets a postmark |
| | 💐 Bouquet | Pick flowers, arrange stems, choose wrap and ribbon, write a tag | Stems bloom in one by one |
| | 🦢 Paper craft | Origami crane, heart, star or boat, or a pop-up card, with a hidden note | Tap to unfold it and reveal the note |
| **Keepsakes** | 📔 Photo album | Multiple pages with photos and captions | Pages flip |
| | 🖼️ Collage | Free-form scrapbook canvas | Pieces drop in |
| | 🥧 Recipe card | Dish, servings, time, ingredients, steps and a note | Slides out of a recipe tin |
| | 🔖 Bookmark | Tall canvas, tassel color | Slides out of a book |
| | ⏳ Time capsule | A sealed page and an unlock date (includes a 1-minute test option) | Live countdown, then it unlocks |
| **Playful** | 🎟️ Coupon book | Coupons with emoji, title and fine print | Tap "Redeem" to tear one off (remembered on their device) |
| | 🫙 Jar of notes | Jar label and lots of short notes | Shake the jar to pull notes one at a time |
| | 📼 Mixtape | Tape label, shell color, tracklist (with optional links) and a liner note | Reels spin as the tracklist plays through |
| | 🧶 Friendship bracelet | 2–6 threads, knot pattern, letter beads, charm and note | Weaves itself knot by knot |
| | 🧩 Puzzle | A canvas page plus difficulty (3×3 or 4×4) | Shuffled pieces. Tap two to swap until it's solved |
| **Together** | 📌 Memory wall | Banner, board style and notes, plus import of friends' notes | Notes pin onto a cork board |
| | 📦 Care package | Box label and items, each with an emoji and a note | The box opens and items pop out |

- **Make it from scratch.** Drag, rotate and scale text, stickers, washi tape and your own photos. There are 7 handwriting fonts, 6 paper textures and 7 palettes.
- **Let AI make it.** Say who it's for, the occasion, the vibe, and a few memories or inside jokes. Giftlet drafts the words, palette and layout, and everything stays editable. Use "Try another draft" to reroll.
- **Group gifts.** For a memory wall, the Share dialog also has a "collect notes" link (`/g/?add=1#…`). Friends who open it can pin a note, and they get back a new link with their note included. Paste that link into the editor's "Collect notes from friends" box to merge it in, or pass it on to the next friend.
- **Share.** Copy a link. Opening it shows a wrapped gift box, then the reveal animation for that gift type.
- **My gifts.** Drafts autosave in your browser and are listed on the home page.

## Run it locally

Requires Node.js 20 LTS or 22.12+ (see the note below) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build (a fully static site written to `out/`):

```bash
npm run build
npx serve out      # or any static file server
```

Lint: `npm run lint`

## Hosting

The app is exported as plain static files (`output: "export"` in `next.config.ts`), so any static host works. It's deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. The workflow sets `NEXT_PUBLIC_BASE_PATH=/giftlet` so links and share URLs work under the repo subpath. Leave it unset for hosts that serve from the domain root.

## How it works (prototype notes)

- **The AI is simulated.** `src/lib/ai.ts` is a deterministic, on-device template generator that uses the recipient, occasion, vibe and memories you type. There are no API keys and no network calls. You could swap in a real LLM later by returning the same `Gift` shape.
- **No backend.** Gifts are stored in `localStorage` (`giftlet:gifts:v1`). Share links carry the whole gift, compressed with [lz-string](https://github.com/pieroxy/lz-string), in the URL hash: `/g/#<data>`. Hash data isn't sent to a server. Uploaded photos are downscaled before saving, but gifts with many photos still produce long links.
- **Responsive canvas.** Element sizes use container-query units (`cqw`), so a gift looks the same in the editor, the preview and on the recipient's phone.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · lz-string. The editor is plain DOM with pointer events, so it needs no canvas library. Fonts are Google Fonts: Fraunces, Nunito, Caveat, Patrick Hand, Shadows Into Light, Homemade Apple, Dancing Script and Indie Flower.

## Project structure

```
src/
  app/
    page.tsx              Landing page, gift types, "My gifts"
    create/[type]/        Choose "from scratch" or "Let AI make it" (pre-rendered for all 17 types)
    edit/                 The editor (/edit/?id=<gift id>: canvas, panels, preview, share)
    g/                    Recipient view (/g/#<encoded gift>)
  components/
    editor/               CanvasEditor (drag/rotate/scale), side panels, MorePanels for list-based gifts
    views/GiftView.tsx    Reveal animations for the original five gift types
    views/MoreViews.tsx   Views and art for the other twelve types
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
