// Demo content for the v0.2 concept pages. Photos are free Pexels stock used as placeholders.
const px = (id: string, slug: string, w = 600) =>
  `https://images.pexels.com/photos/${id}/${slug}?auto=compress&cs=tinysrgb&w=${w}`;

export const photos = {
  danfo: px("5409303", "pexels-photo-5409303.jpeg", 1200),
  crossing: px("27778441", "pexels-photo-27778441/free-photo-of-sisi-eko.jpeg"),
  market: px("16155217", "pexels-photo-16155217/free-photo-of-crowded-city-street.jpeg"),
  tokyo: px("30780336", "pexels-photo-30780336/free-photo-of-bustling-night-street-scene-in-tokyo-japan.jpeg"),
  brooklyn: px("38103469", "pexels-photo-38103469/free-photo-of-historic-brooklyn-brownstone-under-golden-light.jpeg"),
  grandma: px("27599431", "pexels-photo-27599431/free-photo-of-a-woman-in-a-yellow-scarf-and-a-child.jpeg"),
  family: px("33900409", "pexels-photo-33900409/free-photo-of-nigerian-family-in-traditional-attire.jpeg"),
};

/** Cube tiles: 8 different photos per face, small size for speed. */
const cube = (path: string) => `https://images.pexels.com/photos/${path}?auto=compress&cs=tinysrgb&w=320`;

export type CubeFace = { name: string; count: string; imgs: string[] };

export const cubeFaces: CubeFace[] = [
  { name: "BROOKLYN", count: "74 PHOTOS", imgs: [cube("38103469/pexels-photo-38103469/free-photo-of-historic-brooklyn-brownstone-under-golden-light.jpeg"), cube("34437212/pexels-photo-34437212/free-photo-of-vintage-carousel-top-in-new-york-city.jpeg"), cube("14344440/pexels-photo-14344440.jpeg"), cube("32117624/pexels-photo-32117624/free-photo-of-charming-tree-lined-urban-street-view-with-brownstones.jpeg"), cube("35993130/pexels-photo-35993130/free-photo-of-brooklyn-bridge-and-manhattan-skyline-view.jpeg"), cube("40797888/pexels-photo-40797888/free-photo-of-autumn-day-at-the-boathouse-in-prospect-park.jpeg"), cube("27462439/pexels-photo-27462439/free-photo-of-a-man-walking-past-a-ferris-wheel.jpeg"), cube("30881926/pexels-photo-30881926/free-photo-of-williamsburg-bridge-over-the-east-river-in-nyc.jpeg")] },
  { name: "LAGOS", count: "214 PHOTOS", imgs: [cube("5409303/pexels-photo-5409303.jpeg"), cube("22681398/pexels-photo-22681398/free-photo-of-aerial-view-of-the-carter-bridge-connecting-lagos-island-to-the-mainland.jpeg"), cube("27778441/pexels-photo-27778441/free-photo-of-sisi-eko.jpeg"), cube("37405043/pexels-photo-37405043/free-photo-of-modern-lagos-skyline-with-watercraft-in-lagoon.jpeg"), cube("16155217/pexels-photo-16155217/free-photo-of-crowded-city-street.jpeg"), cube("38784175/pexels-photo-38784175/free-photo-of-aerial-view-of-bustling-lagos-cityscape-at-sunset.jpeg"), cube("30583818/pexels-photo-30583818/free-photo-of-bustling-lagos-street-market-scene-at-sunset.jpeg"), cube("41353479/pexels-photo-41353479/free-photo-of-aerial-view-of-lagos-cityscape-and-landmark-skyline.jpeg")] },
  { name: "TOKYO", count: "58 PHOTOS", imgs: [cube("39978661/pexels-photo-39978661/free-photo-of-aerial-view-of-bustling-shibuya-crossing-at-night.jpeg"), cube("35589766/pexels-photo-35589766/free-photo-of-iconic-sensoji-temple-pagoda-in-asakusa-tokyo.jpeg"), cube("30780336/pexels-photo-30780336/free-photo-of-bustling-night-street-scene-in-tokyo-japan.jpeg"), cube("27164620/pexels-photo-27164620/free-photo-of-minato-city-in-tokyo-japan.jpeg"), cube("35073299/pexels-photo-35073299/free-photo-of-sensoji-temple-red-lantern-in-asakusa-tokyo.jpeg"), cube("3800121/pexels-photo-3800121.jpeg"), cube("40566520/pexels-photo-40566520/free-photo-of-bustling-tokyo-street-with-skytree-view.jpeg"), cube("37126955/pexels-photo-37126955/free-photo-of-bustling-tokyo-street-at-twilight-with-neon-lights.jpeg")] },
  { name: "FAMILY", count: "96 PHOTOS", imgs: [cube("27599431/pexels-photo-27599431/free-photo-of-a-woman-in-a-yellow-scarf-and-a-child.jpeg"), cube("4262180/pexels-photo-4262180.jpeg"), cube("33900409/pexels-photo-33900409/free-photo-of-nigerian-family-in-traditional-attire.jpeg"), cube("34067395/pexels-photo-34067395/free-photo-of-men-celebrating-in-traditional-nigerian-attire.jpeg"), cube("4262183/pexels-photo-4262183.jpeg"), cube("35117349/pexels-photo-35117349/free-photo-of-colorful-nigerian-wedding-celebration-portrait.jpeg"), cube("4262011/pexels-photo-4262011.jpeg"), cube("4262182/pexels-photo-4262182.jpeg")] },
  { name: "CHRISTMAS", count: "41 PHOTOS", imgs: [cube("35313939/pexels-photo-35313939/free-photo-of-festive-church-decorations-with-illuminated-star.jpeg"), cube("17952748/pexels-photo-17952748/free-photo-of-fried-cubes-and-rice-on-white-plate.jpeg"), cube("29407651/pexels-photo-29407651/free-photo-of-festive-pine-tree-with-warm-glowing-lights.jpeg"), cube("36707700/pexels-photo-36707700/free-photo-of-traditional-nigerian-cooking-over-open-fire.jpeg"), cube("40262791/pexels-photo-40262791/free-photo-of-grilled-chicken-with-jollof-rice-and-vegetables.jpeg"), cube("13994299/pexels-photo-13994299.jpeg"), cube("676303/pexels-photo-676303.jpeg"), cube("4262174/pexels-photo-4262174.jpeg")] },
  { name: "NEW YORK", count: "63 PHOTOS", imgs: [cube("19928114/pexels-photo-19928114/free-photo-of-sidewalk-in-rain-in-new-york.jpeg"), cube("30718338/pexels-photo-30718338/free-photo-of-foggy-scene-at-jane-s-carousel-in-brooklyn.jpeg"), cube("10471860/pexels-photo-10471860.jpeg"), cube("6721226/pexels-photo-6721226.jpeg"), cube("36611085/pexels-photo-36611085/free-photo-of-tourists-on-brooklyn-bridge-in-new-york-city.jpeg"), cube("19928145/pexels-photo-19928145/free-photo-of-mural-on-building-wall-in-new-york.jpeg"), cube("11154390/pexels-photo-11154390.jpeg"), cube("6472211/pexels-photo-6472211.jpeg")] },
];

