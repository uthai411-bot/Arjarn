// Botopia — the avatar's look and everything the Style Studio (Avatar Studio) offers.
//
// One place for the style ids, so the save, the 3D avatar and the play-together server all agree.
// Only relative and type imports: the play-together server (wrangler) and the verify script (Node)
// load this file too.
//
// A look is small on purpose: a handful of "#rrggbb" colours and short style ids (never shapes), so
// it travels to every tablet in a room and each tablet draws it the same way. cleanLook() is the one
// gate: unknown fields are dropped, unknown ids become the default, and looks from older saves get
// the newer fields filled in.
//
// Fair by design: lots of things are free from day one; the rest is bought with Bits earned by
// playing, or earned by a skill, a badge or the family's team stars. Nothing costs real money,
// nothing is random to buy, nothing is time-limited.

import type { SkillId } from "./skills.ts";

export const HATS = [
  "none", "helmet", "cap", "beanie", "phones", "antenna", "visor", "crown",
  "sunhat", "wizard", "chef", "astro", "party", "tophat", "beret", "bucket", "ranch", "captain", "knight", "dino", "grad", "bandana",
] as const;
export const HAIR_STYLES = [
  "short", "buzz", "spiky", "long", "bun", "curly", "mohawk",
  "bob", "pixie", "sidepart", "bangs", "shoulder", "messy", "bowl", "quiff", "flicks",
  "pony", "highpony", "sidepony", "pigtails", "braid", "twinbraids", "braidcrown", "braidbun",
  "spacebuns", "afropuffs", "afro", "curlylong", "wavy", "twists", "rows", "halfup", "superlong",
] as const;
export const HAIR_FX = ["none", "shiny", "tips", "streak", "glitter", "rainbow"] as const;
export const CLIPS = ["none", "stars", "hearts", "bows", "bigbow", "flowers", "butterflies", "pearls", "moons", "bolts", "rainbows", "cherries"] as const;
export const BANDS = ["none", "band", "bowband", "flowercrown", "tiara", "catears", "bunnyears", "bearears", "foxears", "sweatband", "boppers", "halo", "unicorn"] as const;
/** Mouths and expressions (the eyes are eyeStyle). Old saves may still say freckles/glasses/stars/shades: see cleanLook. */
export const FACES = ["smile", "grin", "open", "tongue", "cat", "laugh", "smirk", "calm", "sleepy", "toothy"] as const;
export const EYE_STYLES = ["dots", "round", "sparkle", "lashes", "happy", "sleepy", "wink", "stars", "hearts", "anime", "robot"] as const;
export const GLASSES = ["none", "round", "shades", "square", "pointy", "starshades", "heartshades", "goggles", "sporty", "threed", "safety"] as const;
export const STICKERS = ["none", "freckles", "blush", "glitter", "stars", "hearts", "flower", "rainbow", "bolt", "whiskers", "tiger", "butterfly", "moon", "plaster"] as const;
export const EARS = ["none", "studs", "hoops", "stars", "hearts", "cherries", "moons", "pearls", "flowers", "bolts"] as const;
export const NECKS = ["none", "beads", "heart", "star", "pearls", "bowtie", "tie", "medal", "garland", "shells", "bandana", "whistle", "bell", "sash"] as const;
export const WRISTS = ["none", "watch", "smartwatch", "friendship", "beads", "bangles", "sweatband", "starband", "showband"] as const;
export const TOPS = [
  "tee", "hoodie", "overalls", "jacket", "jersey", "labcoat", "armor",
  "teestar", "teeheart", "teerocket", "teerobot", "teerainbow", "teedino", "teecat", "teeball", "teebolt", "teestripe",
  "polo", "sweater", "cardigan", "puffer", "raincoat", "vest", "gi", "apron", "scrubs",
  "dress", "partydress", "tutu", "gown", "pinafore",
  "suit", "school", "spacesuit", "hero", "thai",
  "doctorcoat",
] as const;
/** The cloth of the top: patterns, shine and a two-colour fade. */
export const FABRICS = ["plain", "stripes", "dots", "stars", "hearts", "checks", "shiny", "glitter", "ombre"] as const;
export const BOTTOMS = ["pants", "shorts", "skirt", "jeans", "leggings", "tutu", "pleated", "longskirt", "cargo", "sweats", "sportshorts", "wrap", "fisher"] as const;
export const SHOE_STYLES = ["trainers", "boots", "sandals", "hightops", "rainboots", "flats", "skates", "slippers", "lightup", "studs"] as const;
export const BACKS = ["none", "scarf", "backpack", "cape", "wings", "jetpack", "fairy", "butterfly", "dragon", "bunnypack", "guitar", "skateboard", "bigbow", "cattail", "dinotail", "shell"] as const;
export const HELD = ["none", "wrench", "book", "balloon", "wand", "brush", "mic", "flowers", "icecream", "tablet", "ball", "telescope", "lantern", "teddy", "umbrella", "flag", "magnifier", "doctorkit"] as const;
export const PETS = ["none", "cat", "dog", "robo", "bird", "bunny", "turtle", "hamster", "owl", "fish", "dragon"] as const;

