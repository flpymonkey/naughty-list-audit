import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { Snowfall } from "@/components/snowfall";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#11151C",
};

export const metadata: Metadata = {
  title: "Official 2026 Naughty List Audit 🎅",
  description:
    "8 brutally honest holiday confessions, a live Naughty & Nice leaderboard, and real-time Vouch or Snitch voting for friends.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Naughty Audit",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-drafting-paper text-ink">
        <Snowfall />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
