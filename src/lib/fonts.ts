import { Archivo, Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display face. The wdth axis (62–125%) is what enables temperature
// typography: expanded-light "frozen" headings, condensed-black "molten"
// emphasis — see .type-frozen / .type-molten in globals.css.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
});

/** Class names for `<html>`: the root layout and global-error both need them. */
export const fontVariables = `${geistSans.variable} ${geistMono.variable} ${archivo.variable}`;
