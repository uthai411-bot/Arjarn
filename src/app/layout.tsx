import type { Metadata } from "next";
import { Baloo_2, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import NoVoiceNotice from "@/components/common/NoVoiceNotice";
import StudyClock from "@/components/StudyClock";
import AccountSync from "@/components/account/AccountSync";
import ScheduleGate from "@/components/schedule/ScheduleGate";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const notoThai = Noto_Sans_Thai({
  variable: "--font-notothai",
  subsets: ["thai"],
  weight: ["400", "500", "600", "700", "800"],
});

const DESCRIPTION = "Botopia — build robots, code your way across the islands, and learn every subject at Botopia School.";

export const metadata: Metadata = {
  metadataBase: new URL("https://botopia.samud.ai"),
  // Static default; pages whose title depends on the language set it at runtime (useDocTitle).
  title: "Botopia",
  description: DESCRIPTION,
  applicationName: "Botopia",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Botopia",
  },
  openGraph: {
    type: "website",
    siteName: "Botopia",
    title: "Botopia",
    description: DESCRIPTION,
    url: "/",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Botopia robot on its island" }],
  },
  twitter: { card: "summary", title: "Botopia", description: DESCRIPTION, images: ["/icon-512.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${baloo.variable} ${notoThai.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#2E86DE" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ScheduleGate>{children}</ScheduleGate>
        <AccountSync />
        <StudyClock />
        <NoVoiceNotice />
      </body>
    </html>
  );
}
