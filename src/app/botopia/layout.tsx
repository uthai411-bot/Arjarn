import ReadyCover from "@/components/botopia/ReadyCover";
import NoGameZoom from "@/components/botopia/NoGameZoom";
import GameLang from "@/components/botopia/GameLang";

export default function BotopiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GameLang>{children}</GameLang>
      <ReadyCover />
      <NoGameZoom />
    </>
  );
}
