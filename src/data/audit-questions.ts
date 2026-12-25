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
    category: "2 AM Decisions",
    prompt: "How many 'u up?' or regretful late-night texts did you send in 2026?",
    options: [
      {
        id: "none",
        label: "Zero — phone goes on Do Not Disturb at 10 PM",
        points: 0,
        tag: "Suspiciously responsible",
        roast: "Either you're a saint or you delete your message threads fast.",
      },
      {
        id: "few",
        label: "1–3, strictly under the influence of tequila",
        points: 7,
        tag: "Tequila texter",
        roast: "Classic. Santa respects a woman or man who blames agave.",
      },
      {
        id: "receipts",
        label: "Enough that I turned off Read Receipts permanently",
        points: 12,
        tag: "No-receipts menace",
        roast: "Turning off read receipts is basically admitting guilt in advance.",
      },
      {
        id: "last-night",
        label: "I literally sent one from the bathroom last night",
        points: 16,
        tag: "Christmas Eve 2 AM texter",
        roast: "Not on Christmas Eve?! The elves are screenshotting this.",
      },
    ],
  },
  {
    id: "one-drink",
    category: "Open Bar Ethics",
    prompt: "When you say 'I'm only having one drink tonight,' what actually happens?",
    options: [
      {
        id: "water",
        label: "One glass of wine, two waters, home by 9:30",
        points: 0,
        tag: "Hydrated angel",
        roast: "Okay grandma, go tuck yourself in with chamomile tea.",
      },
      {
        id: "tacos",
        label: "Three drinks and an emergency Taco Bell detour",
        points: 6,
        tag: "Midnight drive-thru regular",
        roast: "Honestly? Healthy balance. Mildly chaotic, very relatable.",
      },
      {
        id: "shots",
        label: "Shots hit the table before the appetizers do",
        points: 12,
        tag: "Pre-appetizer shots instigator",
        roast: "You are the exact bad influence everyone's mom warned them about.",
      },
      {
        id: "uber",
        label: "Someone has to hide my credit card and call my Uber",
        points: 16,
        tag: "Tab-confiscated legend",
        roast: "Your bartenders definitely bought a boat off your 2026 tabs.",
      },
    ],
  },
  {
    id: "family-escape",
    category: "Holiday Survival",
    prompt: "How are you surviving holiday family time this year?",
    options: [
      {
        id: "wholesome",
        label: "Genuine quality time, puzzles, and zero drama",
        points: 0,
        tag: "Hallmark movie lead",
        roast: "Blink twice if your mom is looking over your shoulder right now.",
      },
      {
        id: "bathroom",
        label: "Tactical 20-minute 'bathroom' scrolling breaks",
        points: 6,
        tag: "Bathroom-break escapist",
        roast: "Nothing says holiday cheer like hiding on the toilet lid.",
      },
      {
        id: "walk",
        label: "A suspiciously long 'walk' with the cool cousins",
        points: 11,
        tag: "Cousin-walk champion",
        roast: "Everybody knows what that 40-minute 'fresh air walk' was.",
      },
      {
        id: "pregame",
        label: "Pre-gaming in the driveway before ringing the bell",
        points: 15,
        tag: "Driveway pre-gamer",
        roast: "Bold, efficient, deeply unhinged. Santa is taking notes.",
      },
    ],
  },
  {
    id: "stalking",
    category: "Digital Forensics",
    prompt: "Be honest: how deep did you stalk an ex or crush's socials in 2026?",
    options: [
      {
        id: "healed",
        label: "Blocked, healed, and completely unbothered",
        points: 0,
        tag: "Emotionally evolved",
        roast: "Sure you did. We're marking this down as 'unverified.'",
      },
      {
        id: "casual",
        label: "Casual lurk — zero accidental likes",
        points: 6,
        tag: "Stealth lurker",
        roast: "Steady thumbs. Years of covert training paying off.",
      },
      {
        id: "burner",
        label: "Used a friend's phone or burner like the FBI",
        points: 12,
        tag: "Burner-account FBI agent",
        roast: "The CIA couldn't get that info faster than you and your best friend.",
      },
      {
        id: "liked-old",
        label: "Accidentally liked a 2022 beach photo at 1:47 AM",
        points: 16,
        tag: "2022 beach-pic liker",
        roast: "You had to fake your own death and move states after that one.",
      },
    ],
  },
  {
    id: "omw-fraud",
    category: "Time Crimes",
    prompt: "When you text the group chat 'leaving now / 5 mins away,' where are you?",
    options: [
      {
        id: "arrived",
        label: "Literally pulling onto your street right now",
        points: 0,
        tag: "Punctual unicorn",
        roast: "Are you even real? Nobody is actually 5 minutes away.",
      },
      {
        id: "keys",
        label: "Putting on shoes while frantically hunting my keys",
        points: 5,
        tag: "Mild ETA optimist",
        roast: "Standard 12-minute buffer. Forgivable.",
      },
      {
        id: "towel",
        label: "Sitting on my bed in a towel debating canceling",
        points: 11,
        tag: "Bed-towel ETA liar",
        roast: "The classic 45-minute '5 minutes away.' Pure disrespect.",
      },
      {
        id: "unshowered",
        label: "Haven't even stepped into the shower yet",
        points: 15,
        tag: "Chronic ETA felon",
        roast: "Straight to jail. Your friends already tell you an hour early.",
      },
    ],
  },
  {
    id: "dating-karma",
    category: "Romantic Chaos",
    prompt: "How clean was your dating or situationship karma this year?",
    options: [
      {
        id: "peaceful",
        label: "Happily cuffed or peacefully thriving solo",
        points: 0,
        tag: "Zero-drama romantic",
        roast: "Love that for you. Slightly boring for the group chat though.",
      },
      {
        id: "situationship",
        label: "One messy situationship I swore was 'different'",
        points: 7,
        tag: "Delulu situationship survivor",
        roast: "Spoiler alert: it was never different. We all knew.",
      },
      {
        id: "ghosted",
        label: "Ghosted someone and then ran into them in public",
        points: 12,
        tag: "Public-aisle ghoster",
        roast: "Ducking behind the Trader Joe's chip display builds character.",
      },
      {
        id: "intervention",
        label: "My friends have a side chat strictly to intervene",
        points: 16,
        tag: "Group-chat intervention subject",
        roast: "You're keeping your entire friend group's podcasts funded.",
      },
    ],
  },
  {
    id: "regift",
    category: "Gift Integrity",
    prompt: "What's the pettiest gift move you pulled in 2026?",
    options: [
      {
        id: "thoughtful",
        label: "Thoughtful gifts, wrapped early, handwritten notes",
        points: 0,
        tag: "Martha Stewart energy",
        roast: "Okay overachiever, you're making the rest of us look terrible.",
      },
      {
        id: "cvs",
        label: "Panic-bought a candle and gift bag on Dec 24",
        points: 6,
        tag: "Dec 24 candle buyer",
        roast: "Target's candle aisle exists exclusively for people like you.",
      },
      {
        id: "regifted",
        label: "Re-gifted something without checking who gave it to me",
        points: 12,
        tag: "Reckless re-gifter",
        roast: "Playing Russian roulette with a scented diffuser. Respect.",
      },
      {
        id: "shipping",
        label: "Showed up empty-handed and blamed 'shipping delays'",
        points: 15,
        tag: "'Shipping delay' con artist",
        roast: "You didn't even order it until you were in the car, did you?",
      },
    ],
  },
  {
    id: "party-move",
    category: "Party Wildcard",
    prompt: "At an open-bar holiday party, what's your signature move?",
    options: [
      {
        id: "irish",
        label: "Clean Irish goodbye by 10:30 PM — zero evidence",
        points: 1,
        tag: "Phantom Irish-goodbyer",
        roast: "Mysterious, efficient, zero hangover. Elite move.",
      },
      {
        id: "overshare",
        label: "Trauma-dumping to a coworker I barely know",
        points: 8,
        tag: "Open-bar oversharer",
        roast: "Monday morning Slack messages are gonna feel real awkward.",
      },
      {
        id: "karaoke",
        label: "Hijacking the aux or demanding unsolicited karaoke",
        points: 12,
        tag: "Aux-cord dictator",
        roast: "Nobody asked for a 1 AM Mr. Brightside duet, yet here we are.",
      },
      {
        id: "cone",
        label: "Waking up with a mystery receipt, bruise, or traffic cone",
        points: 16,
        tag: "Traffic-cone collector",
        roast: "HR has a folder with your name on it in bold red ink.",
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
