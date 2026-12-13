// The hub's content. Add a project here, then point a list below at its id.
// img = the picture; color = its body colour (pick a strong colour from the picture).
// Entries without an href show "soon" instead of a link.
const HUB = [
  { id: "portfolio", title: "The All In One", kind: "Design · 3D · Motion",
    line: "Characters, scenes, animation, brand and UI: the visual work, all in one place.",
    href: "portfolio/", img: "door/ship.webp", color: "#6a4cf0", cta: "Open the portfolio" },
  { id: "ryder", title: "Ryder", kind: "Character",
    line: "A post-apocalyptic scavenger, drawn years ago and finally built in 3D.",
    href: "portfolio/#ryder", img: "portfolio/assets/thumbs/rotation.jpg", color: "#d9463b" },
  { id: "brim", title: "Brim", kind: "Web app · UI/UX",
    line: "Billing for community boreholes in Nigerian estates, and why it is built the way it is. Click through the real app with sample data.",
    href: "case/brim/", img: "door/brim.webp", color: "#1f9bb8", cta: "Read the case study" },
  { id: "hex", title: "Hex", kind: "Game engine",
    line: "A game engine in C, built from scratch around one workflow: model in Blender, export, and it already looks right.",
    href: "", img: "", color: "#2f7fd9", cta: "See the engine" },
  { id: "reycast", title: "Reycast", kind: "Face tracking",
    line: "Webcam face tracking onto a 3D model, fully offline.", href: "", img: "" },
  { id: "coal", title: "Coal", kind: "AI model",
    line: "A self-made assistant, still in development, intended to see images, hear, and adapt to the person it lives with. Every attempt, the failures too, on one tree.",
    href: "case/coal/", img: "", color: "#e07a3a", cta: "See the timeline" },
];

// the three fanned cards on the Doorway
const FAN = ["ryder", "brim", "hex"];
// Featured: the album stack
const FEATURED = ["ryder", "brim", "portfolio"];  // fallback; the page swaps in a weekly pick
// Design, Case studies, Projects: one hero each
const HERO = { design: "portfolio", case: "brim", projects: "coal" };

// The bus-sign tickers behind each panel: a fresh random order on every visit.
// Faint across the page, bright only where they pass through the panel's big word.
const TICKER = {
  doorway:  ["You are here: the doorway", "Next stop: Featured", "Scroll to step inside", "Doors open",
             "Now entering: Chalcedony's work", "Five stops on this line", "Design · Case studies · Projects ahead"],
  featured: ["Now at: Featured", "The highlights", "Picked by hand", "Previous stop: the doorway",
             "Next stop: Design", "Ryder · Brim · Hex"],
  design:   ["Now at: Design", "The All In One", "Characters · scenes · motion · brand · UI",
             "Next stop: Case studies", "Everything visual lives here"],
  case:     ["Now at: Case studies", "The thinking behind the work", "My thoughts · my ideas · my solutions",
             "Will it work?", "Next stop: Projects"],
  projects: ["Now at: Projects", "Last stop", "Hex · Reycast · Coal", "Built from scratch",
             "An idea for the future", "End of the line: CV and contact below"],
};
