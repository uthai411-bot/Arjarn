import ReadyCover from "@/components/botopia/ReadyCover";

export default function BotopiaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ReadyCover />
    </>
  );
}
