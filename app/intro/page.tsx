import type { Metadata } from "next";
import IntroPage from "@/components/IntroPage";

export const metadata: Metadata = {
  title: "Jellian | 함께 쓰는 돈, 함께 관리하는 가계부",
  description:
    "커플과 가족, 동아리와 소모임이 수입과 지출을 한곳에 기록하는 공유 가계부 젤리안입니다. 멤버 초대, 예산 설정, 달력과 통계로 함께 관리해 보세요.",
  alternates: {
    canonical: "https://www.jellian.com",
  },
};

export default function IntroRoute() {
  return <IntroPage />;
}