export type Hat = (typeof HATS)[number];
export type HairStyle = (typeof HAIR_STYLES)[number];
export type HairFx = (typeof HAIR_FX)[number];
export type Clip = (typeof CLIPS)[number];
export type Band = (typeof BANDS)[number];
export type Face = (typeof FACES)[number];
export type EyeStyle = (typeof EYE_STYLES)[number];
export type Glasses = (typeof GLASSES)[number];
export type Sticker = (typeof STICKERS)[number];
export type Ears = (typeof EARS)[number];
export type Neck = (typeof NECKS)[number];
export type Wrist = (typeof WRISTS)[number];
export type Top = (typeof TOPS)[number];
export type Fabric = (typeof FABRICS)[number];
export type Bottom = (typeof BOTTOMS)[number];
export type ShoeStyle = (typeof SHOE_STYLES)[number];
export type Back = (typeof BACKS)[number];
export type Held = (typeof HELD)[number];
export type Pet = (typeof PETS)[number];

/**
 * Colours are "#rrggbb"; styles are ids from the lists above. Everything after `eyes` is newer, so
 * optional in old saves (cleanLook fills it in).
 */
export interface Look {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  hat: string;
  /** Nano the robot's paint and eye glow */
  nano: string;
  eyes: string;
  hairStyle?: string;
  face?: string;
  top?: string;
  bottom?: string;
  shoes?: string;
  back?: string;
  held?: string;
  /** the avatar's own eyes: style and colour */
  eyeStyle?: string;
  iris?: string;
  /** second hair colour (tips, streaks) */
  hair2?: string;
  hairFx?: string;
  clip?: string;
  band?: string;
  glasses?: string;
  sticker?: string;
  ears?: string;
  neck?: string;
  wrist?: string;
  fabric?: string;
  shoeStyle?: string;
  pet?: string;
  /** colour of clips, headbands, jewellery and some extras */
  acc?: string;
}

export const DEFAULT_LOOK: Required<Look> = {
  skin: "#f1c27d",
  hair: "#3b2a20",
  shirt: "#ff8a1f",
  pants: "#2f5fb8",
  hat: "helmet",
  nano: "#d8e4ef",
  eyes: "#26e6ff",
  hairStyle: "short",
  face: "smile",
  top: "tee",
  bottom: "pants",
  shoes: "#2b2f36",
  back: "none",
  held: "none",
  eyeStyle: "dots",
  iris: "#6b4226",
  hair2: "#ff6fb5",
  hairFx: "none",
  clip: "none",
  band: "none",
  glasses: "none",
  sticker: "none",
  ears: "none",
  neck: "none",
  wrist: "none",
  fabric: "plain",
  shoeStyle: "trainers",
  pet: "none",
  acc: "#ff5ca8",
};

const HEX = /^#[0-9a-f]{6}$/i;
export const COLOURS = ["skin", "hair", "shirt", "pants", "nano", "eyes", "shoes", "iris", "hair2", "acc"] as const;
/** Which id list each style field must come from. */
export const STYLE_LISTS = {
  hat: HATS,
  hairStyle: HAIR_STYLES,
  face: FACES,
  top: TOPS,
  bottom: BOTTOMS,
  back: BACKS,
  held: HELD,
  eyeStyle: EYE_STYLES,
  hairFx: HAIR_FX,
  clip: CLIPS,
  band: BANDS,
  glasses: GLASSES,
  sticker: STICKERS,
  ears: EARS,
  neck: NECKS,
  wrist: WRISTS,
  fabric: FABRICS,
  shoeStyle: SHOE_STYLES,
  pet: PETS,
} as const;

/**
 * Older looks had glasses, freckles and star eyes as "faces". They become the matching new parts, so
 * an old save (or an older tablet in a room) still shows what the child picked.
 */
const OLD_FACES: Record<string, { face: Face } & Partial<Record<"glasses" | "sticker" | "eyeStyle", string>>> = {
  freckles: { face: "smile", sticker: "freckles" },
  glasses: { face: "smile", glasses: "round" },
  stars: { face: "open", eyeStyle: "stars" },
  shades: { face: "smirk", glasses: "shades" },
  sleepy: { face: "sleepy", eyeStyle: "sleepy" },
};
/** Shop ids that were renamed when faces were split up: a child keeps what they bought. */
export const RENAMED_ITEMS: Record<string, string> = {
  "face-freckles": "sticker-freckles",
  "face-glasses": "glasses-round",
  "face-stars": "eyestyle-stars",
  "face-shades": "glasses-shades",
};

