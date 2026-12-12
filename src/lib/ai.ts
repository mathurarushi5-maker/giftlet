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

const COUPON_IDEAS: { re?: RegExp; emoji: string; title: string; detail: string }[] = [
  { re: /coffee|cafe|latte/i, emoji: "☕", title: "Coffee date on me", detail: "Your usual order, plus a pastry." },
  { re: /pizza/i, emoji: "🍕", title: "Pizza night", detail: "Any toppings. Even pineapple." },
  { re: /movie|film|cinema/i, emoji: "🎬", title: "Movie night, your pick", detail: "No complaining, snacks included." },
  { re: /bake|baking|cake|cookie/i, emoji: "🍰", title: "One homemade bake", detail: "You name it, I'll bake it." },
  { re: /travel|trip|road ?trip/i, emoji: "🚗", title: "A surprise day trip", detail: "Destination: secret." },
  { re: /book|read/i, emoji: "📚", title: "A trip to the bookshop", detail: "One book, my treat." },
  { re: /garden|plant|flower/i, emoji: "🪴", title: "A garden afternoon", detail: "I'll dig, you direct." },
  { emoji: "🥞", title: "Breakfast in bed", detail: "Pancakes, coffee, the works." },
  { emoji: "🫂", title: "One giant hug", detail: "Redeemable any time, no expiry." },
  { emoji: "🧹", title: "A chore-free day", detail: "I'll do all of them. Yes, all." },
  { emoji: "🎶", title: "A playlist made for you", detail: "Hand-picked, no skips." },
  { emoji: "🚶", title: "A long walk & talk", detail: "Phones in pockets." },
  { emoji: "🙋", title: "One 'you were right'", detail: "Use it wisely." },
  { emoji: "🍝", title: "Homemade dinner", detail: "Candles optional, dessert mandatory." },
  { emoji: "💆", title: "A back rub", detail: "Fifteen whole minutes." },
];

const REASONS = [
  "You laugh at your own jokes before the punchline, and it gets me every time.",
  "You remember the little things everyone else forgets.",
  "You make ordinary Tuesdays feel like weekends.",
  "You're brave, even when you don't feel like it.",
  "Your hugs could fix almost anything.",
  "You always know which snack is the right snack.",
  "You make people feel seen.",
  "You're my favorite person to do nothing with.",
  "You never give up on the people you love.",
  "Open when you've had a long day: you did enough today.",
  "Open when you need a laugh: think about that one time we couldn't stop giggling.",
  "Open when you doubt yourself: I believe in you, completely.",
];

