import { Montserrat, Lato } from "next/font/google";

// Optimized: Only load font weights that are actually used in the application
// This reduces initial font download size significantly
export const montserrat = Montserrat({
  subsets: ["cyrillic", "latin"],
  variable: "--font-primary",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  preload: true,
});


export const lato = Lato({
  subsets: ["latin"],
  variable: "--font-lato",
  display: "swap",
  weight: ["400", "700"],
  preload: true,
});
