"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "@/app/admin/AdminNav";
import { supabase } from "@/lib/supabase";

type UserRow = { user_id: string; email: string | null; nickname: string | null; signup_at: string; is_admin: boolean; transaction_count: number; transaction_count_7d: number; transaction_count_30d: number; last_transaction_at: string | null };
type GroupMember = { user_id: string; nickname: string | null; email: string | null; role: string; joined_at: string };
type GroupRow = { group_id: string; name: string; group_type: string; created_at: string; archived_at: string | null; invite_link_enabled: boolean; member_count: number; invite_join_count: number; invite_join_count_7d: number; members: GroupMember[] };
type GrowthData = { summary: Record<string, number>; users: UserRow[]; groups: GroupRow[]; generated_at: string };
const n = (v: number) => Number(v || 0).toLocaleString("ko-KR");
const dt = (v: string | null) => v ? new Date(v).toLocaleString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "-";

export default function AdminGrowthPage() {
  const [data, setData] = useState<GrowthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) { setAuthorized(false); setError("로그인 후 이용할 수 있습니다."); setLoading(false); return; }
    const { data: adminCheck, error: adminError } = await supabase.rpc("is_jellian_admin");
    if (adminError || adminCheck !== true) { setAuthorized(false); setError("관리자 계정만 접근할 수 있습니다."); setLoading(false); return; }
    setAuthorized(true);
    const { data: result, error: resultError } = await supabase.rpc("get_jellian_admin_growth_stats");
    if (resultError) { setData(null); setError(resultError.message); } else setData(result as GrowthData);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { Promise.resolve().then(load); });
    return () => listener.subscription.unsubscribe();
  }, [load]);

  const s = data?.summary;
  const cards = s ? [
    ["가입 계정", s.total_users, "관리자 계정 포함 전체 가입 수", "명"],
    ["일반 가입자", s.general_users, "관리자 계정 제외", "명"],
    ["거래 기록 사용자", s.transaction_users, "일반 회원 중 거래 1건 이상", "명"],
    ["최근 7일 활성 사용자", s.active_users_7d, "일반 회원 중 최근 7일 거래 등록", "명"],
    ["최근 30일 활성 사용자", s.active_users_30d, "일반 회원 중 최근 30일 거래 등록", "명"],
    ["일반 회원 거래 기록", s.total_transactions, `최근 7일 ${n(s.transactions_7d)}건 · 30일 ${n(s.transactions_30d)}건`, "건"],
    ["전체 모임", s.total_groups, `운영 ${n(s.active_groups)}개 · 보관 ${n(s.archived_groups)}개`, "개"],
    ["최근 7일 생성 모임", s.groups_created_7d, `최근 30일 ${n(s.groups_created_30d)}개 생성`, "개"],
    ["초대 링크 발급 모임", s.invite_link_groups, "초대 링크가 생성된 운영 모임", "개"],
    ["초대 링크 가입 완료", s.invite_joins, `최근 7일 ${n(s.invite_joins_7d)}명 참여`, "명"],
  ] : [];

  return <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7fa] px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <AdminNav />
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold tracking-[0.18em] text-[#9874ad]">JELLIAN BACK OFFICE</p><h1 className="mt-2 text-2xl font-extrabold text-[#292238] sm:text-3xl">서비스 성장 현황</h1><p className="mt-1 text-sm text-[#81768c]">가입 이후 실제 기록과 모임 참여로 이어지는지 확인합니다.</p></div>
        <button onClick={() => void load()} disabled={loading} className="rounded-xl border border-[#e9e2ef] bg-white px-4 py-2.5 text-sm font-bold text-[#665675] disabled:opacity-50">{loading ? "불러오는 중..." : "새로고침"}</button>
      </div>
      {loading ? <div className="rounded-2xl border border-[#eee8f2] bg-white p-12 text-center text-sm text-[#81768c]">성장 통계를 불러오는 중입니다...</div>
      : !authorized ? <div className="rounded-2xl border border-[#eee8f2] bg-white p-10 text-center"><div className="text-3xl">🔒</div><h2 className="mt-3 text-lg font-bold text-[#292238]">접근 권한이 없습니다.</h2><p className="mt-2 text-sm text-[#81768c]">{error}</p><Link href="/" className="mt-5 inline-flex rounded-xl bg-[#9145c9] px-5 py-2.5 text-sm font-bold text-white">메인으로 이동</Link></div>
      : error ? <div className="rounded-2xl border border-red-100 bg-white p-6 text-sm text-red-600">{error}</div>
      : data ? <>
        <section className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(([label, value, note, unit]) => <article key={String(label)} className="rounded-2xl border border-[#eee8f2] bg-white p-5"><p className="text-sm font-semibold text-[#81768c]">{label}</p><p className="mt-2 text-3xl font-extrabold tabular-nums text-[#292238]">{n(Number(value))}<span className="ml-1 text-base">{unit}</span></p><p className="mt-2 text-xs text-[#9a8da5]">{note}</p></article>)}
        </section>
        <section className="mb-5 rounded-2xl border border-[#eee8f2] bg-white p-5">
          <div className="mb-4"><h2 className="text-base font-extrabold text-[#292238]">회원별 가계부 사용 현황</h2><p className="mt-1 text-xs text-[#9a8da5]">거래 등록 수와 마지막 기록 시점 · 최근 거래 사용자 우선</p></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="text-[#81768c]"><tr className="border-b border-[#eee8f2]"><th className="py-3 pr-3">회원</th><th className="py-3 pr-3 text-right">누적 거래</th><th className="py-3 pr-3 text-right">최근 7일</th><th className="py-3 pr-3 text-right">최근 30일</th><th className="py-3 pr-3">가입일</th><th className="py-3">마지막 거래 기록</th></tr></thead><tbody>
            {data.users.map(u => <tr key={u.user_id} className="border-b border-[#f3eff5] last:border-0"><td className="py-3 pr-3"><p className="font-bold text-[#292238]">{u.nickname || "닉네임 없음"}{u.is_admin && <span className="ml-2 rounded-full bg-[#f1e8f8] px-2 py-0.5 text-[10px] font-bold text-[#9145c9]">관리자</span>}</p><p className="mt-1 text-[#9a8da5]">{u.email || "-"}</p></td><td className="py-3 pr-3 text-right font-extrabold tabular-nums">{n(u.transaction_count)}건</td><td className="py-3 pr-3 text-right">{n(u.transaction_count_7d)}건</td><td className="py-3 pr-3 text-right">{n(u.transaction_count_30d)}건</td><td className="py-3 pr-3 text-[#81768c]">{dt(u.signup_at)}</td><td className="py-3 text-[#81768c]">{dt(u.last_transaction_at)}</td></tr>)}
          </tbody></table></div>
          <p className="mt-3 text-xs leading-5 text-[#9a8da5]">회원별 목록에는 관리자 계정도 표시하며, 관리자 배지를 별도로 붙입니다. 상단의 거래 기록 사용자·활성 사용자·거래 건수 통계는 관리자 계정을 제외한 일반 회원만 집계합니다. 로그인 여부가 아니라 실제 거래 등록 여부를 기준으로 하며, 거래 작성 시각(created_at)으로 최근 7일·30일을 계산합니다.</p>
        </section>
        <section className="rounded-2xl border border-[#eee8f2] bg-white p-5">
          <div className="mb-4"><h2 className="text-base font-extrabold text-[#292238]">모임 생성 및 초대 참여 현황</h2><p className="mt-1 text-xs text-[#9a8da5]">모임별 참여자 이름·이메일·역할·가입일과 초대 링크 가입 완료 인원</p></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-xs"><thead className="text-[#81768c]"><tr className="border-b border-[#eee8f2]"><th className="py-3 pr-3">모임</th><th className="py-3 pr-3">상태 / 링크</th><th className="py-3 pr-3">생성일</th><th className="py-3 pr-3 text-right">참여 인원</th><th className="py-3 pr-3 text-right">초대 가입 완료</th><th className="py-3">참여자</th><th className="py-3 text-right">최근 7일</th></tr></thead><tbody>
            {data.groups.map(g => <tr key={g.group_id} className="border-b border-[#f3eff5] last:border-0"><td className="py-3 pr-3"><p className="font-bold text-[#292238]">{g.name}</p><p className="mt-1 text-[#9a8da5]">{g.group_type}</p></td><td className="py-3 pr-3"><p>{g.archived_at ? "보관" : "운영 중"}</p><p className="mt-1 text-[#9a8da5]">{g.invite_link_enabled ? "초대 링크 발급됨" : "초대 링크 없음"}</p></td><td className="py-3 pr-3 text-[#81768c]">{dt(g.created_at)}</td><td className="py-3 pr-3 text-right">{n(g.member_count)}명</td><td className="py-3 pr-3 text-right font-bold">{n(g.invite_join_count)}명</td><td className="py-3 pr-3"><div className="space-y-2">{g.members.length ? g.members.map(m => <div key={m.user_id}><p className="font-semibold text-[#292238]">{m.nickname || "닉네임 없음"} <span className="ml-1 text-[10px] font-medium text-[#9a8da5]">{m.role === "owner" ? "모임장" : "구성원"}</span></p><p className="text-[11px] text-[#9a8da5]">{m.email || "-"} · {dt(m.joined_at)}</p></div>) : <span className="text-[#9a8da5]">참여자 없음</span>}</div></td><td className="py-3 text-right">{n(g.invite_join_count_7d)}명</td></tr>)}
          </tbody></table></div>
          <p className="mt-3 text-xs leading-5 text-[#9a8da5]">참여자에는 모임장과 구성원을 모두 표시합니다. 초대 가입 완료 수는 role이 member인 구성원 기준입니다. 메신저 전송 횟수나 링크 클릭 수는 현재 저장하지 않습니다.</p>
        </section>
        <p className="mt-4 text-right text-[11px] text-[#a99eb1]">마지막 조회: {dt(data.generated_at)}</p>
      </> : null}
    </div>
  </main>;
}
