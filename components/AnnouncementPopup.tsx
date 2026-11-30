"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import NoticeContent from "@/components/NoticeContent";

type Notice = {
  id: string;
  title: string;
  content: string;
  created_at: string;
};

const HIDE_KEY = "jellian_notice_hide_today";
const WELCOME_SEEN_PREFIX = "jellian_welcome_notice_seen";

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function AnnouncementPopup() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [hiddenToday, setHiddenToday] = useState(false);
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);

  useEffect(() => {
    setHiddenToday(localStorage.getItem(HIDE_KEY) === todayKey());

    let active = true;
    const loadNotice = async () => {
      const [{ data, error }, { data: userData }] = await Promise.all([
        supabase
          .from("announcements")
          .select("id,title,content,created_at")
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.auth.getUser(),
      ]);

      if (!active || error || !data) return;
      const latestNotice = data as Notice;
      setNotice(latestNotice);

      const user = userData.user;
      if (!user?.id || !user.created_at) return;

      const seenKey = `${WELCOME_SEEN_PREFIX}_${user.id}_${latestNotice.id}`;
      if (localStorage.getItem(seenKey)) return;

      // 공지 게시 이후 가입한 사용자에게만 최초 1회 팝업을 표시합니다.
      if (new Date(user.created_at).getTime() >= new Date(latestNotice.created_at).getTime()) {
        setShowWelcomePopup(true);
      }
    };

    loadNotice();
    return () => {
      active = false;
    };
  }, []);

  const dismissWelcomePopup = () => {
    if (notice) {
      const { data } = { data: null };
      void data;
      // 사용자별·공지별로 확인 상태를 저장해 재방문 시 반복 노출하지 않습니다.
      supabase.auth.getUser().then(({ data: userData }) => {
        if (userData.user?.id) {
          localStorage.setItem(`${WELCOME_SEEN_PREFIX}_${userData.user.id}_${notice.id}`, "1");
        }
      });
    }
    setShowWelcomePopup(false);
  };

  const hideToday = () => {
    localStorage.setItem(HIDE_KEY, todayKey());
    setHiddenToday(true);
  };

  if (!notice) return null;

  const date = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(notice.created_at));

  return (
    <>
      {showWelcomePopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-4 py-6" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-notice-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#9145c9]">
              <span aria-hidden="true">📢</span>
              젤리안 안내
            </div>
            <h2 id="welcome-notice-title" className="text-xl font-extrabold text-[#292238]">{notice.title}</h2>
            <NoticeContent content={notice.content} className="mt-4 text-sm leading-7 text-[#665675]" />
            <button
              type="button"
              onClick={dismissWelcomePopup}
              className="mt-6 w-full rounded-xl bg-[#9145c9] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#7f35b7]"
            >
              확인
            </button>
          </section>
        </div>
      )}

      {!hiddenToday && (
        <section className="mb-5 hidden w-full items-center gap-4 rounded-2xl border border-[#eadcf5] bg-gradient-to-r from-[#fbf5ff] to-white px-4 py-3 shadow-sm md:flex md:px-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0e2ff] text-xl" aria-hidden="true">
            📢
          </span>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#9145c9]">JELLIAN NOTICE</span>
              <span className="text-[11px] text-[#a397ad]">{date}</span>
            </div>
            <h2 className="truncate text-sm font-extrabold text-[#352443]">{notice.title}</h2>
            <p className="mt-1 line-clamp-1 text-xs text-[#766782]">{notice.content}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={hideToday}
              className="rounded-lg px-2 py-2 text-xs font-semibold text-[#93869e] transition-colors hover:bg-[#f6effb] hover:text-[#5e5069]"
            >
              오늘 하루 보지 않기
            </button>
            <Link
              href="/notices"
              className="rounded-lg bg-[#9145c9] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#7f35b7]"
            >
              자세히 보기
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
}