type Clip = { x: string; w: string; t: string; o: number; imgs?: { src: string; round?: boolean }[]; story?: boolean };
export type Lane = { n: string; count: string; pct: string; c: string; bg: string; clips: Clip[] };

export const chapters = [
  { n: "EARLY YEARS", y: "1979–83", w: "22%", c: "#8E9099" },
  { n: "SURULERE", y: "1984–88", w: "28%", c: "#F5B94F" },
  { n: "SCHOOL", y: "1989–92", w: "26%", c: "#79D3E4" },
  { n: "THE MOVE", y: "1993–95", w: "24%", c: "#F08CA8" },
];

export const lanes: Lane[] = [
  { n: "Places", count: "5", pct: "80%", c: "#F5B94F", bg: "#3A2E17", clips: [
    { x: "1%", w: "19%", t: "Ebute Metta flat", o: 0.85, imgs: [{ src: photos.market }] },
    { x: "23%", w: "26%", t: "Surulere street", o: 1, imgs: [{ src: photos.crossing }] },
    { x: "51%", w: "24%", t: "Boarding school", o: 0.55 } ] },
  { n: "People", count: "7", pct: "55%", c: "#F08CA8", bg: "#3A2029", clips: [
    { x: "6%", w: "40%", t: "Grandma, Mum, cousins", o: 1, imgs: [{ src: photos.grandma, round: true }, { src: photos.family, round: true }] },
    { x: "52%", w: "20%", t: "2 unnamed", o: 0.55 } ] },
  { n: "Photos", count: "214", pct: "90%", c: "#E8E6E1", bg: "#2A2C31", clips: [
    { x: "2%", w: "14%", t: "38", o: 0.8, imgs: [{ src: photos.market }] },
    { x: "22%", w: "27%", t: "121", o: 1, imgs: [{ src: photos.danfo }, { src: photos.crossing }, { src: photos.grandma }, { src: photos.family }] },
    { x: "52%", w: "22%", t: "55", o: 0.8, imgs: [{ src: photos.family }, { src: photos.market }] } ] },
  { n: "Voice notes", count: "4", pct: "40%", c: "#C6F25A", bg: "#28331A", clips: [
    { x: "30%", w: "9%", t: "0:42", o: 1 }, { x: "40%", w: "7%", t: "1:10", o: 1 } ] },
  { n: "Music of the time", count: "12", pct: "60%", c: "#B79CF2", bg: "#2A2440", clips: [
    { x: "10%", w: "38%", t: "Highlife and juju on the radio", o: 1 }, { x: "50%", w: "26%", t: "School choir", o: 0.7 } ] },
  { n: "Sky and season", count: "auto", pct: "100%", c: "#79D3E4", bg: "#1B3038", clips: [
    { x: "0%", w: "100%", t: "Rainy · harmattan · rainy · harmattan", o: 0.7 } ] },
  { n: "Stories", count: "3", pct: "30%", c: "#8FD9A8", bg: "#1E3326", clips: [
    { x: "25%", w: "22%", t: "▶ Christmas in Lagos", o: 1, story: true } ] },
];

