"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function InviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code");
  const hasStarted = useRef(false);

  const [status, setStatus] = useState("초대장 확인 중...");

  useEffect(() => {
    const joinGroup = async () => {
      if (hasStarted.current) return;
      hasStarted.current = true;

      if (!code) {
        setStatus("잘못된 초대 링크");
        return;
      }

      setStatus("로그인 상태 확인 중...");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        localStorage.setItem("pendingInvite", window.location.href);
        alert("로그인이 필요합니다.");
        router.push("/");
        return;
      }

      // 로그인 후 초대 페이지로 돌아왔다면 이전 초대 주소를 재사용하지 않도록 정리합니다.
      localStorage.removeItem("pendingInvite");
      setStatus("모임 가입 처리 중...");

      // 초대 코드 검증과 멤버 등록은 RLS를 우회하지 않는 제한된 DB 함수에서 처리합니다.
      // 초대받은 사용자는 아직 모임 멤버가 아니므로 groups 테이블을 직접 조회할 수 없습니다.
      const { data, error } = await supabase.rpc("join_group_by_invite_code", {
        p_invite_code: code,
      });

      if (error) {
        if (error.code === "P0002") {
          alert("초대 코드가 유효하지 않거나 모임이 보관된 상태입니다.");
        } else if (error.code === "42501") {
          alert("현재 계정은 모임에 가입할 수 없습니다. 관리자에게 문의해주세요.");
        } else {
          alert("가입 실패: " + error.message);
        }

        router.push("/");
        return;
      }

      const group = Array.isArray(data) ? data[0] : data;

      if (!group) {
        alert("모임 가입 결과를 확인하지 못했습니다. 다시 시도해주세요.");
        router.push("/");
        return;
      }

      if (group.already_member) {
        alert("이미 가입된 그룹입니다.");
      } else {
        alert(`${group.group_name} 그룹에 가입되었습니다.`);
      }

      router.push("/");
    };

    void joinGroup();
  }, [code, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-lg">{status}</div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <InviteContent />
    </Suspense>
  );
}