/** A complete, safe look: unknown fields are dropped, anything odd becomes the default. */
export function cleanLook(raw: unknown): Required<Look> {
  const l = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_LOOK };
  for (const k of COLOURS) {
    const v = l[k];
    if (typeof v === "string" && HEX.test(v)) out[k] = v;
  }
  for (const [k, list] of Object.entries(STYLE_LISTS) as Array<[keyof typeof STYLE_LISTS, readonly string[]]>) {
    const v = l[k];
    if (typeof v === "string" && list.includes(v)) out[k] = v;
  }
  // an old face id: split it into the new parts (only fields the old look didn't set itself)
  const old = typeof l.face === "string" && Object.hasOwn(OLD_FACES, l.face) ? OLD_FACES[l.face] : null;
  if (old && l.eyeStyle === undefined) {
    out.face = old.face;
    for (const k of ["glasses", "sticker", "eyeStyle"] as const) if (old[k] && l[k] === undefined) out[k] = old[k];
  }
  return out;
}

// ---------------------------------------------------------------- the shop

/** Every shop kind is the Look field it changes. */
export type StyleKind = keyof typeof STYLE_LISTS;
export type ColourKind = Exclude<(typeof COLOURS)[number], "skin">;
export type ShopKind = StyleKind | ColourKind;
export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: string;
  price: number;
  value: string;
  /** a small picture for the item card (colours show a swatch instead) */
  icon?: string;
  /** earned by skill, never bought: unlocks when this skill reaches pct % */
  skill?: { id: SkillId; pct: number };
  /** earned by the whole family together: unlocks at this many team stars */
  team?: number;
  /** earned with a badge, never bought */
  badge?: string;
  /** a sparkly or glowing colour (shown with a shine on the swatch) */
  shiny?: boolean;
}

type Row = readonly [value: string, name: string, price: number, icon: string, badge?: string];
const styles = (kind: StyleKind, prefix: string, rows: Row[]): ShopItem[] =>
  rows.map(([value, name, price, icon, badge]) => ({ id: `${prefix}-${value}`, kind, name, price, value, icon, ...(badge ? { badge } : {}) }));
type CRow = readonly [name: string, value: string, price: number];
const colours = (kind: ColourKind, prefix: string, suffix: string, rows: CRow[]): ShopItem[] =>
  rows.map(([n, v, p]) => ({ id: `${prefix}-${n}`, kind, name: suffix ? `${n} ${suffix}` : n, price: p, value: v }));

