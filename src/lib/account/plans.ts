// Membership plans and the free tier, as data. Membership is switched OFF (MEMBERSHIP_ENABLED unset):
// then every family has everything, exactly as before, and nothing here is shown. See docs/membership.md.
//
// EVERY PRICE AND NUMBER BELOW IS A PLACEHOLDER, NOT A DECISION. The owner sets the real ones before
// switching membership on. Pure data (no imports from the app), so the server, the browser and the
// checks (scripts/verify-membership.mjs) all read the same file. Relative imports only.

export type PlanId = "free" | "family_monthly" | "family_yearly" | "school";

export interface Plan {
  id: PlanId;
  name: { en: string; th: string };
  /** price in Thai baht per period, VAT included; null = free or not sold yet */
  priceTHB: number | null;
  /** true while the price is only an example. The parent screen says so next to it. */
  pricePlaceholder: boolean;
  interval: "month" | "year" | null;
  /** most child profiles a family on this plan may add (existing children are never removed) */
  maxChildren: number;
  /** AI tutor messages per child per day (when membership is on; when it is off, today's family cap applies) */
  aiTutorDailyPerChild: number;
  /** "free_tier" = only what FREE_TIER below opens; "all" = everything */
  content: "free_tier" | "all";
  /** free trial days for a family's first paid plan (0 = none) */
  trialDays: number;
  /** false = not offered to parents yet (kept so the data has room for it) */
  forSale: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: { en: "Free", th: "ฟรี" },
    priceTHB: null,
    pricePlaceholder: false,
    interval: null,
    maxChildren: 4, // placeholder
    aiTutorDailyPerChild: 5, // placeholder
    content: "free_tier",
    trialDays: 0,
    forSale: false,
  },
  family_monthly: {
    id: "family_monthly",
    name: { en: "Family, monthly", th: "ครอบครัว รายเดือน" },
    priceTHB: 199, // PLACEHOLDER
    pricePlaceholder: true,
    interval: "month",
    maxChildren: 4,
    aiTutorDailyPerChild: 60, // placeholder
    content: "all",
    trialDays: 7, // placeholder
    forSale: true,
  },
  family_yearly: {
    id: "family_yearly",
    name: { en: "Family, yearly", th: "ครอบครัว รายปี" },
    priceTHB: 1990, // PLACEHOLDER
    pricePlaceholder: true,
    interval: "year",
    maxChildren: 4,
    aiTutorDailyPerChild: 60, // placeholder
    content: "all",
    trialDays: 7, // placeholder
    forSale: true,
  },
  // a school plan (teacher dashboard, class rooms) comes later; here so the data has room for it
  school: {
    id: "school",
    name: { en: "School", th: "โรงเรียน" },
    priceTHB: null,
    pricePlaceholder: true,
    interval: "year",
    maxChildren: 40, // placeholder
    aiTutorDailyPerChild: 30, // placeholder
    content: "all",
    trialDays: 0,
    forSale: false,
  },
};

export const PLAN_IDS = Object.keys(PLANS) as PlanId[];
export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && Object.prototype.hasOwnProperty.call(PLANS, v);

/**
 * What a family on the free plan may use when membership is on (PLACEHOLDER; edit freely: the checks
 * make sure every id below exists). Anything not listed is for members.
 */
export const FREE_TIER = {
  /** Botopia islands open to everyone: the first island of every grade (G1-G12 and Uni Y1-Y4), so a
   *  child of any age can start. Islands are numbered as in src/lib/botopia/curriculum.ts. */
  islands: [
    21, // G1 Hello Meadow
    29, // G2 Echo Meadow
    37, // G3 Trick Tree Hollow
    1, // G4 Sprout Isle
    52, // G5 Homecoming Hollow
    6, // G6 Reward Maze
    68, // G7 Indent Inlet
    77, // G8 Helper Hamlet
    86, // G9 Grid Glen
    96, // G10 Prediction Pond
    105, // G11 Growth Gardens
    115, // G12 Lambda Lagoon
    125, // Y1 Freshers' Wharf
    138, // Y2 Branchwood Grove
    152, // Y3 Process Pier
    165, // Y4 Greedy Glade
  ] as number[],
  /** Botopia School: the first N levels of every course are free */
  schoolLevelsPerCourse: 2,
  /** School courses that are completely free (course ids from src/lib/school/catalog.ts) */
  schoolCoursesFree: [] as string[],
  /** Dream Jobs City: free cases (case ids; the Career Fair taster of each job) */
  jobCases: ["doc-ouch", "chem-colours", "phys-ramp", "sci-chain", "bot-deliver"] as string[],
  /** Build Lab blueprints anyone can build */
  build: ["car"] as string[],
  /** play-together rooms (Team Island, Plaza rooms, Build Lab together, live talk) */
  liveRooms: false,
};

/** When a trial ends, the parent sees a gentle reminder this many days before. */
export const TRIAL_REMINDER_DAYS = 3;
/** After a renewal is missed (failed payment, late notice), members keep access this many days. */
export const GRACE_DAYS = 7; // placeholder
