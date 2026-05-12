import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Providers } from "@/components/Providers";
import { Toaster } from "@/components/ui/Toaster";

export const metadata: Metadata = {
  title: {
    default: "Sports Store – Premium Sports Equipment",
    template: "%s | Sports Store",
  },
  description:
    "India's premier sports equipment marketplace. Cricket, Football, Tennis, Basketball, Running gear — all from top brands, delivered to your door.",
  keywords: ["sports store", "cricket equipment", "football boots", "sports gear india", "buy sports equipment online"],
  openGraph: {
    title: "Sports Store – Premium Sports Equipment",
    description: "Shop top-quality sports equipment from leading brands.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Header />
            <main style={{ flex: 1 }}>{children}</main>
            <Footer />
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