const SONGS: Record<string, { title: string; artist: string }[]> = {
  cozy: [
    { title: "Banana Pancakes", artist: "Jack Johnson" }, { title: "Better Together", artist: "Jack Johnson" }, { title: "Harvest Moon", artist: "Neil Young" },
    { title: "Home", artist: "Edward Sharpe & The Magnetic Zeros" }, { title: "Put Your Records On", artist: "Corinne Bailey Rae" }, { title: "Rivers and Roads", artist: "The Head and the Heart" },
    { title: "Ho Hey", artist: "The Lumineers" }, { title: "Sunday Morning", artist: "Maroon 5" },
  ],
  dreamy: [
    { title: "Space Song", artist: "Beach House" }, { title: "Dreams", artist: "Fleetwood Mac" }, { title: "Pink + White", artist: "Frank Ocean" },
    { title: "Apocalypse", artist: "Cigarettes After Sex" }, { title: "Moon River", artist: "Audrey Hepburn" }, { title: "Lua", artist: "Bright Eyes" },
    { title: "Sweet Disposition", artist: "The Temper Trap" }, { title: "Bags", artist: "Clairo" },
  ],
  playful: [
    { title: "Walking on Sunshine", artist: "Katrina & The Waves" }, { title: "Good as Hell", artist: "Lizzo" }, { title: "Shake It Off", artist: "Taylor Swift" },
    { title: "Dancing Queen", artist: "ABBA" }, { title: "Happy", artist: "Pharrell Williams" }, { title: "Mr. Blue Sky", artist: "Electric Light Orchestra" },
    { title: "Levitating", artist: "Dua Lipa" }, { title: "September", artist: "Earth, Wind & Fire" },
  ],
  romantic: [
    { title: "Lover", artist: "Taylor Swift" }, { title: "At Last", artist: "Etta James" }, { title: "Can't Help Falling in Love", artist: "Elvis Presley" },
    { title: "Make You Feel My Love", artist: "Adele" }, { title: "Yellow", artist: "Coldplay" }, { title: "Lovely Day", artist: "Bill Withers" },
    { title: "Adore You", artist: "Harry Styles" }, { title: "La Vie en Rose", artist: "Édith Piaf" },
  ],
  elegant: [
    { title: "Clair de Lune", artist: "Claude Debussy" }, { title: "Fly Me to the Moon", artist: "Frank Sinatra" }, { title: "The Way You Look Tonight", artist: "Tony Bennett" },
    { title: "Feeling Good", artist: "Nina Simone" }, { title: "Gymnopédie No. 1", artist: "Erik Satie" }, { title: "Moon River", artist: "Andy Williams" },
    { title: "Cheek to Cheek", artist: "Ella Fitzgerald & Louis Armstrong" }, { title: "Come Away With Me", artist: "Norah Jones" },
  ],
  fresh: [
    { title: "Here Comes the Sun", artist: "The Beatles" }, { title: "Riptide", artist: "Vance Joy" }, { title: "Electric Feel", artist: "MGMT" },
    { title: "Island in the Sun", artist: "Weezer" }, { title: "Budapest", artist: "George Ezra" }, { title: "Send Me On My Way", artist: "Rusted Root" },
    { title: "Sunflower", artist: "Post Malone & Swae Lee" }, { title: "Good Day Sunshine", artist: "The Beatles" },
  ],
};

const CARE_ITEMS: Record<string, { emoji: string; title: string; message: string }[]> = {
  getwell: [
    { emoji: "🍲", title: "A bowl of soup", message: "Imaginary, but made with real love. Eat something warm today." },
    { emoji: "🍵", title: "Honey & lemon tea", message: "Sip slowly. Nap often." },
    { emoji: "🧸", title: "A cuddle buddy", message: "Stand-in for me until I can visit." },
    { emoji: "🛌", title: "A permission slip", message: "You're officially excused from everything. Rest." },
  ],
  missyou: [
    { emoji: "📸", title: "A photo of us", message: "So you don't forget my face." },
    { emoji: "📞", title: "A call voucher", message: "One long phone call, any time zone." },
    { emoji: "🧦", title: "Fuzzy socks", message: "A hug for your feet." },
  ],
  default: [
    { emoji: "🍵", title: "A cup of tea", message: "Put the kettle on and take five minutes for yourself." },
    { emoji: "🕯️", title: "A cozy candle", message: "Smells like a quiet evening." },
    { emoji: "🍫", title: "Chocolate", message: "Emergency supply. No sharing required." },
    { emoji: "🧦", title: "Fuzzy socks", message: "For maximum couch comfort." },
    { emoji: "🌻", title: "A sunflower", message: "To remind you to turn toward the light." },
    { emoji: "🎧", title: "A playlist", message: "Twenty songs that sound like a good day." },
  ],
};

const QUOTES: Record<string, string[]> = {
  cozy: ["Home is wherever you are.", "Stay a while, read a little more."],
  dreamy: ["Not all who wander are lost.", "Keep your head in the clouds and your heart in a book."],
  playful: ["Just one more chapter…", "Reading: because real life is overrated."],
  romantic: ["You are my favorite story.", "Whatever our souls are made of, yours and mine are the same."],
  elegant: ["A reader lives a thousand lives.", "So many books, so little time."],
  fresh: ["Bloom where you are planted.", "Every page a new beginning."],
};

const FOODS = /\b(cookies?|cake|pie|soup|pasta|curry|bread|pancakes?|brownies?|muffins?|lasagna|dumplings?|tacos?|stew|chai|biscuits?|scones?|banana bread|risotto|dal|biryani)\b/i;

