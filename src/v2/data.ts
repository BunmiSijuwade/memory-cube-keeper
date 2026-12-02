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

export type CubeFace = { name: string; count: string; imgs: string[] };

export const cubeFaces: CubeFace[] = [
  { name: "SURULERE", count: "121 PHOTOS", imgs: [photos.crossing, photos.danfo, photos.market, photos.grandma, photos.family] },
  { name: "TOKYO", count: "58 PHOTOS", imgs: [photos.tokyo] },
  { name: "BROOKLYN", count: "74 PHOTOS", imgs: [photos.brooklyn] },
  { name: "FAMILY", count: "96 PHOTOS", imgs: [photos.grandma, photos.family] },
  { name: "MARKET", count: "38 PHOTOS", imgs: [photos.market, photos.danfo] },
  { name: "LAGOS", count: "214 PHOTOS", imgs: [photos.danfo, photos.crossing] },
];

type Clip = { x: string; w: string; t: string; o: number; imgs?: { src: string; round?: boolean }[] };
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
    { x: "25%", w: "20%", t: "“Christmas at Grandma’s”", o: 1 } ] },
];

export const copilotPrompts = [
  "Walk me down our Surulere street the Christmas I was eight",
  "Make a 60-second film of Lagos for Mum’s birthday",
  "Who is missing from the 1990 photos? Ask the family",
  "Add the music that was playing that year",
];
