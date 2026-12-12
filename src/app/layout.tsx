import type { Metadata } from "next";
import { Baloo_2, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import AccountSync from "@/components/account/AccountSync";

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

export const metadata: Metadata = {
  title: "AJARN — เรียนรู้สู่ฝัน",
  description: "AJARN — a learning journey for young dreamers",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AJARN",
  },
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
        <meta name="theme-color" content="#5B4FCF" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <AccountSync />
      </body>
    </html>
  );
}
