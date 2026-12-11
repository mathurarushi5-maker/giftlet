/**
 * Mocked "AI" — a deterministic, keyword-driven draft generator.
 * It reads the brief (recipient, occasion, vibe, idea/memories) and produces a fully
 * editable gift: message text, palette, texture, fonts, layout, stickers and flowers.
 * Swap `generateDraft` for a real LLM call later; the output shape is just a `Gift`.
 */
import { SCENE_GRADIENTS, TAPES } from "./design";
import { blankGift, page, photoEl, stickerEl, tapeEl, textEl, uid } from "./store";
import type { AIBrief, Gift, GiftElement, GiftType, Stem } from "./types";

interface Occasion {
  kw: RegExp;
  cover: string[];
  opener: string[];
  middle: string[];
  wish: string[];
  tag: string[];
  stickers: string[];
  scenes: string[];
  flowers: string[];
  seal: string;
}

const OCCASIONS: Record<string, Occasion> = {
  birthday: {
    kw: /birthday|bday|b-day|turning \d+|turns \d+/i,
    cover: ["Happy Birthday, {to}!", "It's your day, {to}!", "Another lap around the sun", "Make a wish, {to}"],
    opener: ["Happy birthday, {to}! Another whole year of you being exactly who you are — and the world is better for it.", "Happy birthday to my favorite person to celebrate! I hope today feels as warm as you make everyone else feel."],
    middle: ["Every year I think I couldn't be more grateful for you, and every year you prove me wrong.", "You have this way of turning ordinary days into little celebrations, so today it's our turn to celebrate you."],
    wish: ["Here's to cake for breakfast, sunshine all year and every wish coming true.", "May this year be soft, silly, brave and full of the things you love."],
    tag: ["Happy birthday ♡", "Make a wish!", "For your big day"],
    stickers: ["🎂", "🎈", "🎉", "✨", "🧁", "🎁"],
    scenes: ["🎂", "🎈", "🥳", "🧁"],
    flowers: ["sunflower", "tulip", "daisy", "peony"],
    seal: "★",
  },
  anniversary: {
    kw: /anniversary|years together|year together|months together/i,
    cover: ["Happy Anniversary", "Still my favorite, {to}", "Us, always"],
    opener: ["Happy anniversary, {to}. I still can't quite believe I get to do life with you.", "Another year of us, and somehow I love you more than I did last time I wrote this."],
    middle: ["You are my calm, my comedy and my home. Every ordinary day with you feels a little bit like a holiday.", "I love the tiny rituals we've built — the inside jokes, the late-night talks, the way you look at me across a room."],
    wish: ["Here's to all the years still ahead of us.", "I'd choose you again, every single time."],
    tag: ["Still you, always ♡", "Happy anniversary"],
    stickers: ["💖", "💌", "🥂", "✨", "🌹", "🫶"],
    scenes: ["🥂", "💑", "🌅", "🏡"],
    flowers: ["rose", "peony", "rose", "babysbreath"],
    seal: "♥",
  },
  valentine: {
    kw: /valentine|crush|love you|girlfriend|boyfriend|partner|wife|husband/i,
    cover: ["Be mine, {to}?", "You have my heart", "All my love"],
    opener: ["{to}, you make my heart do that ridiculous fluttery thing every single day.", "I made you this because words out loud never come out quite right around you."],
    middle: ["Being with you feels like the softest kind of magic.", "You're my favorite notification, my favorite hello and my favorite goodnight."],
    wish: ["I love you more than all the stickers in this gift.", "Yours, completely."],
    tag: ["All my love ♡", "Be mine?"],
    stickers: ["💖", "💋", "💌", "🌹", "💕", "🫶"],
    scenes: ["💑", "🌹", "🌙", "💌"],
    flowers: ["rose", "rose", "peony", "tulip"],
    seal: "♥",
  },
  thanks: {
    kw: /thank|grateful|gratitude|appreciate/i,
    cover: ["Thank you, {to}", "Thank you so much", "Grateful for you"],
    opener: ["{to}, thank you. Truly. I don't say it enough, so I wanted to make something you could keep.", "A small thank-you for someone who has done so much for me."],
    middle: ["You showed up when it mattered, and it made more of a difference than you probably know.", "Your kindness is the quiet kind that changes everything around it."],
    wish: ["I hope you know how appreciated you are.", "Thank you for being exactly you."],
    tag: ["Thank you ♡", "With gratitude"],
    stickers: ["🌼", "💐", "✨", "🫶", "☕", "🌿"],
    scenes: ["🌼", "☕", "🤝", "🌿"],
    flowers: ["daisy", "sunflower", "hydrangea", "tulip"],
    seal: "✿",
  },
  congrats: {
    kw: /congrat|promotion|new job|achiev|proud|won|award|launch/i,
    cover: ["Congratulations, {to}!", "You did it!", "So proud of you"],
    opener: ["Congratulations, {to}! You worked so hard for this and it is so, so deserved.", "You did it! I'm cheering loudly from wherever I'm reading this."],
    middle: ["Watching you chase this has been genuinely inspiring.", "This is just the beginning — I can't wait to see what's next."],
    wish: ["Go celebrate yourself properly!", "Here's to you and every big thing ahead."],
    tag: ["You did it! ★", "So proud!"],
    stickers: ["🎉", "⭐", "🥂", "🏆", "✨", "🎊"],
    scenes: ["🏆", "🎉", "🚀", "🥂"],
    flowers: ["sunflower", "tulip", "daisy"],
    seal: "★",
  },
  graduation: {
    kw: /graduat|degree|diploma|finished school|class of/i,
    cover: ["Congrats, grad!", "You did it, {to}!", "Caps off to you"],
    opener: ["Congratulations on graduating, {to}! All those late nights finally turned into this moment.", "Happy graduation! You made it, and you made it look easy (we both know it wasn't)."],
    middle: ["I'm so proud of how much you've grown.", "Whatever comes next is lucky to have you."],
    wish: ["The world is ready for you.", "Here's to the next chapter!"],
    tag: ["Congrats, grad! 🎓"],
    stickers: ["🎓", "🎉", "📚", "⭐", "✨", "🎈"],
    scenes: ["🎓", "📚", "🎉", "🌟"],
    flowers: ["sunflower", "tulip", "daisy"],
    seal: "★",
  },
  getwell: {
    kw: /get well|sick|recover|surgery|hospital|feel better|unwell/i,
    cover: ["Get well soon, {to}", "Sending you hugs", "Feel better soon"],
    opener: ["{to}, I'm sending you the biggest, softest hug in virtual form.", "Just a little something to make resting a bit cozier."],
    middle: ["Take all the time you need — blankets, tea and bad TV are all mandatory.", "I'm thinking about you and I'm here for anything you need."],
    wish: ["Feel better soon. I miss your face.", "Rest up — the world can wait."],
    tag: ["Get well soon ♡"],
    stickers: ["🧸", "☕", "🌷", "🫶", "🍵", "☁️"],
    scenes: ["🧸", "🍵", "🌷", "🛌"],
    flowers: ["tulip", "daisy", "hydrangea"],
    seal: "✿",
  },
  sorry: {
    kw: /sorry|apolog|forgive|my fault/i,
    cover: ["I'm sorry", "Can we start over?", "A little apology"],
    opener: ["{to}, I'm sorry. I've been thinking about it a lot and I wanted to say it properly.", "This is a small, honest apology from someone who really cares about you."],
    middle: ["You matter to me far more than being right does.", "I hear you, and I'm going to do better."],
    wish: ["Thank you for reading this.", "Whenever you're ready, I'm here."],
    tag: ["I'm sorry ♡"],
    stickers: ["🌷", "🫶", "☁️", "🕊️", "💌"],
    scenes: ["🕊️", "🌷", "☁️"],
    flowers: ["tulip", "hydrangea", "peony"],
    seal: "✿",
  },
  missyou: {
    kw: /miss|far away|long distance|abroad|moved away|apart/i,
    cover: ["Missing you, {to}", "Wish you were here", "Across the miles"],
    opener: ["{to}, I miss you. Like, really miss you.", "Distance is weird. Everything reminds me of you and you're not here to tell."],
    middle: ["I keep saving little things to tell you — consider this the first batch.", "Until the next time we're in the same room, here's a little piece of home."],
    wish: ["Counting down until I see you.", "Come back soon (or I'm coming to you)."],
    tag: ["Missing you ♡"],
    stickers: ["✈️", "💌", "🌙", "☁️", "🫶", "📷"],
    scenes: ["✈️", "🌙", "🏡", "📷"],
    flowers: ["lavender", "hydrangea", "rose"],
    seal: "☾",
  },
  newbaby: {
    kw: /baby|newborn|born|pregnan|little one/i,
    cover: ["Welcome, little one", "Hello, tiny human", "Oh baby!"],
    opener: ["Congratulations, {to}! Your family just got a whole lot sweeter.", "Welcome to the world, little one — you've got the best people waiting for you."],
    middle: ["Wishing you sleepy nights (eventually), tiny socks and endless cuddles.", "Your little one is so lucky to have you."],
    wish: ["Sending all the love to the newest member of the crew.", "Can't wait to meet them!"],
    tag: ["Welcome, little one ♡"],
    stickers: ["👶", "🧸", "🍼", "☁️", "⭐", "🐰"],
    scenes: ["👶", "🧸", "🍼", "🌙"],
    flowers: ["babysbreath", "hydrangea", "daisy", "peony"],
    seal: "☾",
  },
  wedding: {
    kw: /wedding|marry|married|engag|bride|groom/i,
    cover: ["Happily ever after", "Congratulations, you two!", "Just married"],
    opener: ["Congratulations, {to}! Watching you two find each other has been the loveliest thing.", "To a lifetime of love, laughter and stealing each other's fries."],
    middle: ["May your home always be full of music, friends and good food.", "You make love look easy, and that's a rare and beautiful thing."],
    wish: ["Cheers to forever!", "With so much love for both of you."],
    tag: ["Happily ever after ♡"],
    stickers: ["💍", "🥂", "💐", "🕊️", "✨", "💖"],
    scenes: ["💍", "🥂", "💒", "🕊️"],
    flowers: ["peony", "rose", "babysbreath"],
    seal: "♥",
  },
  farewell: {
    kw: /farewell|goodbye|leaving|last day|moving|new city/i,
    cover: ["Not goodbye, just see you later", "Good luck, {to}!", "Off you go!"],
    opener: ["{to}, it won't be the same without you around.", "Here's to new adventures — I'm so excited for you (and a little sad for us)."],
    middle: ["Thank you for every laugh, every coffee run and every rescue.", "Wherever you're headed, they're lucky to get you."],
    wish: ["Keep in touch — I mean it!", "Go be brilliant somewhere new."],
    tag: ["See you later ♡"],
    stickers: ["✈️", "🌈", "🎒", "✨", "🫶", "🗺️"],
    scenes: ["✈️", "🗺️", "🌈", "🎒"],
    flowers: ["sunflower", "tulip", "lavender"],
    seal: "✉",
  },
  justbecause: {
    kw: /just because|no reason|thinking of you|friend|bestie|best friend/i,
    cover: ["Just because", "Thinking of you, {to}", "You're my favorite"],
    opener: ["{to}, no special occasion — I just wanted you to know I think you're wonderful.", "This is a just-because gift, for my just-because favorite person."],
    middle: ["You make ordinary days feel lighter, and I don't tell you that enough.", "Some people are sunshine. You're one of them."],
    wish: ["Have the loveliest day.", "Never change, okay?"],
    tag: ["Just because ♡", "Thinking of you"],
    stickers: ["🌼", "💖", "☁️", "✨", "🍓", "🫶"],
    scenes: ["🌼", "☕", "🌈", "🍓"],
    flowers: ["daisy", "tulip", "sunflower", "hydrangea"],
    seal: "✿",
  },
};

