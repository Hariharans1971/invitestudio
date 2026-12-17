import type { Metadata } from "next";
import { Fraunces, Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { ProductSurface } from "@/components/ProductSurface";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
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
    default: "InviteStudio — Living invitations for Indian celebrations",
    template: "%s · InviteStudio",
  },
  description:
    "Create a beautiful Tamil or English digital invitation with one link — family RSVP, live updates and a ₹99 one-time price.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${notoTamil.variable}`}
    >
      <body className="is-body antialiased"><ProductSurface>{children}</ProductSurface></body>
    </html>
  );
}
