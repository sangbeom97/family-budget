import Link from "next/link";
import type { Dispatch, SetStateAction } from "react";
import type { MainTab, AccountViewMode } from "@/hooks/useAppNavigationState";

type AccountFilter = "all" | "income" | "fixed" | "variable" | "allowance" | "saving";

type AccountMenuItem = {
  id: AccountFilter | "year" | "budget" | "list" | "calendar";
  label: string;
  icon: string;
  filter?: AccountFilter;
  view: AccountViewMode;
};

const accountMenuItems = [
  { id: "all", label: "전체", icon: "📊", filter: "all", view: "list" },
  { id: "income", label: "수입", icon: "💰", filter: "income", view: "list" },
  { id: "fixed", label: "고정지출", icon: "🏠", filter: "fixed", view: "list" },
  { id: "variable", label: "변동지출", icon: "🛒", filter: "variable", view: "list" },
  { id: "allowance", label: "용돈", icon: "💳", filter: "allowance", view: "list" },
  { id: "saving", label: "저축", icon: "🐷", filter: "saving", view: "list" },
  { id: "year", label: "연요약", icon: "📈", view: "year" },
  { id: "budget", label: "예산", icon: "🎯", view: "budget" },
  { id: "list", label: "리스트", icon: "📋", view: "list" },
  { id: "calendar", label: "달력", icon: "📅", view: "calendar" },
] satisfies AccountMenuItem[];

const managementMenuItems = [
  { id: "category", label: "카테고리 관리", icon: "📁" },
  { id: "members", label: "그룹 멤버", icon: "👥" },
  { id: "archived", label: "해체된 모임 관리", icon: "🗑️" },
] satisfies Array<{
  id: Exclude<MainTab, "account">;
  label: string;
  icon: string;
}>;

type Props = {
  mainTab: MainTab;
  setMainTab: Dispatch<SetStateAction<MainTab>>;
  filter: string;
  setFilter: Dispatch<SetStateAction<string>>;
  view: AccountViewMode;
  setView: Dispatch<SetStateAction<AccountViewMode>>;
  role: string;
  isSidebarOpen: boolean;
  setIsSidebarOpen: Dispatch<SetStateAction<boolean>>;
};

