import type { Metadata, Viewport } from "next";
import { Inter, Be_Vietnam_Pro, Roboto } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const vietnam = Be_Vietnam_Pro({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-vietnam", display: "swap" });
const roboto = Roboto({ subsets: ["latin"], weight: ["400"], variable: "--font-roboto", display: "swap" });

export const metadata: Metadata = {
  title: "KlearStack — Document AI with Fraud, Compliance & Audit Checks Built In",
  description: "Process your messiest documents live. Calculate your savings with KlearStack AI and book a free demo — pilot ready in under 7 hours.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#edf5ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${vietnam.variable} ${roboto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
