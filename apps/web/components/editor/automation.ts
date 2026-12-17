import type { InvitationContent } from "@/lib/api";
import { uid } from "./types";

export interface StudioPreset {
  id: string;
  label: string;
  subtitle: string;
  category: string;
  build: (current: InvitationContent) => InvitationContent;
}

function futureIsoDate(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function addHoursToTime(hhmm: string, hoursToAdd = 2): string {
  const m = hhmm.match(/^(\d{2}):(\d{2})$/);
  if (!m) return "";
  const totalMin = Number(m[1]) * 60 + Number(m[2]) + hoursToAdd * 60;
  const wrapped = ((totalMin % 1440) + 1440) % 1440;
  const hh = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const mm = String(wrapped % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function suggestTitle(namesEn: string, category: string): string {
  const clean = namesEn.trim();
  const catLabel =
    category === "engagement"
      ? "Engagement"
      : category === "birthday"
        ? "Birthday Celebration"
        : category === "housewarming"
          ? "Gruhapravesam"
          : "Wedding Invitation";
  return clean ? `${clean} — ${catLabel}` : catLabel;
}

export function googleMapsSearchUrl(name: string, address: string): string {
  const query = [name, address].filter((s) => s.trim()).join(", ");
  if (!query) return "";
  return `https://maps.google.com/?q=${encodeURIComponent(query)}`;
}

export const FAMILY_LINE_SUGGESTIONS: Array<{ label: string; en: string; ta: string }> = [
  {
    label: "+ Parental Blessings",
    en: "With the blessings of our parents & elders",
    ta: "பெற்றோர் மற்றும் பெரியோர்களின் ஆசியுடன்",
  },
  {
    label: "+ Groom Parents",
    en: "Son of Smt. Meenakshi & Sri Sundaram",
    ta: "திருமதி மீனாட்சி & திரு சுந்தரம் அவர்களின் புதல்வன்",
  },
  {
    label: "+ Bride Parents",
    en: "Daughter of Smt. Kavitha & Sri Raghavan",
    ta: "திருமதி கவிதா & திரு ராகவன் அவர்களின் புதல்வி",
  },
  {
    label: "+ Warm Welcome",
    en: "Together with our families, we warmly invite you",
    ta: "எங்கள் குடும்பத்தினர் அனைவரும் உங்களை அன்புடன் அழைக்கிறோம்",
  },
];

export interface CeremonyTemplateChip {
  label: string;
  en: string;
  ta: string;
  startTime: string;
  endTime: string;
  dayOffset: number;
}

export const CEREMONY_CHIPS: Record<string, CeremonyTemplateChip[]> = {
  wedding: [
    { label: "+ Nalangu", en: "Nalangu & Mehandi", ta: "நலங்கு & மருதாணி", startTime: "16:00", endTime: "18:30", dayOffset: 59 },
    { label: "+ Muhurtham", en: "Subha Muhurtham", ta: "சுப முகூர்த்தம்", startTime: "06:30", endTime: "08:30", dayOffset: 60 },
    { label: "+ Reception", en: "Grand Reception", ta: "வரவேற்பு விழா", startTime: "19:00", endTime: "21:30", dayOffset: 60 },
  ],
  engagement: [
    { label: "+ Nichayathartham", en: "Nichayathartham", ta: "நிச்சயதார்த்தம்", startTime: "09:30", endTime: "11:30", dayOffset: 45 },
    { label: "+ Family Feast", en: "Engagement Lunch", ta: "விருந்து", startTime: "12:30", endTime: "14:30", dayOffset: 45 },
  ],
  birthday: [
    { label: "+ Celebration", en: "Birthday Evening", ta: "பிறந்தநாள் விழா", startTime: "18:30", endTime: "21:00", dayOffset: 30 },
    { label: "+ Cake & Dinner", en: "Cake Cutting & Dinner", ta: "கேக் & இரவு விருந்து", startTime: "19:30", endTime: "21:30", dayOffset: 30 },
  ],
  housewarming: [
    { label: "+ Ganapathi Homam", en: "Ganapathi Homam", ta: "கணபதி ஹோமம்", startTime: "05:30", endTime: "07:30", dayOffset: 35 },
    { label: "+ Gruhapravesam", en: "Gruhapravesam", ta: "கிருகப் பிரவேசம்", startTime: "07:30", endTime: "09:00", dayOffset: 35 },
    { label: "+ Breakfast", en: "Blessings & Breakfast", ta: "காலை விருந்து", startTime: "09:00", endTime: "11:00", dayOffset: 35 },
  ],
};

export const VENUE_CHIPS: Array<{
  label: string;
  en: string;
  ta: string;
  address: string;
}> = [
  {
    label: "+ Kalyana Mandapam",
    en: "Sri Krishna Kalyana Mandapam",
    ta: "ஸ்ரீ கிருஷ்ணா கல்யாண மண்டபம்",
    address: "14 Luz Church Road, Mylapore, Chennai 600004",
  },
  {
    label: "+ Temple Courtyard",
    en: "Sri Kapaleeshwarar Temple Courtyard",
    ta: "ஸ்ரீ கபாலீஸ்வரர் கோவில் பிரகாரம்",
    address: "Mylapore, Chennai 600004",
  },
  {
    label: "+ Banquet Hall",
    en: "The Lotus Courtyard Banquet",
    ta: "தாமரை மண்டபம்",
    address: "42 East Coast Road, Adyar, Chennai 600020",
  },
  {
    label: "+ Family Home",
    en: "Our New Residence",
    ta: "எங்கள் புதிய இல்லம்",
    address: "18 Besant Avenue, Besant Nagar, Chennai 600090",
  },
];

export const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: "tamil-temple-wedding",
    label: "Temple Wedding + Reception",
    subtitle: "Muhurtham, Nalangu, Reception + 2 venues (EN & தமிழ்)",
    category: "wedding",
    build: (cur) => {
      const v1 = uid("v");
      const v2 = uid("v");
      const d1 = futureIsoDate(59);
      const d2 = futureIsoDate(60);
      return {
        ...cur,
        category: "wedding",
        title: "Karthik & Priya — Wedding Invitation",
        names: { en: "Karthik & Priya", ta: "கார்த்திக் & பிரியா" },
        familyLines: [
          {
            en: "With the blessings of our parents & families",
            ta: "பெற்றோர் மற்றும் குடும்பத்தார் ஆசியுடன்",
          },
          {
            en: "We joyfully invite you to celebrate our wedding",
            ta: "எங்கள் திருமண வைபவத்திற்கு அன்புடன் அழைக்கிறோம்",
          },
        ],
        venues: [
          {
            id: v1,
            name: { en: "Sri Krishna Kalyana Mandapam", ta: "ஸ்ரீ கிருஷ்ணா கல்யாண மண்டபம்" },
            address: "14 Luz Church Road, Mylapore, Chennai 600004",
            mapLink: "https://maps.google.com/?q=Mylapore+Chennai",
          },
          {
            id: v2,
            name: { en: "The Lotus Courtyard", ta: "தாமரை மண்டபம்" },
            address: "42 East Coast Road, Adyar, Chennai 600020",
            mapLink: "https://maps.google.com/?q=Adyar+Chennai",
          },
        ],
        ceremonies: [
          {
            id: uid("c"),
            name: { en: "Nalangu & Evening Blessings", ta: "நலங்கு & மாலை வரவேற்பு" },
            date: d1,
            startTime: "16:30",
            endTime: "19:00",
            endsNextDay: false,
            venueId: v1,
          },
          {
            id: uid("c"),
            name: { en: "Subha Muhurtham", ta: "சுப முகூர்த்தம்" },
            date: d2,
            startTime: "06:30",
            endTime: "08:30",
            endsNextDay: false,
            venueId: v1,
          },
          {
            id: uid("c"),
            name: { en: "Grand Reception", ta: "திருமண வரவேற்பு" },
            date: d2,
            startTime: "19:00",
            endTime: "21:30",
            endsNextDay: false,
            venueId: v2,
          },
        ],
      };
    },
  },
  {
    id: "temple-engagement",
    label: "Nichayathartham Preset",
    subtitle: "Engagement ceremony + lunch + Chennai venue",
    category: "engagement",
    build: (cur) => {
      const v1 = uid("v");
      const d1 = futureIsoDate(45);
      return {
        ...cur,
        category: "engagement",
        title: "Arjun & Meera — Engagement",
        names: { en: "Arjun & Meera", ta: "அர்ஜுன் & மீரா" },
        familyLines: [
          {
            en: "With the blessings of elders & loved ones",
            ta: "பெரியோர்களின் ஆசியுடன் நிச்சயதார்த்த அழைப்பு",
          },
        ],
        venues: [
          {
            id: v1,
            name: { en: "Lotus Pavilion Courtyard", ta: "தாமரை மண்டபம்" },
            address: "22 Gandhi Nagar, Adyar, Chennai 600020",
            mapLink: "https://maps.google.com/?q=Adyar+Chennai",
          },
        ],
        ceremonies: [
          {
            id: uid("c"),
            name: { en: "Nichayathartham", ta: "நிச்சயதார்த்தம்" },
            date: d1,
            startTime: "09:30",
            endTime: "11:30",
            endsNextDay: false,
            venueId: v1,
          },
          {
            id: uid("c"),
            name: { en: "Celebration Feast", ta: "மதிய விருந்து" },
            date: d1,
            startTime: "12:00",
            endTime: "14:00",
            endsNextDay: false,
            venueId: v1,
          },
        ],
      };
    },
  },
  {
    id: "milestone-birthday",
    label: "Birthday Celebration Preset",
    subtitle: "Bilingual birthday party + evening dinner",
    category: "birthday",
    build: (cur) => {
      const v1 = uid("v");
      const d1 = futureIsoDate(30);
      return {
        ...cur,
        category: "birthday",
        title: "Aadhav's 5th Birthday Celebration",
        names: { en: "Aadhav turns 5!", ta: "ஆதவ் 5வது பிறந்தநாள்" },
        familyLines: [
          {
            en: "Join us for an evening of games, music & dinner",
            ta: "இனிய பிறந்தநாள் விழாவிற்கு அனைவரும் வருக!",
          },
        ],
        venues: [
          {
            id: v1,
            name: { en: "The Banyan Terrace", ta: "ஆலமரத் தோட்டம்" },
            address: "88 ECR Road, Thiruvanmiyur, Chennai 600041",
            mapLink: "https://maps.google.com/?q=Thiruvanmiyur+Chennai",
          },
        ],
        ceremonies: [
          {
            id: uid("c"),
            name: { en: "Birthday Celebration & Dinner", ta: "பிறந்தநாள் விழா & விருந்து" },
            date: d1,
            startTime: "18:30",
            endTime: "21:30",
            endsNextDay: false,
            venueId: v1,
          },
        ],
      };
    },
  },
  {
    id: "tamil-gruhapravesam",
    label: "Gruhapravesam Preset",
    subtitle: "Ganapathi Homam, Gruhapravesam & breakfast",
    category: "housewarming",
    build: (cur) => {
      const v1 = uid("v");
      const d1 = futureIsoDate(35);
      return {
        ...cur,
        category: "housewarming",
        title: "Sundar Family — Gruhapravesam",
        names: { en: "The Sundar Family", ta: "சுந்தர் குடும்பத்தினர்" },
        familyLines: [
          {
            en: "Warmly inviting you as we step into our new home",
            ta: "எங்கள் புதிய இல்லப் புதுமனை புகுவிழாவிற்கு அன்புடன் அழைக்கிறோம்",
          },
        ],
        venues: [
          {
            id: v1,
            name: { en: "18 Besant Avenue", ta: "18 பெசன்ட் அவென்யூ" },
            address: "18 Besant Avenue, Besant Nagar, Chennai 600090",
            mapLink: "https://maps.google.com/?q=Besant+Nagar+Chennai",
          },
        ],
        ceremonies: [
          {
            id: uid("c"),
            name: { en: "Ganapathi Homam & Gruhapravesam", ta: "கணபதி ஹோமம் & கிருகப் பிரவேசம்" },
            date: d1,
            startTime: "06:00",
            endTime: "08:30",
            endsNextDay: false,
            venueId: v1,
          },
          {
            id: uid("c"),
            name: { en: "Morning Virundhu (Breakfast)", ta: "காலை விருந்து" },
            date: d1,
            startTime: "08:30",
            endTime: "10:30",
            endsNextDay: false,
            venueId: v1,
          },
        ],
      };
    },
  },
];

/**
 * Fills any missing required fields without overwriting what the host already entered.
 */
export function smartCompleteMissing(cur: InvitationContent): InvitationContent {
  const preset =
    STUDIO_PRESETS.find((p) => p.category === cur.category) ?? STUDIO_PRESETS[0]!;
  const fallback = preset.build(cur);

  const names = {
    en: cur.names.en.trim() || fallback.names.en,
    ta: cur.names.ta.trim() || fallback.names.ta,
  };
  const title = cur.title.trim() || suggestTitle(names.en, cur.category);
  const venues =
    cur.venues.length > 0
      ? cur.venues.map((v) => ({
          ...v,
          mapLink: v.mapLink.trim() || googleMapsSearchUrl(v.name.en, v.address),
        }))
      : fallback.venues;
  const firstVenueId = venues[0]?.id ?? null;
  const ceremonies =
    cur.ceremonies.length > 0
      ? cur.ceremonies.map((c, idx) => {
          const start = c.startTime || (idx === 0 ? "06:30" : "19:00");
          const end = c.endTime || addHoursToTime(start, 2);
          return {
            ...c,
            date: c.date || futureIsoDate(60),
            startTime: start,
            endTime: end,
            venueId: c.venueId || firstVenueId,
          };
        })
      : fallback.ceremonies.map((c) => ({ ...c, venueId: firstVenueId }));

  return {
    ...cur,
    title,
    names,
    familyLines: cur.familyLines.length > 0 ? cur.familyLines : fallback.familyLines,
    venues,
    ceremonies,
  };
}