export const copilotPrompts = [
    "Make a 60-second film of Lagos for Mum’s birthday",
  "Who is missing from the 1990 photos? Ask the family",
  "Add the music that was playing that year",
];

/* ---------- Studio (own direction): chapters, moments and years ---------- */
const faceImgs = (name: string) => cubeFaces.find((f) => f.name === name)?.imgs ?? [];
const big = (url: string) => url.replace("w=320", "w=1400");

export type Badge = "voice" | "story" | "music" | "people";
export type YearTile = { label: string; img: string; faded: boolean; badges: Badge[] };
export type Chapter = {
  id: string;
  chip: string;
  title: string;
  sub: string;
  people: number;
  restored: number;
  moment: {
    img: string;
    alt: string;
    title: string;
    when: string;
    extra: string;
    quote?: string;
    voice?: string;
    story?: boolean;
  };
  years: YearTile[];
  selected: number;
};

const lagosImgs = [...faceImgs("LAGOS"), ...faceImgs("FAMILY")];
const brooklynImgs = faceImgs("BROOKLYN");
const tokyoImgs = faceImgs("TOKYO");

export const studioChapters: Chapter[] = [
  {
    id: "lagos",
    chip: "Lagos",
    title: "Lagos, childhood",
    sub: "Surulere · 1984–1988 · 214 photos",
    people: 7,
    restored: 82,
    moment: {
      img: photos.danfo,
      alt: "Yellow danfo buses on a busy Lagos road",
      title: "The danfo stop, the week before Christmas",
      when: "14 Dec 1987 · 5:40 pm",
      extra: "Harmattan haze",
      quote: "We always got off one stop early for puff-puff.",
      voice: "Grandma · 0:42",
      story: true,
    },
    years: Array.from({ length: 17 }, (_, i) => {
      const y = 1979 + i;
      const badges: Badge[] = [];
      if (y === 1986 || y === 1987) badges.push("voice");
      if (y === 1987) badges.push("story");
      if (y >= 1985 && y <= 1989) badges.push("music");
      if (y >= 1984 && y <= 1988) badges.push("people");
      return { label: String(y), img: lagosImgs[i % lagosImgs.length], faded: y < 1984 || (y > 1988 && y < 1993), badges };
    }),
    selected: 8,
  },
  {
    id: "tokyo",
    chip: "Tokyo",
    title: "Tokyo, 2022",
    sub: "Shibuya, Asakusa, Shinjuku · 12 days · 58 photos",
    people: 2,
    restored: 58,
    moment: {
      img: big(tokyoImgs[0] ?? photos.tokyo),
      alt: "Shibuya Crossing at night from above",
      title: "Shibuya Crossing, first night",
      when: "14 Mar 2022 · 9:10 pm",
      extra: "Light rain",
    },
    years: tokyoImgs.map((img, i) => ({ label: `Day ${i + 1}`, img, faded: i > 5, badges: i === 1 ? ["people"] : [] })),
    selected: 0,
  },
  {
    id: "brooklyn",
    chip: "Brooklyn",
    title: "Brooklyn, home",
    sub: "Brownstones to Coney Island · 2019–2026 · 74 photos",
    people: 4,
    restored: 34,
    moment: {
      img: big(brooklynImgs[1] ?? photos.brooklyn),
      alt: "Jane's Carousel in Brooklyn",
      title: "Jane's Carousel, Sunday afternoon",
      when: "Jun 2024 · 4:20 pm",
      extra: "Sunny",
    },
    years: brooklynImgs.map((img, i) => ({ label: String(2019 + i), img, faded: i === 1 || i === 2, badges: i === 5 ? ["people", "music"] : [] })),
    selected: 5,
  },
];

export const familyPeople = [
  { name: "Grandma", img: photos.grandma, pos: "50% 25%" },
  { name: "Mum", img: photos.family, pos: "30% 30%" },
  { name: "Aunty", img: photos.crossing, pos: "60% 50%" },
];
