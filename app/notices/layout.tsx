import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "공지사항 | 젤리안",
  description: "젤리안 서비스의 공지사항과 이용 안내를 확인하세요.",
  robots: { index: false, follow: false },
};

export default function NoticesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
