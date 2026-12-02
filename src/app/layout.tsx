import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderFallback, SiteHeader } from "@/components/site-header";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { T } from "@/components/i18n/t";
import { languageScript } from "@/components/i18n/language-toggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // i18n-ignore: both languages already
  title: "Campus Table · 캠퍼스 식탁",
  description: "KAIST campus dining: menus, nutrition and ordering · KAIST 교내 식당 메뉴, 영양 정보와 주문", // i18n-ignore
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning // data-lang / lang are set by languageScript before React loads
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-lg focus:bg-card focus:p-3"><T>본문으로 건너뛰기</T></a>
        <Suspense fallback={<HeaderFallback />}><SiteHeader /></Suspense>
        {children}
      </body>
    </html>
  );
}