interface Vibe {
  palette: string;
  texture: string;
  font: string;
  bodyFont: string;
  wrap: string;
  ribbon: string;
  envelope: string;
  seal: string;
  closing: string[];
  filler: string[];
  extraStickers: string[];
}

const VIBES: Record<string, Vibe> = {
  cozy: { palette: "cocoa", texture: "kraft", font: "patrick", bodyFont: "patrick", wrap: "kraft", ribbon: "#7a5c48", envelope: "#f3e4c4", seal: "#b0323f", closing: ["Warmly,", "Hugs,"], filler: ["eucalyptus", "babysbreath"], extraStickers: ["☕", "🧸", "🍪"] },
  dreamy: { palette: "lavender", texture: "watercolor", font: "shadows", bodyFont: "shadows", wrap: "lilac", ribbon: "#bfaaf2", envelope: "#e3dafc", seal: "#6c4fb0", closing: ["Dreamily yours,", "Love, always,"], filler: ["lavender", "babysbreath"], extraStickers: ["✨", "🌙", "☁️"] },
  playful: { palette: "peach", texture: "dotted", font: "caveat", bodyFont: "indie", wrap: "blush", ribbon: "#f6c453", envelope: "#f8d3dc", seal: "#c25b7a", closing: ["Love ya,", "xoxo,"], filler: ["daisy", "eucalyptus"], extraStickers: ["🌈", "🍓", "🎈"] },
  romantic: { palette: "blush", texture: "cotton", font: "dancing", bodyFont: "homemade", wrap: "blush", ribbon: "#e85d75", envelope: "#f8d3dc", seal: "#b0323f", closing: ["All my love,", "Forever yours,"], filler: ["babysbreath", "eucalyptus"], extraStickers: ["💕", "🌹", "💌"] },
  elegant: { palette: "sky", texture: "linen", font: "fraunces", bodyFont: "dancing", wrap: "news", ribbon: "#ffffff", envelope: "#d9e7f7", seal: "#1f2a44", closing: ["With love,", "Yours,"], filler: ["eucalyptus", "babysbreath"], extraStickers: ["✨", "🕊️", "⭐"] },
  fresh: { palette: "mint", texture: "grid", font: "indie", bodyFont: "patrick", wrap: "mint", ribbon: "#94d3b4", envelope: "#d4eedf", seal: "#2f6b55", closing: ["Cheers,", "Love,"], filler: ["eucalyptus", "daisy"], extraStickers: ["🌿", "🍀", "🍋"] },
};

