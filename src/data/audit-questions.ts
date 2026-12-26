export type VerdictKey = "angel" | "chaotic-elf" | "hr-reindeer" | "coal-mine";

export interface AuditOption {
  id: string;
  label: string;
  points: number;
  tag: string;
  roast: string;
}

export interface AuditQuestion {
  id: string;
  category: string;
  prompt: string;
  options: AuditOption[];
}

export interface VerdictInfo {
  key: VerdictKey;
  title: string;
  stamp: string;
  subtitle: string;
  tone: "emerald" | "marigold" | "coral" | "ink";
  emoji: string;
}

export const AVATAR_CHOICES = [
  "🎅",
  "😈",
  "🍸",
  "🦌",
  "🔥",
  "😇",
  "🥂",
  "🦝",
  "🍪",
  "❄️",
] as const;

export const CONFESSION_CHIPS = [
  "Texted my ex from a wedding bathroom",
  "Blamed traffic while still in a towel",
  "Took a suspiciously long 'cousin walk' before dinner",
  "Re-gifted a candle to the person who gave it to me",
  "Ordered shots after saying 'just one drink'",
  "Used a burner to stalk someone's 2022 beach pics",
] as const;

export const AUDIT_QUESTIONS: AuditQuestion[] = [
  {
    id: "late-texts",
    category: "ITEM 01 / 2 AM TEXTS",
    prompt: "How many texts did you send after midnight that you wished you could unsend by breakfast?",
    options: [
      {
        id: "none",
        label: "Zero. Phone goes face-down at 10 PM.",
        points: 0,
        tag: "Suspiciously responsible",
        roast: "Either you actually slept or you wiped the thread before coffee.",
      },
      {
        id: "few",
        label: "One to three, all blamed on tequila.",
        points: 7,
        tag: "Tequila texter",
        roast: "Agave takes the charge again. Noted.",
      },
      {
        id: "receipts",
        label: "Enough that I killed Read Receipts for good.",
        points: 12,
        tag: "No-receipts menace",
        roast: "Turning off read receipts is pleading guilty in advance.",
      },
      {
        id: "last-night",
        label: "I sent one from a bathroom stall last night.",
        points: 16,
        tag: "Christmas Eve 2 AM texter",
        roast: "Not even 24 hours dry. Customs is keeping a photocopy.",
      },
    ],
  },
  {
    id: "one-drink",
    category: "ITEM 02 / OPEN BAR",
    prompt: "You tell the table you are only having one drink. What happens next?",
    options: [
      {
        id: "water",
        label: "One wine, two waters, keys in the door by 9:30.",
        points: 0,
        tag: "Hydrated angel",
        roast: "Unusually calm behavior for December. We are watching you.",
      },
      {
        id: "tacos",
        label: "Three drinks and a late drive-thru stop.",
        points: 6,
        tag: "Midnight drive-thru regular",
        roast: "Mild damage. Everyone in the car signed off on the tacos.",
      },
      {
        id: "shots",
        label: "Shots land on the table before the menus do.",
        points: 12,
        tag: "Pre-appetizer shots instigator",
        roast: "You are why nobody makes their 9 AM flight.",
      },
      {
        id: "uber",
        label: "Somebody hides my card and orders my cab.",
        points: 16,
        tag: "Tab-confiscated legend",
        roast: "The bartender knows your middle name and your billing zip.",
      },
    ],
  },
  {
    id: "family-escape",
    category: "ITEM 03 / FAMILY DINNER",
    prompt: "How did you make it through family holiday hours without snapping?",
    options: [
      {
        id: "wholesome",
        label: "Stayed in the living room, washed dishes, zero drama.",
        points: 0,
        tag: "Living-room regular",
        roast: "Blink twice if a relative is standing behind your chair.",
      },
      {
        id: "bathroom",
        label: "Sat on the closed toilet lid scrolling for twenty minutes.",
        points: 6,
        tag: "Bathroom-break escapist",
        roast: "Oldest trick in the house. Everybody heard the reel audio.",
      },
      {
        id: "walk",
        label: "Took a 40-minute 'fresh air walk' with the cousins.",
        points: 11,
        tag: "Cousin-walk champion",
        roast: "Nobody comes back from fresh air smelling like mint gum and pine.",
      },
      {
        id: "pregame",
        label: "Finished a drink in the driveway before knocking.",
        points: 15,
        tag: "Driveway pre-gamer",
        roast: "Cold engine, warm flask. Filed under premeditated.",
      },
    ],
  },
  {
    id: "stalking",
    category: "ITEM 04 / SCREEN TIME",
    prompt: "How far down an ex or crush's profile did your thumb travel in 2026?",
    options: [
      {
        id: "healed",
        label: "Muted them in January and never checked back.",
        points: 0,
        tag: "Unbothered",
        roast: "Marked unverified until your friends vote.",
      },
      {
        id: "casual",
        label: "Quiet look, careful thumb, zero stray taps.",
        points: 6,
        tag: "Stealth lurker",
        roast: "Steady hands. You scrolled with the left thumb to stay safe.",
      },
      {
        id: "burner",
        label: "Borrowed a friend's account or a burner to look.",
        points: 12,
        tag: "Burner-account detective",
        roast: "Two phones on a couch doing forensic date-matching.",
      },
      {
        id: "liked-old",
        label: "Double-tapped a 2022 beach photo at 1:47 AM.",
        points: 16,
        tag: "2022 beach-pic liker",
        roast: "Unliking it three seconds later did not stop the push notification.",
      },
    ],
  },
  {
    id: "omw-fraud",
    category: "ITEM 05 / ETA FRAUD",
    prompt: "You text 'five minutes away.' Where are you actually standing?",
    options: [
      {
        id: "arrived",
        label: "Turning onto their block with my blinker on.",
        points: 0,
        tag: "Actually on time",
        roast: "Rare enough that customs has to double-check the timestamp.",
      },
      {
        id: "keys",
        label: "One shoe on, hunting for my keys in the couch.",
        points: 5,
        tag: "Mild ETA optimist",
        roast: "Twelve-minute error margin. Most crews allow it.",
      },
      {
        id: "towel",
        label: "Sitting on the bed in a towel thinking about canceling.",
        points: 11,
        tag: "Bed-towel ETA liar",
        roast: "The 45-minute 'five minutes away.' Everybody waited in the cold.",
      },
      {
        id: "unshowered",
        label: "I have not even turned the shower on yet.",
        points: 15,
        tag: "Chronic ETA felon",
        roast: "Your friends already tell you dinner starts an hour early.",
      },
    ],
  },
  {
    id: "dating-karma",
    category: "ITEM 06 / ROMANTIC RECORD",
    prompt: "What does your 2026 dating record look like if someone audits the receipts?",
    options: [
      {
        id: "peaceful",
        label: "Quiet year. No messy threads, no collateral damage.",
        points: 0,
        tag: "Clean ledger",
        roast: "Bad for group-chat ratings, good for your blood pressure.",
      },
      {
        id: "situationship",
        label: "One messy situationship I swore was different.",
        points: 7,
        tag: "Situationship repeat offender",
        roast: "Your friends told you in March. You found out in October.",
      },
      {
        id: "ghosted",
        label: "Ghosted somebody and ran into them at the grocery store.",
        points: 12,
        tag: "Produce-aisle ghoster",
        roast: "Hiding behind the tortilla chips is a full confession.",
      },
      {
        id: "intervention",
        label: "My friends opened a side chat strictly to stop me.",
        points: 16,
        tag: "Side-chat intervention subject",
        roast: "When the crew creates a second group chat, the case is closed.",
      },
    ],
  },
  {
    id: "regift",
    category: "ITEM 07 / GIFT DECLARATIONS",
    prompt: "What is the cheapest or pettiest gift move you pulled this year?",
    options: [
      {
        id: "thoughtful",
        label: "Bought early, wrapped clean, wrote an actual card.",
        points: 0,
        tag: "Paper-and-ribbon citizen",
        roast: "You own a tape dispenser that works on the first pull.",
      },
      {
        id: "cvs",
        label: "Grabbed a drugstore candle and gift bag on Dec 24.",
        points: 6,
        tag: "Dec 24 candle buyer",
        roast: "Vanilla-sandalwood in a crinkled bag with the sticker peeled halfway.",
      },
      {
        id: "regifted",
        label: "Re-gifted something without checking who gave it to me.",
        points: 12,
        tag: "Reckless re-gifter",
        roast: "Handing a candle back to its original buyer builds character.",
      },
      {
        id: "shipping",
        label: "Showed up empty-handed and blamed shipping delays.",
        points: 15,
        tag: "Fake shipping delay",
        roast: "You ordered it from the passenger seat ten minutes before parking.",
      },
    ],
  },
  {
    id: "party-move",
    category: "ITEM 08 / AFTER HOURS",
    prompt: "At a holiday party with an open bar, what is your standard exit?",
    options: [
      {
        id: "irish",
        label: "Quiet coat grab at 10:30, home before midnight.",
        points: 1,
        tag: "Clean exit",
        roast: "No spilled drinks, no goodbyes, no evidence.",
      },
      {
        id: "overshare",
        label: "Told my whole life story to a coworker from accounting.",
        points: 8,
        tag: "Open-bar oversharer",
        roast: "Monday's standup call is going to feel very long.",
      },
      {
        id: "karaoke",
        label: "Took over the speaker and forced a 1 AM singalong.",
        points: 12,
        tag: "Aux-cord dictator",
        roast: "Nobody asked for four minutes of off-key chorus, yet it happened.",
      },
      {
        id: "cone",
        label: "Woke up with a mystery receipt, bruise, or traffic cone.",
        points: 16,
        tag: "Traffic-cone collector",
        roast: "Municipal property in the hallway. Straight to secondary inspection.",
      },
    ],
  },
];

