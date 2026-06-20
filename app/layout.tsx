import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "三式问事助手 - 基于奇门遁甲、大六壬、太乙神数的 AI 决策参考工具",
  description: "基于中国传统术数「三式」的 AI 决策参考工具，结合奇门遁甲、大六壬、太乙神数，为您提供决策参考。",
  keywords: "奇门遁甲,大六壬,太乙神数,决策参考,传统文化",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  );
}