const SCENE_KEYWORDS: [RegExp, string][] = [
  [/beach|sea|ocean|surf|island/i, "🏖️"], [/coffee|cafe|latte/i, "☕"], [/travel|trip|flight|plane|abroad/i, "✈️"],
  [/road ?trip|drive|car/i, "🚗"], [/cat|kitten/i, "🐈"], [/dog|puppy/i, "🐶"], [/concert|music|song|dance|danc/i, "🎶"],
  [/cake|bake|baking/i, "🍰"], [/hike|mountain|trek/i, "⛰️"], [/snow|ski|winter/i, "❄️"], [/rain/i, "🌧️"],
  [/movie|film|cinema/i, "🎬"], [/book|read|library/i, "📚"], [/garden|flower|plant/i, "🌷"], [/city|street|night out/i, "🌆"],
  [/pizza/i, "🍕"], [/sushi/i, "🍣"], [/ice cream|gelato/i, "🍦"], [/camp|tent|stars|stargaz/i, "🏕️"], [/picnic|park/i, "🧺"],
  [/game|gaming/i, "🎮"], [/paint|art|draw/i, "🎨"], [/sunset|sunrise/i, "🌅"], [/school|college|class/i, "🏫"],
];

const CAPTIONS = ["my favorite day", "you, being wonderful", "us ♡", "this moment", "pure joy", "remember this?", "best day ever", "core memory"];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sentences = (s: string) =>
  s.split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length > 3);

