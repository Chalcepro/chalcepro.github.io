// The hub's content. Add a project here; it shows up in its group, and in
// Highlights if its id is listed in HIGHLIGHTS. Entries without an href are hidden.
const HUB = [
  // group: "portfolio" | "case" | "project"
  { id: "portfolio", group: "portfolio", title: "The All In One", kind: "3D · Character · Motion · Design",
    line: "Characters, scenes, animation, brand and UI work.", href: "portfolio/",
    img: "portfolio/assets/thumbs/rotation.jpg" },
  { id: "ryder", group: "portfolio", title: "Ryder", kind: "Character",
    line: "A post-apocalyptic scavenger, drawn years ago and finally built in 3D.", href: "portfolio/#ryder",
    img: "portfolio/assets/thumbs/rotation.jpg" },
  { id: "brim", group: "case", title: "Brim", kind: "Web app · UI/UX",
    line: "Billing for community boreholes in Nigerian estates. Click through the real app with sample data.",
    href: "brim/", img: "" },
  { id: "hex", group: "project", title: "Hex", kind: "Game engine",
    line: "A node-based game engine, built from scratch.", href: "", img: "" },
  { id: "viewer", group: "project", title: "3D Viewer", kind: "Blender · Three.js",
    line: "Spin my Blender work around yourself, in the browser.", href: "", img: "" },
];
const HIGHLIGHTS = ["brim", "ryder", "portfolio"];
