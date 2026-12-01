import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "고객지원 | 젤리안",
  description: "젤리안 이용 중 궁금한 점이나 오류를 문의할 수 있습니다.",
  robots: { index: false, follow: false },
};

export default function SupportLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