// Prices follow one curve: free starter set, cheap 15-60 Bits, mid 80-160, special 200-400.
export const SHOP: ShopItem[] = [
  // ---- hair: the biggest wardrobe of all
  ...styles("hairStyle", "hairdo", [
    ["short", "Short", 0, "💇"],
    ["buzz", "Buzz cut", 0, "🪒"],
    ["bob", "Bob", 0, "👧"],
    ["sidepart", "Side part", 0, "👦"],
    ["bangs", "Long with bangs", 0, "👩"],
    ["shoulder", "Shoulder length", 0, "💁"],
    ["messy", "Messy", 0, "🌪️"],
    ["pony", "Ponytail", 0, "🎀"],
    ["pigtails", "Pigtails", 0, "🎈"],
    ["spiky", "Spiky", 30, "⚡"],
    ["long", "Long", 40, "🌊"],
    ["bun", "Top bun", 40, "🍡"],
    ["curly", "Curly", 60, "🌀"],
    ["mohawk", "Mohawk", 120, "🦔"],
    ["pixie", "Pixie cut", 20, "🧚"],
    ["bowl", "Bowl cut", 20, "🥣"],
    ["quiff", "Quiff", 30, "🏄"],
    ["flicks", "Flicky bob", 40, "✨"],
    ["highpony", "High ponytail", 30, "🏐"],
    ["sidepony", "Side ponytail", 40, "🌈"],
    ["braid", "Long braid", 40, "🪢"],
    ["twinbraids", "Two braids", 50, "🥨"],
    ["braidcrown", "Braid crown", 120, "👑"],
    ["braidbun", "Braided bun", 80, "🧁"],
    ["spacebuns", "Space buns", 60, "🪐"],
    ["afropuffs", "Afro puffs", 40, "☁️"],
    ["afro", "Big afro", 50, "🌳"],
    ["curlylong", "Long curls", 60, "🌸"],
    ["wavy", "Wavy", 40, "〰️"],
    ["twists", "Twists", 60, "🧶"],
    ["rows", "Neat rows", 50, "🌾"],
    ["halfup", "Half up", 50, "🌙"],
    ["superlong", "Extra long", 80, "🧜"],
  ]),
  ...colours("hair", "hair", "hair", [
    ["Brown", "#3b2a20", 0],
    ["Black", "#151515", 0],
    ["Dark brown", "#4a2c1a", 0],
    ["Light brown", "#8a5a33", 0],
    ["Blonde", "#e2b84d", 0],
    ["Ginger", "#c8562a", 0],
    ["Silver", "#c9ced6", 20],
    ["Lilac", "#c7a6ff", 30],
    ["Peach", "#ffb994", 30],
    ["Baby blue", "#9fd3ff", 30],
    ["Bubblegum", "#ff9fd1", 30],
    ["Blue", "#3d7bff", 45],
    ["Pink", "#ff6fb5", 45],
    ["Purple", "#8e4fe0", 45],
    ["Mint", "#5fe0b5", 45],
    ["Sunny", "#ffd23f", 40],
    ["Fire red", "#e5383b", 45],
    ["Teal", "#13a3a0", 45],
  ]),
  ...styles("hairFx", "hairfx", [
    ["none", "Plain", 0, "🚫"],
    ["shiny", "Shiny", 0, "✨"],
    ["tips", "Dip-dye tips", 40, "🖌️"],
    ["streak", "Colour streak", 40, "💜"],
    ["glitter", "Glitter hair", 80, "🌟"],
    ["rainbow", "Rainbow tips", 150, "🌈"],
  ]),
  ...colours("hair2", "tips", "tips", [
    ["Pink", "#ff6fb5", 0],
    ["Blue", "#3d7bff", 0],
    ["Purple", "#8e4fe0", 0],
    ["Mint", "#5fe0b5", 0],
    ["Gold", "#ffc928", 20],
    ["Red", "#e5383b", 20],
    ["White", "#f7f7fb", 20],
    ["Lilac", "#c7a6ff", 20],
    ["Peach", "#ffb994", 20],
    ["Teal", "#13a3a0", 20],
  ]),

  // ---- hair bits: clips and headbands (both can be worn at once, with a hat too)
  ...styles("clip", "clip", [
    ["none", "No clips", 0, "🚫"],
    ["stars", "Star clips", 0, "⭐"],
    ["hearts", "Heart clips", 0, "💗"],
    ["bows", "Little bows", 20, "🎀"],
    ["bigbow", "Big bow", 40, "🎁"],
    ["flowers", "Flower clips", 30, "🌼"],
    ["butterflies", "Butterfly clips", 50, "🦋"],
    ["pearls", "Pearl pins", 40, "🫧"],
    ["moons", "Moon clips", 40, "🌙"],
    ["bolts", "Lightning clips", 30, "⚡"],
    ["rainbows", "Rainbow clips", 0, "🌈", "daily-doer"],
    ["cherries", "Cherry bobbles", 30, "🍒"],
  ]),
  ...styles("band", "band", [
    ["none", "No headband", 0, "🚫"],
    ["band", "Headband", 0, "➰"],
    ["bowband", "Bow headband", 30, "🎀"],
    ["flowercrown", "Flower crown", 80, "💐"],
    ["tiara", "Tiara", 120, "👸"],
    ["catears", "Cat ears", 60, "🐱"],
    ["bunnyears", "Bunny ears", 60, "🐰"],
    ["bearears", "Bear ears", 50, "🐻"],
    ["foxears", "Fox ears", 60, "🦊"],
    ["sweatband", "Sweatband", 20, "🏃"],
    ["boppers", "Star boppers", 50, "🌟"],
    ["halo", "Glow halo", 0, "😇", "perfect-isle"],
    ["unicorn", "Unicorn horn", 160, "🦄"],
  ]),
  ...colours("acc", "acc", "", [
    ["Pink", "#ff5ca8", 0],
    ["Red", "#e5383b", 0],
    ["Yellow", "#ffd23f", 0],
    ["Sky", "#29a8e8", 0],
    ["White", "#f7f7fb", 0],
    ["Purple", "#8e4fe0", 0],
    ["Mint", "#5fe0b5", 20],
    ["Lilac", "#c7a6ff", 20],
    ["Peach", "#ffb994", 20],
    ["Orange", "#ff8a1f", 20],
    ["Black", "#26292e", 20],
    ["Teal", "#13a3a0", 20],
    ["Gold", "#ffc928", 30],
    ["Silver", "#c9d3dc", 30],
    ["Rose gold", "#e8a598", 40],
  ]),

  // ---- hats
  ...styles("hat", "hat", [
    ["helmet", "Safety helmet", 0, "⛑️"],
    ["none", "No hat", 0, "🚫"],
    ["cap", "Coder cap", 0, "🧢"],
    ["beanie", "Cosy beanie", 50, "🧶"],
    ["phones", "Headphones", 70, "🎧"],
    ["antenna", "Antenna hat", 90, "📡"],
    ["visor", "VR visor", 140, "🥽"],
    ["crown", "Inventor crown", 260, "👑"],
    ["sunhat", "Sun hat", 40, "👒"],
    ["wizard", "Wizard hat", 0, "🧙", "python-pro"],
    ["chef", "Chef hat", 60, "👨‍🍳"],
    ["astro", "Space helmet", 0, "🧑‍🚀", "sky-runner"],
    ["party", "Party hat", 30, "🥳"],
    ["tophat", "Top hat", 80, "🎩"],
    ["beret", "Artist beret", 40, "🎨"],
    ["bucket", "Bucket hat", 30, "🪣"],
    ["ranch", "Ranch hat", 60, "🤠"],
    ["captain", "Captain hat", 70, "⚓"],
    ["knight", "Knight helmet", 0, "🛡️", "rival-buster"],
    ["dino", "Dino hood", 100, "🦖"],
    ["grad", "Graduation cap", 0, "🎓", "botopia-master"],
    ["bandana", "Bandana", 30, "🏴‍☠️"],
  ]),

  // ---- face: eyes, mouth, stickers
  ...styles("eyeStyle", "eyestyle", [
    ["dots", "Dot eyes", 0, "👀"],
    ["round", "Bright eyes", 0, "👁️"],
    ["sparkle", "Sparkly eyes", 0, "✨"],
    ["lashes", "Lash eyes", 0, "🦋"],
    ["happy", "Happy eyes", 0, "😊"],
    ["sleepy", "Sleepy eyes", 25, "😴"],
    ["wink", "Wink", 20, "😉"],
    ["stars", "Star eyes", 120, "🤩"],
    ["hearts", "Heart eyes", 100, "😍"],
    ["anime", "Big shiny eyes", 60, "🥺"],
    ["robot", "Robot eyes", 60, "🤖"],
  ]),
  ...colours("iris", "iris", "eyes", [
    ["Brown", "#6b4226", 0],
    ["Dark", "#2b1d14", 0],
    ["Blue", "#2f7de0", 0],
    ["Green", "#3a9a4a", 0],
    ["Hazel", "#9a6b2f", 0],
    ["Grey", "#7a8794", 15],
    ["Violet", "#8e4fe0", 30],
    ["Pink", "#ff5ca8", 30],
    ["Teal", "#13a3a0", 30],
    ["Gold", "#e0a800", 40],
    ["Ruby", "#c2185b", 40],
  ]),
  ...styles("face", "face", [
    ["smile", "Smile", 0, "🙂"],
    ["grin", "Big grin", 0, "😁"],
    ["open", "Wow", 0, "😮"],
    ["calm", "Calm", 0, "😌"],
    ["cat", "Cat smile", 0, "😺"],
    ["tongue", "Silly", 20, "😛"],
    ["laugh", "Big laugh", 30, "😆"],
    ["smirk", "Cool smile", 30, "😏"],
    ["sleepy", "Yawn", 20, "🥱"],
    ["toothy", "Toothy grin", 30, "😬"],
  ]),
  ...styles("sticker", "sticker", [
    ["none", "No sticker", 0, "🚫"],
    ["blush", "Rosy cheeks", 0, "☺️"],
    ["stars", "Star stickers", 0, "⭐"],
    ["freckles", "Freckles", 20, "😊"],
    ["hearts", "Heart stickers", 30, "💕"],
    ["glitter", "Glitter cheeks", 40, "✨"],
    ["flower", "Flower sticker", 30, "🌸"],
    ["rainbow", "Rainbow sticker", 60, "🌈"],
    ["bolt", "Hero bolt", 40, "⚡"],
    ["whiskers", "Cat whiskers", 40, "🐱"],
    ["tiger", "Tiger stripes", 60, "🐯"],
    ["butterfly", "Butterfly paint", 80, "🦋"],
    ["moon", "Moon and star", 50, "🌙"],
    ["plaster", "Cute plaster", 15, "🩹"],
  ]),
  ...styles("glasses", "glasses", [
    ["none", "No glasses", 0, "🚫"],
    ["round", "Round glasses", 60, "🤓"],
    ["square", "Square glasses", 0, "👓"],
    ["pointy", "Pointy glasses", 60, "😺"],
    ["shades", "Cool shades", 150, "😎"],
    ["starshades", "Star shades", 100, "🌟"],
    ["heartshades", "Heart shades", 100, "💖"],
    ["sporty", "Sport shades", 80, "🏅"],
    ["threed", "3D glasses", 50, "🎬"],
    ["goggles", "Explorer goggles", 0, "🥽", "explorer"],
    // Dream Jobs City (jobs/badges.ts)
    ["safety", "Chemist safety goggles", 0, "🥽", "job-chemist-pro"],
  ]),

  // ---- jewellery
  ...styles("ears", "ears", [
    ["none", "No earrings", 0, "🚫"],
    ["studs", "Shiny studs", 0, "💠"],
    ["hoops", "Hoops", 30, "⭕"],
    ["stars", "Star earrings", 30, "⭐"],
    ["hearts", "Heart earrings", 30, "💗"],
    ["cherries", "Cherry earrings", 40, "🍒"],
    ["moons", "Moon earrings", 40, "🌙"],
    ["pearls", "Pearl drops", 50, "🫧"],
    ["flowers", "Flower earrings", 40, "🌼"],
    ["bolts", "Bolt earrings", 30, "⚡"],
  ]),
  ...styles("neck", "neck", [
    ["none", "Nothing", 0, "🚫"],
    ["beads", "Bead necklace", 0, "📿"],
    ["bowtie", "Bow tie", 0, "🎀"],
    ["tie", "Tie", 20, "👔"],
    ["heart", "Heart locket", 40, "💝"],
    ["star", "Star pendant", 40, "🌟"],
    ["pearls", "Pearl necklace", 80, "🦪"],
    ["garland", "Flower garland", 60, "💮"],
    ["shells", "Shell necklace", 40, "🐚"],
    ["bandana", "Neck bandana", 30, "🧣"],
    ["whistle", "Coach whistle", 30, "📣"],
    ["bell", "Bell ribbon", 40, "🔔"],
    ["medal", "Gold medal", 0, "🥇", "star-collector"],
    ["sash", "Runway sash", 0, "🎗️", "runway-star"],
  ]),
  ...styles("wrist", "wrist", [
    ["none", "Nothing", 0, "🚫"],
    ["friendship", "Friendship bands", 0, "🧵"],
    ["watch", "Watch", 20, "⌚"],
    ["beads", "Bead bracelet", 20, "📿"],
    ["sweatband", "Wristband", 20, "🏃"],
    ["starband", "Star bracelet", 40, "✴️"],
    ["bangles", "Gold bangles", 50, "💫"],
    ["smartwatch", "Smart watch", 60, "📟"],
    ["showband", "Catwalk band", 0, "💃", "catwalk"],
  ]),

  // ---- outfits
  ...styles("top", "top", [
    ["tee", "T-shirt", 0, "👕"],
    ["teestar", "Star tee", 0, "⭐"],
    ["teeheart", "Heart tee", 0, "💗"],
    ["teerobot", "Robot tee", 0, "🤖"],
    ["teestripe", "Stripy tee", 0, "🦓"],
    ["dress", "Sundress", 0, "👗"],
    ["school", "School uniform", 0, "🏫"],
    ["teerocket", "Rocket tee", 20, "🚀"],
    ["teeball", "Football tee", 20, "⚽"],
    ["teebolt", "Lightning tee", 20, "⚡"],
    ["teedino", "Dino tee", 30, "🦕"],
    ["teecat", "Cat tee", 30, "🐱"],
    ["teerainbow", "Rainbow tee", 40, "🌈"],
    ["polo", "Polo shirt", 20, "👔"],
    ["hoodie", "Hoodie", 60, "🧥"],
    ["overalls", "Overalls", 80, "👖"],
    ["jacket", "Zip jacket", 100, "🦺"],
    ["jersey", "Sports jersey", 140, "🎽"],
    ["sweater", "Cosy sweater", 40, "🧶"],
    ["cardigan", "Cardigan", 50, "🧷"],
    ["puffer", "Puffer jacket", 80, "☁️"],
    ["raincoat", "Raincoat", 60, "☔"],
    ["vest", "Basketball vest", 40, "🏀"],
    ["gi", "Karate suit", 100, "🥋"],
    ["apron", "Painter apron", 40, "🎨"],
    ["scrubs", "Doctor scrubs", 60, "🩺"],
    ["pinafore", "Pinafore dress", 60, "🌷"],
    ["partydress", "Party dress", 120, "🎉"],
    ["tutu", "Tutu dress", 100, "🩰"],
    ["gown", "Ball gown", 250, "👑"],
    ["suit", "Smart suit", 150, "🤵"],
    ["thai", "Thai silk outfit", 120, "🏵️"],
    ["hero", "Hero suit", 160, "🦸"],
    ["spacesuit", "Space suit", 200, "👩‍🚀"],
    ["labcoat", "Lab coat", 0, "🥼", "botopia-legend"],
    // Dream Jobs City (jobs/badges.ts)
    ["doctorcoat", "Doctor coat", 0, "🩺", "job-doctor-pro"],
    ["armor", "Robot armor", 0, "🤖", "arena-champ"],
  ]),
  ...styles("fabric", "fabric", [
    ["plain", "Plain", 0, "⬜"],
    ["stripes", "Stripes", 0, "🦓"],
    ["dots", "Polka dots", 20, "🔵"],
    ["hearts", "Little hearts", 30, "💕"],
    ["stars", "Little stars", 30, "✨"],
    ["checks", "Checks", 30, "🏁"],
    ["shiny", "Shiny silk", 40, "🪩"],
    ["ombre", "Colour fade", 60, "🌅"],
    ["glitter", "Glitter", 80, "💎"],
  ]),
  ...colours("shirt", "shirt", "top", [
    ["Orange", "#ff8a1f", 0],
    ["Sky blue", "#29a8e8", 0],
    ["Mint", "#2ec4a0", 0],
    ["Purple", "#7c4dff", 0],
    ["Red", "#e5383b", 0],
    ["Pink", "#ff6fb5", 0],
    ["Yellow", "#ffd23f", 0],
    ["Lab white", "#f2f4f7", 0],
    ["Navy", "#253a7a", 20],
    ["Black", "#26292e", 25],
    ["Grey", "#8a96a3", 20],
    ["Lilac", "#c7a6ff", 25],
    ["Peach", "#ffb994", 25],
    ["Baby blue", "#9fd3ff", 25],
    ["Pastel green", "#b5ecc0", 25],
    ["Coral", "#ff7a5c", 25],
    ["Lime", "#8ee04a", 25],
    ["Teal", "#13a3a0", 25],
    ["Rose", "#d6457a", 25],
    ["Gold", "#f0c24b", 60],
  ]),
  ...styles("bottom", "bottom", [
    ["pants", "Long pants", 0, "👖"],
    ["jeans", "Jeans", 0, "👖"],
    ["leggings", "Leggings", 0, "🩱"],
    ["shorts", "Shorts", 0, "🩳"],
    ["skirt", "Skirt", 0, "👗"],
    ["pleated", "Pleated skirt", 20, "🪭"],
    ["sportshorts", "Sport shorts", 20, "🏃"],
    ["cargo", "Cargo shorts", 30, "🧭"],
    ["sweats", "Track pants", 30, "🏁"],
    ["longskirt", "Long skirt", 40, "🌾"],
    ["tutu", "Tutu", 60, "🩰"],
    ["fisher", "Fisherman pants", 60, "🎣"],
    ["wrap", "Silk wrap skirt", 80, "🏵️"],
  ]),
  ...colours("pants", "pants", "bottoms", [
    ["Denim", "#2f5fb8", 0],
    ["Black", "#26292e", 0],
    ["Khaki", "#b59a63", 0],
    ["Pink", "#ff6fb5", 0],
    ["Navy", "#253a7a", 0],
    ["Green", "#3c8f3a", 20],
    ["Grey", "#8a96a3", 15],
    ["Brown", "#7a4e2d", 15],
    ["White", "#f2f4f7", 20],
    ["Purple", "#7c4dff", 20],
    ["Red", "#e5383b", 20],
    ["Sky", "#29a8e8", 20],
    ["Lilac", "#c7a6ff", 25],
    ["Yellow", "#ffd23f", 25],
  ]),
  ...styles("shoeStyle", "shoe", [
    ["trainers", "Trainers", 0, "👟"],
    ["boots", "Boots", 0, "🥾"],
    ["sandals", "Sandals", 0, "🩴"],
    ["flats", "Ballet flats", 20, "🩰"],
    ["hightops", "High-tops", 30, "🏀"],
    ["rainboots", "Rain boots", 30, "🌧️"],
    ["studs", "Football boots", 40, "⚽"],
    ["slippers", "Bunny slippers", 80, "🐰"],
    ["lightup", "Light-up trainers", 100, "💡"],
    ["skates", "Roller skates", 0, "🛼", "level-maker"],
  ]),
  ...colours("shoes", "shoes", "shoes", [
    ["Dark", "#2b2f36", 0],
    ["White", "#f2f4f7", 0],
    ["Red", "#e5383b", 0],
    ["Pink", "#ff6fb5", 0],
    ["Sky", "#29a8e8", 25],
    ["Lime", "#8ee04a", 30],
    ["Purple", "#7c4dff", 20],
    ["Yellow", "#ffd23f", 20],
    ["Brown", "#7a4e2d", 15],
    ["Silver", "#c9d3dc", 40],
    ["Gold", "#f0c24b", 200],
  ]),

  // ---- extras: on your back, in your hand, and a pet friend
  ...styles("back", "back", [
    ["none", "Nothing", 0, "🚫"],
    ["backpack", "Backpack", 0, "🎒"],
    ["scarf", "Striped scarf", 40, "🧣"],
    ["bigbow", "Back bow", 50, "🎀"],
    ["cattail", "Cat tail", 60, "🐈"],
    ["shell", "Turtle shell", 70, "🐢"],
    ["bunnypack", "Bunny backpack", 80, "🐰"],
    ["dinotail", "Dino tail", 80, "🦖"],
    ["skateboard", "Skateboard", 90, "🛹"],
    ["guitar", "Guitar", 120, "🎸"],
    ["fairy", "Fairy wings", 150, "🧚"],
    ["cape", "Hero cape", 160, "🦸"],
    ["butterfly", "Butterfly wings", 180, "🦋"],
    ["dragon", "Dragon wings", 200, "🐉"],
    ["wings", "Sky wings", 320, "🕊️"],
    ["jetpack", "Jetpack", 0, "🚀", "speedster"],
  ]),
  ...styles("held", "held", [
    ["none", "Empty hands", 0, "✋"],
    ["book", "Code book", 0, "📘"],
    ["wrench", "Wrench", 30, "🔧"],
    ["balloon", "Balloon", 80, "🎈"],
    ["wand", "Star wand", 60, "🪄"],
    ["brush", "Paintbrush", 30, "🖌️"],
    ["mic", "Microphone", 50, "🎤"],
    ["flowers", "Flowers", 40, "💐"],
    ["icecream", "Ice cream", 30, "🍦"],
    ["tablet", "Tablet", 40, "📱"],
    ["ball", "Basketball", 30, "🏀"],
    ["telescope", "Telescope", 80, "🔭"],
    ["lantern", "Paper lantern", 60, "🏮"],
    ["teddy", "Teddy bear", 50, "🧸"],
    ["umbrella", "Umbrella", 50, "☂️"],
    ["doctorkit", "Doctor kit", 60, "🩺"],
    ["flag", "Botopia flag", 0, "🚩", "first-steps"],
    ["magnifier", "Magnifying glass", 0, "🔍", "bug-buster"],
  ]),
  ...styles("pet", "pet", [
    ["none", "No pet", 0, "🚫"],
    ["fish", "Goldfish bowl", 0, "🐠"],
    ["turtle", "Turtle", 80, "🐢"],
    ["hamster", "Hamster", 80, "🐹"],
    ["bird", "Bird", 100, "🐦"],
    ["cat", "Cat", 120, "🐱"],
    ["dog", "Dog", 120, "🐶"],
    ["bunny", "Bunny", 120, "🐰"],
    ["dragon", "Baby dragon", 300, "🐲"],
    ["robo", "Robot pet", 0, "🤖", "nano-friend"],
    ["owl", "Owl", 0, "🦉", "gear-hunter"],
  ]),

  // ---- Nano the robot
  ...colours("nano", "nano", "paint", [
    ["Silver", "#d8e4ef", 0],
    ["Sunny yellow", "#ffd23f", 30],
    ["Robot red", "#ef4b4b", 30],
    ["Ocean teal", "#1fb5a8", 40],
    ["Midnight", "#3a3f5c", 50],
    ["Gold", "#f0c24b", 180],
  ]),
  ...colours("eyes", "eyes", "eyes", [
    ["Cyan", "#26e6ff", 0],
    ["Green", "#6bff6b", 35],
    ["Pink", "#ff7ad9", 35],
    ["Amber", "#ffb020", 35],
  ]),

  // Earned by skill only: Bits can't buy these.
  ...([
    ["shirt", "Loop Legend top", "#f0a020", "loops", 100],
    ["eyes", "Sensor glow eyes", "#b6ff3b", "conditions", 100],
    ["hair", "Function pink hair", "#d6457a", "functions", 100],
    ["nano", "Bug Hunter paint", "#5a8f29", "debugging", 100],
    ["pants", "Short-code gold bottoms", "#d4a017", "efficiency", 50],
    ["shirt", "Data lab top", "#0f8b8d", "ai", 100],
    ["nano", "Step-by-step blue", "#4f7cff", "sequence", 100],
  ] as const).map(([kind, name, value, id, pct]) => ({ id: `skill-${id}`, kind, name, price: 0, value, skill: { id, pct } })),
  // Earned by the whole family's stars together.
  { id: "shirt-Team", kind: "shirt", name: "Team top", price: 0, value: "#00a6a6", team: 30 },
  { id: "eyes-Star", kind: "eyes", name: "Family star eyes", price: 0, value: "#fff35c", team: 80 },
  { id: "nano-Coral", kind: "nano", name: "Team coral paint", price: 0, value: "#ff7a5c", team: 160 },
  { id: "pants-Team", kind: "pants", name: "Team purple bottoms", price: 0, value: "#5b3cc4", team: 260 },
];

