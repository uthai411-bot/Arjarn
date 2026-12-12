// Build Lab badges (listed with every other Botopia badge on the Trophies wall). Earned by building,
// testing, coding the Scout Bot and playing together: never bought.

export const BUILD_BADGES: Array<{ id: string; name: string; how: string; color: string }> = [
  { id: "build-first", name: "First Build", how: "Build something in the Build Lab and test it", color: "#ff8a1f" },
  { id: "build-racer", name: "Speed Racer", how: "Get 3 stars in the car race", color: "#e5383b" },
  { id: "build-storm", name: "Storm Proof", how: "Get 3 stars in the house storm test", color: "#2f6fe0" },
  { id: "build-pilot", name: "Sky Pilot", how: "Get 3 stars in the ring flight", color: "#00a6d6" },
  { id: "build-moon", name: "Moon Lander", how: "Get 3 stars on the moon landing", color: "#7c4dff" },
  { id: "build-all", name: "Master Builder", how: "Build and test all 4 blueprints", color: "#d4a017" },
  { id: "build-finder", name: "Super Finder", how: "Find 50 items for the Build Lab", color: "#43a047" },
  { id: "scout-coder", name: "Scout Coder", how: "Finish every Scout Bot mission", color: "#12a689" },
  { id: "team-build", name: "Team Builders", how: "Finish a team build in a play-together room", color: "#2f6fe0" },
  { id: "show-star", name: "Show & Vote Star", how: "Show your build in a Show & Vote", color: "#ff5ca8" },
  { id: "show-winner", name: "Crowd Favourite", how: "Get the most stars in a Show & Vote", color: "#f5b80f" },
];

/** The badge for 3 stars in each blueprint's test. */
export const STAR_BADGE: Record<string, string> = { car: "build-racer", house: "build-storm", plane: "build-pilot", spaceship: "build-moon" };
