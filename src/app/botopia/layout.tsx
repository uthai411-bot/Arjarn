import ReadyCover from "@/components/botopia/ReadyCover";
import NoGameZoom from "@/components/botopia/NoGameZoom";

export default function BotopiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ReadyCover />
      <NoGameZoom />
    </>
  );
}
