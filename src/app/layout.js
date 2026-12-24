import { Inter } from "next/font/google";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "Pattern Promotion",
  description: "Rent dresses at an affordable price.",
  // The tab icon follows the device's light or dark setting, not the header toggle.
  // public/favicon.ico is the fallback. In src/app/, Next.js would link it for both settings.
  icons: {
    icon: [
      {
        url: "/images/favicon-light.png",
        type: "image/png",
        sizes: "96x96",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/images/favicon-dark.png",
        type: "image/png",
        sizes: "96x96",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

// Runs before the first paint, so the page never flashes the wrong theme.
// A saved choice (from ThemeToggle) wins; otherwise it follows the device and its changes.
const themeScript = `(function(){try{var d=document.documentElement,s=localStorage.getItem("theme"),m=matchMedia("(prefers-color-scheme: dark)");d.dataset.theme=s||(m.matches?"dark":"light");if(!s)m.addEventListener("change",function(e){if(!localStorage.getItem("theme"))d.dataset.theme=e.matches?"dark":"light"})}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the script above changes data-theme before React hydrates.
    <html lang="en" className={inter.variable} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