const isInstruction = (s: string) => /^(please|make|create|write|design|can you|could you|i want|i'd like|i would like|generate|build)\b/i.test(s);

function readBrief(brief: AIBrief) {
  const text = `${brief.occasion} ${brief.idea}`;
  const occKey =
    Object.entries({
      birthday: /birthday/i, anniversary: /anniversary/i, thanks: /thank/i, justbecause: /just because/i, congrats: /congrats/i,
      getwell: /get well/i, sorry: /sorry/i, missyou: /miss you/i, graduation: /graduation/i, newbaby: /new baby/i,
      wedding: /wedding/i, farewell: /farewell/i,
    }).find(([, re]) => re.test(brief.occasion))?.[0] ??
    Object.entries(OCCASIONS).find(([, o]) => o.kw.test(text))?.[0] ??
    "justbecause";
  const vibeKey = (Object.keys(VIBES).find((v) => new RegExp(v, "i").test(`${brief.vibe} ${brief.idea}`)) ??
    (/cute|fun|silly|bright/i.test(brief.idea) ? "playful" : /soft|pastel|magic|star|moon/i.test(brief.idea) ? "dreamy" : /warm|home|autumn|tea/i.test(brief.idea) ? "cozy" : "romantic")) as keyof typeof VIBES;

  const all = sentences(brief.idea);
  const memories = all.filter((s) => !isInstruction(s) && /\b(remember|when we|the time|we used to|we went|we met|our |together|first|that night|that day|last (summer|year|winter|spring)|always|every)\b/i.test(s));
  const interest = brief.idea.match(/(?:loves?|obsessed with|is into|adores?|favou?rite thing is)\s+([^.,!?\n]+)/i)?.[1]?.trim();
  const scenes = SCENE_KEYWORDS.filter(([re]) => re.test(brief.idea)).map(([, e]) => e);
  return { occ: OCCASIONS[occKey], occKey, vibe: VIBES[vibeKey], vibeKey, memories, interest, scenes };
}

export function generateDraft(type: GiftType, brief: AIBrief, seed = Date.now()): Gift {
  const r = rng(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => r() - 0.5);
  const { occ, vibe, memories, interest, scenes } = readBrief(brief);
  const to = brief.to.trim() || "friend";
  const from = brief.from.trim() || "me";
  const fill = (s: string) => s.replaceAll("{to}", to);

  const memoryLine = memories.length
    ? /^remember\b/i.test(memories[0])
      ? memories[0]
      : fill(pick(["One of my favorite memories: {m}", "Still smiling about this one — {m}", "Remember this? {m}"]).replace("{m}", memories[0]))
    : "";
  const interestLine = interest ? `I hope this year is full of ${interest}.` : "";
  const opener = fill(pick(occ.opener));
  const wish = fill(pick(occ.wish));
  const closing = pick(vibe.closing);
  const stickers = shuffle([...occ.stickers, ...vibe.extraStickers]);
  const sceneEmojis = [...scenes, ...shuffle(occ.scenes)];

  const base = blankGift(type);
  const gift: Gift = {
    ...base,
    title: `${fill(pick(occ.cover)).replace(/[!?.]$/, "")}`,
    to: brief.to.trim(),
    from: brief.from.trim(),
    palette: vibe.palette,
    texture: vibe.texture,
    aiBrief: brief,
    pages: [],
  };

  const scenePhoto = (i: number, p: Partial<GiftElement>) =>
    photoEl({ scene: { emoji: sceneEmojis[i % sceneEmojis.length], gradient: SCENE_GRADIENTS[(i + Math.floor(r() * 6)) % SCENE_GRADIENTS.length] }, ...p });

  switch (type) {
    case "card": {
      const msg = [opener, memoryLine || interestLine, wish].filter(Boolean).join("\n\n");
      const size = msg.length > 300 ? 4.4 : msg.length > 200 ? 5 : 5.8;
      gift.pages = [
        page([
          tapeEl(pick(TAPES), { x: 50, y: 5, w: 32, rot: -3 + r() * 6 }),
          stickerEl(stickers[0], { x: 22, y: 18, w: 16, rot: -12 }),
          stickerEl(stickers[1], { x: 80, y: 22, w: 13, rot: 10 }),
          textEl({ text: fill(pick(occ.cover)), y: 46, w: 82, size: 12, font: vibe.font }),
          stickerEl(stickers[2], { x: 50, y: 76, w: 24, rot: -4 }),
          stickerEl("✨", { x: 80, y: 86, w: 9, rot: 0 }),
        ]),
        page([
          textEl({ text: `Dear ${to},`, x: 36, y: 9, w: 60, size: 6.5, align: "left", font: vibe.bodyFont }),
          textEl({ text: msg, x: 50, y: 47, w: 82, size, align: "left", font: vibe.bodyFont }),
          textEl({ text: `${closing}\n${from}`, x: 68, y: 87, w: 50, size: 6, align: "right", font: vibe.font }),
          stickerEl(stickers[3], { x: 14, y: 88, w: 12, rot: -10 }),
        ]),
      ];
      break;
    }
    case "album": {
      const count = Math.max(3, Math.min(5, memories.length + 2));
      gift.title = brief.to ? `${to}'s little album` : "Our little album";
      for (let i = 0; i < count; i++) {
        const caption = memories[i] ? (memories[i].length > 70 ? memories[i].slice(0, 67) + "…" : memories[i]) : pick(CAPTIONS);
        gift.pages.push(
          page([
            tapeEl(pick(TAPES), { x: 50, y: 9, w: 24, rot: -8 + r() * 16 }),
            scenePhoto(i, { x: 50, y: 44, w: 62, rot: -4 + r() * 8 }),
            textEl({ text: caption, x: 50, y: 87, w: 84, size: caption.length > 40 ? 4.6 : 6, font: vibe.font }),
            stickerEl(stickers[i % stickers.length], { x: i % 2 ? 14 : 86, y: 72, w: 12, rot: -10 + r() * 20 }),
          ]),
        );
      }
      gift.pages.push(
        page([
          textEl({ text: [opener, wish].join("\n\n"), y: 44, w: 80, size: 5.4, font: vibe.bodyFont }),
          textEl({ text: `${closing} ${from}`, y: 82, w: 70, size: 6, font: vibe.font }),
          stickerEl(stickers[0], { x: 50, y: 12, w: 14 }),
        ]),
      );
      break;
    }
    case "collage": {
      gift.title = fill(pick(occ.cover));
      const photos = [
        { x: 22, y: 38, rot: -7 }, { x: 52, y: 30, rot: 4 }, { x: 80, y: 42, rot: -3 }, { x: 30, y: 74, rot: 5 },
      ];
      gift.pages = [
        page([
          ...photos.flatMap((p, i) => [
            scenePhoto(i, { ...p, w: 24 }),
            tapeEl(pick(TAPES), { x: p.x, y: p.y - 17, w: 12, rot: -15 + r() * 30 }),
          ]),
          textEl({ text: fill(pick(occ.cover)), x: 71, y: 76, w: 44, size: 5.6, font: vibe.font }),
          textEl({ text: memories[0] ? `“${memories[0]}”` : wish, x: 71, y: 90, w: 46, size: 2.8, font: vibe.bodyFont }),
          stickerEl(stickers[0], { x: 8, y: 10, w: 8, rot: -12 }),
          stickerEl(stickers[1], { x: 94, y: 12, w: 7, rot: 12 }),
          stickerEl(stickers[2], { x: 10, y: 88, w: 8, rot: 6 }),
          stickerEl("✨", { x: 55, y: 58, w: 5 }),
        ]),
      ];
      break;
    }
    case "letter": {
      const middle = pick(occ.middle);
      const body = [`Dear ${to},`, opener, [middle, memoryLine].filter(Boolean).join(" "), interestLine, wish].filter(Boolean).join("\n\n");
      gift.title = `A letter for ${to}`;
      gift.letter = {
        body,
        signoff: `${closing}\n${from}`,
        font: vibe.bodyFont,
        envelope: vibe.envelope,
        seal: vibe.seal,
        sealIcon: occ.seal,
      };
      break;
    }
    case "bouquet": {
      gift.title = `Flowers for ${to}`;
      const slots = [
        { x: 200, y: 95 }, { x: 145, y: 120 }, { x: 255, y: 118 }, { x: 105, y: 170 }, { x: 295, y: 168 },
        { x: 170, y: 165 }, { x: 232, y: 162 }, { x: 200, y: 205 }, { x: 135, y: 215 }, { x: 268, y: 212 },
      ];
      const heads = shuffle(occ.flowers);
      const stems: Stem[] = slots.map((s, i) => {
        const isFiller = i === 3 || i === 4 || i === 8 || i === 9;
        const flower = isFiller ? pick(vibe.filler) : heads[i % heads.length];
        return {
          id: uid(),
          flower,
          x: s.x + (r() - 0.5) * 14,
          y: s.y + (r() - 0.5) * 14,
          rot: (s.x - 200) / 4 + (r() - 0.5) * 10,
          scale: isFiller ? 0.95 : 0.85 + r() * 0.3,
        };
      });
      gift.bouquet = { stems, wrap: vibe.wrap, ribbon: vibe.ribbon, tag: fill(pick(occ.tag)) };
      break;
    }
  }
  return gift;
}

export const AI_STEPS = [
  "Reading your idea…",
  "Picking a palette & paper…",
  "Writing the message…",
  "Arranging stickers & details…",
  "Adding the finishing touches…",
];

export const EXAMPLE_IDEAS: Record<GiftType, AIBrief> = {
  card: { to: "Maya", from: "Sam", occasion: "Birthday", vibe: "Playful", idea: "She's turning 25 and loves cats and iced coffee. Remember when we got lost in Lisbon and ended up at that tiny bakery." },
  bouquet: { to: "Mom", from: "Leo", occasion: "Thank you", vibe: "Cozy", idea: "For always being there. She loves her garden and sunflowers." },
  album: { to: "Priya", from: "Arjun", occasion: "Anniversary", vibe: "Romantic", idea: "Three years together. Our first date was at the beach at sunset. The road trip where the car broke down. We went to that concert in the rain." },
  letter: { to: "Nana", from: "Ella", occasion: "Miss you", vibe: "Dreamy", idea: "She moved back home far away. Remember our Sunday baking afternoons together." },
  collage: { to: "Jo", from: "the whole team", occasion: "Farewell", vibe: "Fresh", idea: "Last day at the studio. We always got pizza on Fridays. The time we won the hackathon together." },
};
