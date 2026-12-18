import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { ProductSurface } from "@/components/ProductSurface";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "InviteStudio — Design, download & publish interactive invitations",
    template: "%s · InviteStudio",
  },
  description:
    "Design digital invitations like Canva, download free PNG or PDF cards, or publish an interactive link with instant RSVP tracking for ₹99.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${notoTamil.variable}`}
    >
      <body className="is-body antialiased"><ProductSurface>{children}</ProductSurface></body>
    </html>
  );
}
