import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Invitations — Wedding & Birthday Invitations",
  description:
    "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
  openGraph: {
    title: "Digital Invitations — Wedding & Birthday Invitations",
    description:
      "Create beautiful digital wedding and birthday invitations in minutes, share on WhatsApp, and track RSVPs.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
