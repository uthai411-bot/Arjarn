// Botopia parks: the child picks the land next to the Plaza, like picking a track in a racing game.
// They are original lands, inspired by the kinds of places children dream of visiting (a water park,
// a fun fair, a toy-brick town, a harbour, a city of the future). New parks open as the child solves
// levels: their code builds the world, there's nothing to buy.

export type ParkId = "meadow" | "splash" | "fair" | "bricks" | "harbor" | "future";

export interface Park {
  id: ParkId;
  icon: string;
  name: string;
  blurb: string;
  /** levels solved before this park opens */
  need: number;
  color: string;
}

export const PARKS: Park[] = [
  { id: "meadow", icon: "🌳", name: "Sunny Meadow", blurb: "Trees, flowers, a pond and a big tree house.", need: 0, color: "#43a047" },
  { id: "splash", icon: "💦", name: "Splash Park", blurb: "Pools, a giant water slide, fountains and palm trees.", need: 0, color: "#00a6d6" },
  { id: "fair", icon: "🎡", name: "Fun Fair", blurb: "A Ferris wheel, a carousel, a roller coaster and trampolines.", need: 3, color: "#e5383b" },
  { id: "bricks", icon: "🧱", name: "Brick Town", blurb: "Everything is made of giant toy bricks, even the castle.", need: 8, color: "#ffb020" },
  { id: "harbor", icon: "⚓", name: "Harbour Bay", blurb: "Boats, docks, a lighthouse and seagulls.", need: 15, color: "#2f6fe0" },
  { id: "future", icon: "🚀", name: "Future City", blurb: "A monorail, hover cars, glowing towers and a rocket.", need: 25, color: "#7c4dff" },
];

export const isParkId = (v: unknown): v is ParkId => PARKS.some((p) => p.id === v);

export const parkOf = (id: ParkId | undefined): Park => PARKS.find((p) => p.id === id) ?? PARKS[0];
