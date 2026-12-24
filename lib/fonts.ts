import { Bricolage_Grotesque, Manrope } from "next/font/google";

// latin-ext: ğ, ş, ı, İ harfleri için gerekli
const heading = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
});

const body = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
});

export const fontVariables = `${heading.variable} ${body.variable}`;
