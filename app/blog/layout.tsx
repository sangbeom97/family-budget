import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "공유 가계부 사용 방법 | 젤리안 이용 가이드",
  description:
    "젤리안 공유 가계부 사용 방법을 안내합니다. 부부·가족·모임 가계부 만들기, 멤버 초대, 수입과 지출 기록, 예산·통계 확인, Excel 가져오기와 내보내기까지 단계별로 살펴보세요.",
  alternates: {
    canonical: "https://www.jellian.com/blog",
  },
  openGraph: {
    type: "article",
    locale: "ko_KR",
    url: "https://www.jellian.com/blog",
    siteName: "Jellian",
    title: "공유 가계부 사용 방법 | 젤리안 이용 가이드",
    description:
      "가계부 만들기부터 멤버 초대, 거래 기록, 예산 관리와 Excel 활용까지 젤리안 사용 방법을 안내합니다.",
  },
};

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
