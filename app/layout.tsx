import type { Metadata } from "next";
import { Suspense } from "react";
import { Chakra_Petch, Sora } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const sora = Sora({
  variable: "--font-sans",
  subsets: ["latin"],
});

const display = Chakra_Petch({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "VOLT — gestão white-label para o esporte",
  description:
    "Protótipo de gestão para academias, estúdios, boxes, escolas de natação, dojos e arenas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sora.variable} ${display.variable} dark h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <Providers>
          <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Carregando a operação...</div>}>
            {children}
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
