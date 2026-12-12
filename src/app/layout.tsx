import type { Metadata } from "next";
import { Caveat, Dancing_Script, Fraunces, Homemade_Apple, Indie_Flower, Nunito, Patrick_Hand, Shadows_Into_Light } from "next/font/google";
import { Toaster } from "@/components/Toaster";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const patrick = Patrick_Hand({ variable: "--font-patrick", subsets: ["latin"], weight: "400" });
const shadows = Shadows_Into_Light({ variable: "--font-shadows", subsets: ["latin"], weight: "400" });
const homemade = Homemade_Apple({ variable: "--font-homemade", subsets: ["latin"], weight: "400" });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin"] });
const indie = Indie_Flower({ variable: "--font-indie", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Giftlet — handmade gifts, made virtual",
  description: "Craft virtual handmade gifts — cards, bouquets, photo albums, letters and collages. Make them from scratch or let AI make it for you.",
};

const fontVars = [nunito, fraunces, caveat, patrick, shadows, homemade, dancing, indie].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💌</text></svg>" />
      </head>
      <body className={`${fontVars} antialiased min-h-screen`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
