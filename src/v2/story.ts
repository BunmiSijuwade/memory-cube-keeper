import { photos } from "./data";

const px = (id: string, slug: string, w = 1400) =>
  `https://images.pexels.com/photos/${id}/${slug}?auto=compress&cs=tinysrgb&w=${w}`;

/** audio: optional recorded narration for the scene, e.g. "/story/christmas-1.mp3" in the public folder. */
export type Scene = { img: string; alt: string; place: string; line: string; audio?: string };

/** Demo story. Photos are Pexels stock placeholders; the words are sample narration. */
export const christmasInLagos: { title: string; year: string; scenes: Scene[] } = {
  title: "Christmas in Lagos",
  year: "1987",
  scenes: [
    {
      img: photos.danfo,
      alt: "Yellow danfo buses on a busy Lagos road",
      place: "Surulere · Christmas Eve",
      line: "Lagos, Christmas Eve, 1987. Harmattan haze over the road, and every danfo heading home is packed full.",
    },
    {
      img: px("35313939", "pexels-photo-35313939/free-photo-of-festive-church-decorations-with-illuminated-star.jpeg"),
      alt: "A church lit up at night with a large glowing star",
      place: "The church on the corner",
      line: "At the church on the corner, the big star is lit. The choir has been practising for weeks.",
    },
    {
      img: px("36707700", "pexels-photo-36707700/free-photo-of-traditional-nigerian-cooking-over-open-fire.jpeg"),
      alt: "A woman stirring a large pot over an open fire",
      place: "Grandma's compound · morning",
      line: "In Grandma's compound the fire has been going since morning. The jollof pot is the size of a drum.",
    },
    {
      img: px("17952748", "pexels-photo-17952748/free-photo-of-fried-cubes-and-rice-on-white-plate.jpeg"),
      alt: "A plate of jollof rice with fried plantain",
      place: "The kitchen",
      line: "Party jollof, smoky at the bottom, with fried plantain on the side. Everybody wants the bottom of the pot.",
    },
    {
      img: px("4262180", "pexels-photo-4262180.jpeg"),
      alt: "A family gathered around a table sharing a meal",
      place: "Christmas lunch",
      line: "Aunties, uncles, cousins. Plates go round twice, and somebody always says there is more in the kitchen.",
    },
    {
      img: px("34067395", "pexels-photo-34067395/free-photo-of-men-celebrating-in-traditional-nigerian-attire.jpeg"),
      alt: "Men in traditional Nigerian attire smiling together",
      place: "The yard · evening",
      line: "The uncles arrive in their best agbada. Someone turns up the highlife, and Uncle dances first.",
    },
    {
      img: photos.grandma,
      alt: "A grandmother in a yellow scarf holding a young child",
      place: "Grandma's chair",
      line: "Grandma watches it all from her chair. Next Christmas, she says, everybody comes again.",
    },
  ],
};
