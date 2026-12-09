import type { Metadata } from "next";
import { Inter, Pinyon_Script, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Digital Invitations - Wedding & Birthday Invitations",
  description:
    "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
  openGraph: {
    title: "Digital Invitations - Wedding & Birthday Invitations",
    description:
      "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${playfair.variable} ${pinyon.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
