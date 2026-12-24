import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "@fontsource-variable/noto-sans-tamil";
import "@fontsource/great-vibes/latin.css";
import "./globals.css";
import "./celebrate.css";
import "./house.css";
import "./jade.css";
import { ProductSurface } from "@/components/ProductSurface";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://invitestudio-in.vercel.app"),
  title: {
    default: "InviteStudio — Design, download & publish interactive invitations",
    template: "%s - InviteStudio",
  },
  description:
    "Design digital invitations, download free PNG or PDF cards, or publish an interactive link with instant RSVP tracking for ₹99.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
    >
      <body className="is-body antialiased"><ProductSurface>{children}</ProductSurface></body>
    </html>
  );
}