export default function AppSidebar({
  mainTab,
  setMainTab,
  filter,
  setFilter,
  view,
  setView,
  role,
  isSidebarOpen,
  setIsSidebarOpen,
}: Props) {
  const selectAccountView = (nextView: AccountViewMode, nextFilter = "all") => {
    setMainTab("account");
    setFilter(nextFilter);
    setView(nextView);
    setIsSidebarOpen(false);
  };

  const isListActive = mainTab === "account" && view === "list" && filter === "all";
  const isBudgetActive = mainTab === "account" && view === "budget";
  const isCalendarActive = mainTab === "account" && view === "calendar";

  return (
    <>
      {/* 모바일 메뉴 배경 */}
      {isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          aria-label="메뉴 닫기"
        />
      )}

      {/* 전체 메뉴: 모바일에서는 보조 메뉴, PC에서는 접이식 사이드바 */}
      <aside
        id="app-navigation"
        aria-label="앱 메뉴"
        className={`sidebar-scrollbar-hidden group fixed left-0 top-14 z-50 flex h-[calc(100vh-3.5rem)] supports-[height:100dvh]:h-[calc(100dvh-3.5rem)] w-64 flex-col overflow-x-hidden overflow-y-auto overscroll-contain border-r border-[#f0e8f5] bg-white p-3 shadow-lg transition-all duration-200 md:top-16 md:h-[calc(100vh-4rem)] md:supports-[height:100dvh]:h-[calc(100dvh-4rem)] md:w-16 md:shadow-sm md:hover:w-56 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="mb-4 px-3 py-2 text-xs font-bold text-[#81768c] md:opacity-0 md:group-hover:opacity-100">
          MAIN MENU
        </div>

        <div className="mb-2 px-3 text-xs font-bold text-[#81768c] md:opacity-0 md:group-hover:opacity-100">
          가계부
        </div>

        {accountMenuItems
          .filter((item) => item.id !== "budget" || role !== "member")
          .map((item) => {
            const active =
              mainTab === "account" &&
              (item.filter
                ? filter === item.filter && view === item.view
                : view === item.view);

            return (
              <button
                key={item.id}
                onClick={() => selectAccountView(item.view, item.filter ?? "all")}
                aria-current={active ? "page" : undefined}
                className={`mb-1 flex h-11 min-h-11 w-full shrink-0 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition-all ${
                  active
                    ? "bg-[#f3e8ff] text-[#9145c9]"
                    : "text-[#665675] hover:bg-[#fffaff]"
                }`}
              >
                <span className="flex w-7 shrink-0 items-center justify-center text-lg">
                  {item.icon}
                </span>
                <span className="whitespace-nowrap md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
                  {item.label}
                </span>
              </button>
            );
          })}

        <div className="my-3 border-t border-[#f0e8f5]" />

        {managementMenuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setMainTab(item.id);
              setIsSidebarOpen(false);
            }}
            aria-current={mainTab === item.id ? "page" : undefined}
            className={`mb-1 flex h-11 min-h-11 w-full shrink-0 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition-all ${
              mainTab === item.id
                ? "bg-[#f3e8ff] text-[#9145c9]"
                : "text-[#665675] hover:bg-[#fffaff]"
            }`}
          >
            <span className="flex w-7 shrink-0 items-center justify-center text-lg">
              {item.icon}
            </span>
            <span className="whitespace-nowrap md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
              {item.label}
            </span>
          </button>
        ))}

        <div className="my-3 border-t border-[#f0e8f5]" />

        <Link
          href="/support"
          onClick={() => setIsSidebarOpen(false)}
          className="mb-1 flex h-11 min-h-11 w-full shrink-0 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-[#665675] transition-all hover:bg-[#fffaff]"
        >
          <span className="flex w-7 shrink-0 items-center justify-center text-lg">💬</span>
          <span className="whitespace-nowrap md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
            고객지원
          </span>
        </Link>

        <Link
          href="/notices"
          onClick={() => setIsSidebarOpen(false)}
          className="mb-1 flex h-11 min-h-11 w-full shrink-0 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-[#665675] transition-all hover:bg-[#fffaff]"
        >
          <span className="flex w-7 shrink-0 items-center justify-center text-lg">📢</span>
          <span className="whitespace-nowrap md:opacity-0 md:transition-opacity md:group-hover:opacity-100">
            공지사항
          </span>
        </Link>
      </aside>

      {/* 모바일 하단 탭: 앱 전환을 고려한 고정 탐색 영역 */}
      <nav
        aria-label="주요 메뉴"
        className={`fixed inset-x-0 bottom-0 z-30 grid ${role === "member" ? "grid-cols-3" : "grid-cols-4"} border-t border-[#e6e3e7] bg-white/95 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] shadow-[0_-4px_16px_rgba(35,25,45,0.06)] backdrop-blur-md md:hidden`}
      >
        <button
          type="button"
          onClick={() => selectAccountView("list")}
          aria-current={isListActive ? "page" : undefined}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            isListActive ? "text-[#796982]" : "text-[#85818a]"
          }`}
        >
          <span className="text-xl leading-6">📋</span>
          <span>내역</span>
        </button>

        {role !== "member" && (
          <button
            type="button"
            onClick={() => selectAccountView("budget")}
            aria-current={isBudgetActive ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
              isBudgetActive ? "text-[#796982]" : "text-[#85818a]"
            }`}
          >
            <span className="text-xl leading-6">🎯</span>
            <span>예산</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => selectAccountView("calendar")}
          aria-current={isCalendarActive ? "page" : undefined}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            isCalendarActive ? "text-[#796982]" : "text-[#85818a]"
          }`}
        >
          <span className="text-xl leading-6">📅</span>
          <span>달력</span>
        </button>

        <button
          type="button"
          onClick={() => setIsSidebarOpen((open) => !open)}
          aria-expanded={isSidebarOpen}
          aria-controls="app-navigation"
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            isSidebarOpen ? "text-[#796982]" : "text-[#85818a]"
          }`}
        >
          <span className="text-xl leading-6">☰</span>
          <span>메뉴</span>
        </button>
      </nav>
    </>
  );
}
