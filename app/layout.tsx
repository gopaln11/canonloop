import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";

const sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Fraunces({
  variable: "--font-display-face",
  subsets: ["latin"],
});

const tamil = Noto_Sans_Tamil({
  variable: "--font-tamil-face",
  subsets: ["tamil"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Canonloop",
  description:
    "A spec-driven bench for videos you can monetize. Inputs and references become a story, a structure, and a HyperFrames composition.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${display.variable} ${tamil.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