export const MAX_RAW_POINTS = AUDIT_QUESTIONS.reduce(
  (sum, q) => sum + Math.max(...q.options.map((o) => o.points)),
  0
);

export function normalizeBaseScore(rawPoints: number): number {
  return Math.max(0, Math.min(100, Math.round((rawPoints / MAX_RAW_POINTS) * 100)));
}

export function computeEffectiveScore(
  baseScore: number,
  vouchCount: number,
  snitchCount: number
): number {
  return Math.max(0, Math.min(100, baseScore + snitchCount * 5 - vouchCount * 4));
}

export function getVerdict(score: number): VerdictInfo {
  if (score <= 22) {
    return {
      key: "angel",
      title: "Suspiciously Innocent",
      stamp: "CERTIFIED NICE",
      subtitle: "Either you're an actual angel or you lied through your teeth on this audit.",
      tone: "emerald",
      emoji: "😇",
    };
  }
  if (score <= 52) {
    return {
      key: "chaotic-elf",
      title: "Chaotic Good Elf",
      stamp: "CHAOTIC GOOD",
      subtitle: "Fun at parties, slightly messy after two drinks, still gets decent presents.",
      tone: "marigold",
      emoji: "🧝",
    };
  }
  if (score <= 78) {
    return {
      key: "hr-reindeer",
      title: "HR-Violation Reindeer",
      stamp: "NAUGHTY LIST",
      subtitle: "You are the reason the holiday party had a 'drink ticket' limit this year.",
      tone: "coral",
      emoji: "🦌",
    };
  }
  return {
    key: "coal-mine",
    title: "Straight to the Coal Mine",
    stamp: "CERTIFIED MENACE",
    subtitle: "Santa didn't even open your file — he forwarded it straight to legal.",
    tone: "ink",
    emoji: "🔥",
  };
}

export function sanitizeRoomCode(raw: string | null | undefined): string {
  const cleaned = (raw ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 16);
  return cleaned.length >= 2 ? cleaned : "XMAS26";
}
