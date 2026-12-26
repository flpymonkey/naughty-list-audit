import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Stardos_Stencil,
} from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { Snowfall } from "@/components/snowfall";
import "./globals.css";

const stardosStencil = Stardos_Stencil({
  variable: "--font-stencil",
  subsets: ["latin"],
  weight: ["400", "700"],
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
  themeColor: "#ECD87E",
};

export const metadata: Metadata = {
  title: "Terminal 12 — 2026 After-Hours Naughty Audit",
  description:
    "Eight questions people dodge at dinner. File your 2026 customs declaration, face the room leaderboard, and let friends vouch or snitch.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Terminal 12 Audit",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${stardosStencil.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-drafting-paper text-ink">
        <Snowfall />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
