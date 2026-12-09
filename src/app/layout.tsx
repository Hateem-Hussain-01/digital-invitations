import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Invitations — Wedding & Birthday Invitation Designs",
  description:
    "Beautiful digital wedding and birthday invitations with live countdowns and working RSVP.",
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
