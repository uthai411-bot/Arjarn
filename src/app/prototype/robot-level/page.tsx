import { redirect } from "next/navigation";
import { islandHref } from "@/lib/game/world";

// The first prototype URL. Loop Island now lives inside the full island world.
export default function RobotLevelPrototypePage() {
  redirect(islandHref("loops"));
}
