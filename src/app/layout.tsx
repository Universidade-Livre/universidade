import Providers from "@/app/providers";
import BackgroundGrid from "@/shared/components/layout/background-grid";
import BetaBanner from "@/shared/components/layout/beta-banner";
import Footer from "@/shared/components/layout/footer";
import Navbar from "@/shared/components/layout/navbar/navbar";
import { SITE_NAME, SITE_URL } from "@/shared/lib/site";
import { cn } from "@/shared/lib/utils";
import "@/styles/globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Exo_2, Roboto } from "next/font/google";
import type { ReactNode } from "react";
import { Suspense } from "react";

const exo2 = Exo_2({
  subsets: ["latin"],
  variable: "--font-exo2",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    "Uma plataforma sem fins lucrativos de apoio de estudantes e conhecimentos em torno de diferentes currículos de código aberto.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description:
      "Uma plataforma sem fins lucrativos de apoio de estudantes e conhecimentos em torno de diferentes currículos de código aberto.",
  },
};

export const Layout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <html lang="pt-BR" className={cn("dark", exo2.variable, roboto.variable)}>
      <body className="min-h-screen">
        <Providers>
          <Suspense fallback={null}>
            <BackgroundGrid />
          </Suspense>
          <div className="relative z-10 min-h-screen flex flex-col">
            <div className="sticky top-0 z-40">
              <Suspense
                fallback={
                  <header className="h-14 border-b border-secondary bg-card" />
                }
              >
                <Navbar />
                <BetaBanner />

              </Suspense>
            </div>
            <main className="flex-1">
              {children}
            </main>
            <Suspense fallback={null}>
              <Footer />
            </Suspense>
          </div>
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
};

export default Layout;
