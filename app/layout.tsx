import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Header from "@/components/Header";
import SupportNoticeSidebar from "@/components/SupportNoticeSidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.jellian.com"),
  title: "젤리안 | 신혼부부·맞벌이 부부 공동 가계부",
  description:
    "신혼부부와 맞벌이 부부가 수입, 생활비, 고정·변동지출, 저축과 월별 예산을 함께 기록하는 공동 가계부입니다. 두 사람이 같은 내역을 확인하고 우리 집 돈 관리 기준을 만들어 보세요.",
  alternates: {
    canonical: "https://www.jellian.com",
  },
  keywords: [
    "신혼부부 가계부",
    "부부 가계부",
    "공동 가계부",
    "맞벌이 부부 가계부",
    "생활비 관리",
    "가계부 웹",
    "Jellian",
    "젤리안",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://www.jellian.com",
    siteName: "Jellian",
    title: "젤리안 | 신혼부부·맞벌이 부부 공동 가계부",
    description:
      "신혼부부와 맞벌이 부부가 수입, 생활비, 지출과 저축 예산을 함께 기록하고 관리하는 공동 가계부입니다.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-80YCVLSJCX"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];\nfunction gtag(){window.dataLayer.push(arguments);}\ngtag("js", new Date());\ngtag("config", "G-80YCVLSJCX");`}
        </Script>
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <Header />
        <SupportNoticeSidebar />
        <div className="flex-1 w-full">{children}</div>
      </body>
    </html>
  );
}