const NOTE_TINTS = ["#fff3a8", "#ffd6e0", "#d4f0e2", "#dbe9ff", "#eadcff", "#ffe2c7"];
const FRIENDS = ["Alex", "Sam", "Jules", "Riya", "Theo", "Mina"];
const FRIEND_NOTES = [
  "You made every day better. Thank you for everything!",
  "Never forget: you're the best of us. ♡",
  "Can't wait to see what you do next!",
  "So many good memories. Here's to more.",
  "You deserve all the good things coming your way.",
];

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
  const { occ, occKey, vibe, vibeKey, memories, interest, scenes } = readBrief(brief);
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
    case "postcard": {
      const place = brief.idea.match(/\b(?:in|to|from|at)\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/)?.[1] ?? pick(["somewhere lovely", "far away", "the seaside", "my corner of the world"]);
      const msg = [`Hi ${to}!`, opener, memoryLine || interestLine || pick(occ.middle), wish].filter(Boolean).join("\n\n");
      gift.title = `Greetings from ${place}`;
      gift.pages = [
        page([
          scenePhoto(0, { x: 50, y: 50, w: 100, frame: "wide", rot: 0 }),
          textEl({ text: `Greetings from\n${place}`, x: 30, y: 80, w: 52, size: 5.2, color: "#ffffff", font: "dancing" }),
          stickerEl(stickers[0], { x: 88, y: 16, w: 9, rot: 10 }),
        ]),
        page([
          textEl({ text: msg, x: 26, y: 48, w: 44, size: msg.length > 260 ? 2.4 : 2.9, align: "left", font: vibe.bodyFont }),
          textEl({ text: `${closing} ${from}`, x: 26, y: 90, w: 44, size: 3, align: "left", font: vibe.font }),
          textEl({ text: `To: ${to}`, x: 76, y: 58, w: 38, size: 4, align: "left", font: vibe.font }),
        ]),
      ];
      gift.postcard = { stamp: sceneEmojis[0] ?? "🌷", place };
      break;
    }
    case "recipe": {
      const food = brief.idea.match(FOODS)?.[1];
      const owner = brief.idea.match(/\b(grandma|nana|nani|mom|mum|dad|aunt\w*|granny)'?s?\b/i)?.[1];
      if (food) {
        const dish = `${owner ? owner[0].toUpperCase() + owner.slice(1).toLowerCase() + "'s " : ""}${food.toLowerCase()}`;
        gift.title = `${dish[0].toUpperCase()}${dish.slice(1)}`;
        gift.recipe = {
          dish: gift.title,
          emoji: sceneEmojis.find((e) => /🍰|🍕|🍣|🍦/.test(e)) ?? "🥧",
          serves: "everyone at the table",
          time: "about an hour",
          ingredients: ["2 cups flour", "1 cup butter", "¾ cup sugar", "2 eggs", "1 tsp vanilla", `a handful of ${interest || "good memories"}`],
          steps: ["Mix the dry things, then the wet things.", "Bring them together gently. Don't rush it.", "Bake until golden and the kitchen smells like home.", `Share with ${to}, still warm.`],
          note: memoryLine || wish,
          font: vibe.bodyFont,
        };
      } else {
        const what = pick(["a perfect day", "a happy heart", `a ${pick(["happy", "cozy", "sunny"])} year`, "the best friendship"]);
        gift.title = `Recipe for ${what}`;
        gift.recipe = {
          dish: gift.title,
          emoji: pick(["🥧", "🍰", "🧁", "🍪"]),
          serves: `${to}, and anyone lucky enough to be nearby`,
          time: "a lifetime",
          ingredients: shuffle([
            "2 cups of laughter", "1 cup of patience", "a generous pinch of silliness", interest ? `a big scoop of ${interest}` : "a spoonful of sunshine",
            "3 tbsp of good coffee", "a dash of adventure", memories[0] ? `1 memory: ${memories[0].replace(/[.!]$/, "").toLowerCase()}` : "1 inside joke, well aged",
          ]).slice(0, 6),
          steps: ["Preheat your heart to warm.", "Stir in the laughter until it overflows.", "Fold in the adventure gently, then add a little more.", wish],
          note: `${closing} ${from}`,
          font: vibe.bodyFont,
        };
      }
      break;
    }
    case "bookmark": {
      const quote = pick(QUOTES[vibeKey] ?? QUOTES.cozy);
      gift.title = `A bookmark for ${to}`;
      gift.pages = [
        page([
          stickerEl(stickers[0], { x: 50, y: 11, w: 42 }),
          textEl({ text: quote, x: 50, y: 45, w: 84, size: 11, font: vibe.font }),
          stickerEl("✨", { x: 22, y: 66, w: 18, rot: -10 }),
          textEl({ text: `for ${to}\n♡ ${from}`, x: 50, y: 86, w: 84, size: 9, font: vibe.bodyFont }),
        ]),
      ];
      gift.bookmark = { tassel: vibe.ribbon === "#ffffff" ? "#9fc8f2" : vibe.ribbon };
      break;
    }
    case "papercraft": {
      const shape: NonNullable<Gift["papercraft"]>["shape"] =
        vibeKey === "playful" ? "popup" : occKey === "anniversary" || occKey === "wedding" || vibeKey === "romantic" ? "heart" : occKey === "farewell" || /travel|trip/.test(brief.idea) ? "boat" : occKey === "birthday" || occKey === "graduation" || occKey === "congrats" ? "star" : "crane";
      gift.title = `${{ crane: "A paper crane", heart: "A folded heart", star: "A paper star", boat: "A paper boat", popup: "A pop-up card" }[shape]} for ${to}`;
      const msg = [opener, memoryLine || wish].filter(Boolean).join("\n\n");
      gift.pages = [
        page([
          textEl({ text: fill(pick(occ.cover)), x: 50, y: 18, w: 84, size: 8, font: vibe.font }),
          textEl({ text: msg, x: 50, y: 54, w: 80, size: msg.length > 200 ? 4.2 : 5, font: vibe.bodyFont }),
          stickerEl(stickers[0], { x: 16, y: 86, w: 14, rot: -10 }),
          stickerEl(stickers[1], { x: 84, y: 86, w: 12, rot: 10 }),
          textEl({ text: `${closing} ${from}`, x: 50, y: 88, w: 50, size: 4.6, font: vibe.font }),
        ]),
      ];
      gift.papercraft = { shape, paper: pick(["#f4a6b8", "#ffb98a", "#f6c453", "#94d3b4", "#9fc8f2", "#bfaaf2"]) };
      break;
    }
    case "puzzle": {
      gift.title = `A puzzle for ${to}`;
      gift.pages = [
        page([
          scenePhoto(0, { x: 30, y: 30, w: 46, frame: "plain", rot: -4 }),
          scenePhoto(1, { x: 72, y: 34, w: 40, frame: "plain", rot: 5 }),
          tapeEl(pick(TAPES), { x: 50, y: 8, w: 22, rot: -4 }),
          textEl({ text: fill(pick(occ.cover)), x: 50, y: 72, w: 88, size: 8, font: vibe.font }),
          textEl({ text: wish, x: 50, y: 88, w: 84, size: 4.4, font: vibe.bodyFont }),
          stickerEl(stickers[0], { x: 10, y: 62, w: 12, rot: -10 }),
          stickerEl(stickers[1], { x: 90, y: 64, w: 11, rot: 12 }),
        ]),
      ];
      gift.puzzle = { grid: /hard|challenge|tricky/i.test(brief.idea) ? 4 : 3 };
      break;
    }
    case "capsule": {
      const m = brief.idea.match(/in (\d+|a|one|two|five|ten) (day|week|month|year)s?/i);
      const words: Record<string, number> = { a: 1, one: 1, two: 2, five: 5, ten: 10 };
      const n = m ? Number(m[1]) || words[m[1].toLowerCase()] || 1 : occKey === "newbaby" ? 18 : 1;
      const unit = m ? m[2].toLowerCase() : "year";
      const ms = { day: 86400000, week: 7 * 86400000, month: 30 * 86400000, year: 365 * 86400000 }[unit as "day"] * n;
      gift.title = occKey === "newbaby" ? `For ${to}, at 18` : `Open in ${n} ${unit}${n > 1 ? "s" : ""}`;
      const body = [opener, memoryLine || pick(occ.middle), interest ? `I wonder if you still love ${interest}. I hope so.` : "I wonder what's changed, and what hasn't.", wish].filter(Boolean).join("\n\n");
      gift.pages = [
        page([
          textEl({ text: `Dear future ${to},`, x: 50, y: 9, w: 84, size: 7, font: vibe.font }),
          textEl({ text: body, x: 50, y: 46, w: 84, size: body.length > 360 ? 3.6 : 4.2, align: "left", font: vibe.bodyFont }),
          scenePhoto(0, { x: 24, y: 84, w: 26, rot: -6 }),
          textEl({ text: `${closing}\n${from}, back in ${new Date().getFullYear()}`, x: 68, y: 86, w: 52, size: 4.4, align: "right", font: vibe.font }),
        ]),
      ];
      gift.capsule = { unlockAt: Date.now() + ms, teaser: `${from === "me" ? "Someone" : from} sealed this for you in ${new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })}.` };
      gift.palette = vibeKey === "dreamy" || vibeKey === "elegant" ? "night" : vibe.palette;
      break;
    }
    case "coupons": {
      const matched = COUPON_IDEAS.filter((c) => c.re?.test(brief.idea));
      const generic = shuffle(COUPON_IDEAS.filter((c) => !c.re));
      const chosen = [...matched, ...generic].slice(0, 6);
      gift.title = `Coupons for ${to}`;
      gift.coupons = { color: pick(["#f4a6b8", "#ffb98a", "#f6c453", "#94d3b4", "#9fc8f2", "#bfaaf2"]), items: chosen.map((c) => ({ id: uid(), emoji: c.emoji, title: c.title, detail: c.detail })) };
      break;
    }
    case "jar": {
      const own = [opener, memoryLine, interestLine, pick(occ.middle), ...memories.slice(1).map((m) => `Remember? ${m}`), wish].filter(Boolean);
      const notes = [...own, ...shuffle(REASONS)].slice(0, 12);
      gift.title = vibeKey === "romantic" ? `Reasons I love you, ${to}` : `A jar of notes for ${to}`;
      gift.jar = {
        label: vibeKey === "romantic" ? "Reasons I love you" : occKey === "getwell" ? "Open when you need a lift" : occKey === "missyou" || occKey === "farewell" ? "Open when you miss me" : "Open when you need a smile",
        lid: pick(["#d7b48a", "#e85d75", "#bfaaf2", "#94d3b4", "#f6c453"]),
        notes: notes.map((text) => ({ id: uid(), text })),
      };
      break;
    }
    case "mixtape": {
      const songs = shuffle(SONGS[vibeKey] ?? SONGS.cozy).slice(0, 7);
      gift.title = `A mixtape for ${to}`;
      gift.mixtape = {
        label: pick([`songs for ${to}`, `${to}'s mix`, "press play ♡", `for ${to}, side A`]),
        shell: pick(["#f4a6b8", "#bfaaf2", "#94d3b4", "#9fc8f2", "#f6c453"]),
        note: [opener, wish].join(" "),
        tracks: songs.map((s) => ({ id: uid(), ...s, url: `https://open.spotify.com/search/${encodeURIComponent(`${s.title} ${s.artist}`)}` })),
      };
      break;
    }
    case "bracelet": {
      const threadSets: Record<string, string[]> = {
        cozy: ["#cf9a6b", "#f6c453", "#e85d75", "#fdfaf3"], dreamy: ["#bfaaf2", "#f4a6b8", "#9fc8f2", "#ffffff"], playful: ["#f4a6b8", "#f6c453", "#94d3b4", "#9fc8f2"],
        romantic: ["#e85d75", "#f4a6b8", "#ffffff", "#bfaaf2"], elegant: ["#2e4a66", "#9fc8f2", "#ffffff", "#c0c0c8"], fresh: ["#94d3b4", "#2f6b55", "#f6c453", "#ffffff"],
      };
      const beads = (brief.to.trim() || "BFF").toUpperCase().replace(/[^A-Z0-9 ♡]/g, "").slice(0, 10) || "BFF";
      gift.title = `A bracelet for ${to}`;
      gift.bracelet = {
        threads: threadSets[vibeKey] ?? threadSets.playful,
        pattern: pick(["chevron", "stripes", "diamond", "candy"] as const),
        beads,
        charm: pick(["💖", "⭐", "🌙", "🍀", "🦋", "🌸"]),
        note: [opener, wish].join(" "),
      };
      break;
    }
    case "wall": {
      gift.title = `For ${to}, from all of us`;
      const first = { id: uid(), author: from, text: [opener, memoryLine].filter(Boolean).join(" "), color: NOTE_TINTS[0], emoji: stickers[0], rot: -3 };
      const friends = shuffle(FRIENDS).slice(0, 4).map((author, i) => ({
        id: uid(), author, text: fill(FRIEND_NOTES[(i + Math.floor(r() * 5)) % FRIEND_NOTES.length]), color: NOTE_TINTS[(i + 1) % NOTE_TINTS.length], emoji: stickers[(i + 1) % stickers.length], rot: Math.round((r() - 0.5) * 10),
      }));
      gift.wall = { heading: fill(pick(occ.cover)), board: vibeKey === "dreamy" || vibeKey === "romantic" ? "felt" : vibeKey === "elegant" ? "paper" : "cork", notes: [first, ...friends] };
      break;
    }
    case "carepackage": {
      const core = CARE_ITEMS[occKey] ?? CARE_ITEMS.default;
      const extras = shuffle(CARE_ITEMS.default).filter((d) => !core.some((b) => b.title === d.title));
      const items = [...core, ...extras].slice(0, 5).map((it) => ({ id: uid(), ...it }));
      items.push({ id: uid(), emoji: "💌", title: "A note from me", message: [opener, wish].join(" ") });
      gift.title = `A care package for ${to}`;
      gift.carepackage = { box: pick(["#d7b48a", "#f7b8c8", "#cbb7f5", "#b5e0cb"]), label: occKey === "getwell" ? "Get well soon" : `For ${to}`, items };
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
  postcard: { to: "Lena", from: "Kai", occasion: "Miss you", vibe: "Fresh", idea: "Sending love from Lisbon. Remember when we ate custard tarts on the tram." },
  recipe: { to: "Ava", from: "Nana", occasion: "Just because", vibe: "Cozy", idea: "Grandma's famous banana bread, the one we baked every Sunday together." },
  bookmark: { to: "Theo", from: "Iris", occasion: "Just because", vibe: "Dreamy", idea: "He reads every night before bed and loves fantasy books." },
  coupons: { to: "Dan", from: "Mia", occasion: "Anniversary", vibe: "Playful", idea: "He loves coffee and movie nights. Pizza Fridays forever." },
  jar: { to: "Noor", from: "Zara", occasion: "Just because", vibe: "Romantic", idea: "She loves sunsets and old films. Remember our first trip to the coast together. We always sing in the car." },
  mixtape: { to: "Rosa", from: "Ben", occasion: "Birthday", vibe: "Dreamy", idea: "She loves stargazing and late-night drives. Remember the concert in the rain." },
  bracelet: { to: "Lily", from: "Em", occasion: "Just because", vibe: "Playful", idea: "Best friends since third grade. We always matched everything." },
  papercraft: { to: "Hana", from: "Yuki", occasion: "Get well", vibe: "Elegant", idea: "Folding a thousand cranes for you. Get better soon." },
  puzzle: { to: "Sam", from: "Alex", occasion: "Birthday", vibe: "Playful", idea: "Surprise! We're going camping for your birthday. He loves stars and hiking." },
  wall: { to: "Ms. Patel", from: "Class of 2025", occasion: "Thank you", vibe: "Cozy", idea: "Our favorite teacher is retiring. She always read to us after lunch." },
  carepackage: { to: "Omar", from: "Lina", occasion: "Get well", vibe: "Cozy", idea: "He's stuck at home with the flu. He loves tea and bad movies." },
  capsule: { to: "Mira", from: "Mom", occasion: "Graduation", vibe: "Dreamy", idea: "Open this in 5 years. Remember when you cried on your first day of school." },
};
