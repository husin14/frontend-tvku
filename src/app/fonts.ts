import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";

// Judul: Bricolage Grotesque (ekspresif). Teks isi: Plus Jakarta Sans (karya foundry Indonesia).
export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const fontBody = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const fontVariables = `${fontDisplay.variable} ${fontBody.variable}`;
