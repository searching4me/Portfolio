import type { Metadata, Viewport } from "next";
import { Sora, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const informationFont = Sora({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-information",
});

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-display-face",
});

export const metadata: Metadata = {
  title: "Search — Full-stack Developer",
  description:
    "I'm Search, a full-stack developer from Norway and founder of SearcherStudio. View my projects, skills, and development work.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050807",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${informationFont.variable} ${displayFont.variable}`}
    >
      <head>
        <meta name="darkreader-lock" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
