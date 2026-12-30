import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Noto_Sans_Bengali, JetBrains_Mono } from "next/font/google";
import "./globals.css";
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], weight: ["400","500","600","700"], variable: "--font-bengali", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
export const metadata: Metadata = { title: "Scholarly — K1 Academy", description: "Student Attendance & Class Manager" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#062825" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={`${jakarta.variable} ${bengali.variable} ${mono.variable}`} suppressHydrationWarning><body>{children}</body></html>);
}