export const SKIN_TONES = ["#fbe3cb", "#f6d5b0", "#f1c27d", "#e0ac69", "#d9a066", "#b57a4a", "#8d5a3b", "#6e4630", "#5c3a28"];

/** The shop item that sets this field to this value (skin tones are free and have none). */
export const itemFor = (kind: ShopKind, value: string): ShopItem | undefined => SHOP.find((i) => i.kind === kind && i.value === value);

/**
 * A colour field only shows on some styles (tips need a tips style, etc.). The Studio and the verify
 * script use this to try a colour on where it can be seen.
 */
export const SHOWS_COLOUR: Partial<Record<ColourKind, Partial<Look>>> = {
  hair2: { hairFx: "tips", hairStyle: "long", hat: "none" },
  acc: { clip: "bows", band: "band", hat: "none" },
  iris: { eyeStyle: "round" },
};

// ---------------------------------------------------------------- poses and photo backdrops

/** How the avatar stands in the Style Studio, in photos and at the end of the Fashion Show runway. */
export const POSES = [
  { id: "stand", name: "Stand", icon: "🧍" },
  { id: "wave", name: "Wave", icon: "👋" },
  { id: "hero", name: "Hero", icon: "🦸" },
  { id: "star", name: "Star jump", icon: "⭐" },
  { id: "peace", name: "Hooray", icon: "🙌" },
  { id: "twirl", name: "Twirl", icon: "💃" },
  { id: "think", name: "Thinker", icon: "🤔" },
  { id: "dance", name: "Dance", icon: "🕺" },
] as const;
export type PoseId = (typeof POSES)[number]["id"];

export const BACKDROPS = [
  { id: "studio", name: "Style Studio", icon: "🪞" },
  { id: "beach", name: "Beach", icon: "🏖️" },
  { id: "space", name: "Space", icon: "🌌" },
  { id: "garden", name: "Garden", icon: "🌷" },
  { id: "city", name: "City night", icon: "🌃" },
  { id: "rainbow", name: "Rainbow", icon: "🌈" },
  { id: "snow", name: "Snow day", icon: "❄️" },
] as const;
export type BackdropId = (typeof BACKDROPS)[number]["id"];
