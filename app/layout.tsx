import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import ScholarlyApp from "@/components/ScholarlyApp";

export const metadata: Metadata = {
  title: "K1 Academy — Scholarly",
  description: "Scholarly student attendance & class manager for K1 Academy",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#063a35",
};

/* set the saved theme before first paint (no dark-mode flash) */
const themeScript = `try{var t=localStorage.getItem("scholarly-theme");if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ScholarlyApp>{children}</ScholarlyApp>
      </body>
    </html>
  );
}
