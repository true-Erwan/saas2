import type { Metadata } from "next";
import { Cormorant_Garamond, Lora, Lato } from "next/font/google";
import "./globals.css";
import EasterEgg from "@/components/EasterEgg";

const cormorant = Cormorant_Garamond({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
});

const lora = Lora({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-lora",
});

const lato = Lato({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-lato",
});

export const metadata: Metadata = {
  title: "SaaS Crash-Test",
  description: "Validez votre idée de SaaS grâce à l'IA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${lora.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative overflow-x-hidden">
        {children}
        <EasterEgg />
      </body>
    </html>
  );
}
