import Link from "next/link";
import { 지금기기, 지금누구 } from "@/lib/auth/권한";
import { 지금예배 } from "@/lib/services/조회";
import { 명단, 사람하나 } from "@/lib/members/조회";
import { 내가적은것, 내기록 } from "@/lib/records/조회";
import { 보기좋은날 } from "@/lib/날짜";
import { 펜과종이 } from "@/components/오브젝트";
import { 이름고르기 } from "./이름고르기";
import { 적기폼 } from "./적기폼";

/**
 * 지체 화면. 키가 없습니다. 모두의 것입니다.
 *
 * 설교가 끝나고 결단 찬양이 흐르는 90초. 두 칸만 적습니다.
 * 이 화면에 **참여율도, 남은 시간 숫자도, 다른 사람의 글도** 없습니다.
 */
export const dynamic = "force-dynamic";

export default async function 오늘({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; empty?: string }>;
}) {
  const [{ done, empty }, 예배, member_id, 기기] = await Promise.all([
    searchParams,
    지금예배(),
    지금누구(),
    지금기기(),
  ]);

  // ── 아직 이번 주 예배가 열리지 않았습니다 ─────────────────────
  if (!예배) {
    return (
      <틀>
        <p className="명조 느린등장 text-lg text-ink">아직 이번 주 예배가 열리지 않았습니다.</p>
        <p className="느린등장 늦게1 mt-4 text-base text-muted">
          주일에 설교가 끝나면 이 화면이 열립니다.
        </p>
      </틀>
    );
  }

  // ── 이름을 아직 안 골랐습니다 ─────────────────────────────────
  if (!member_id) {
    const 사람들 = await 명단();
    return (
      <틀>
        {/* T16 의 초점 — 아날로그 오브젝트. 첫 화면에서 가장 큽니다. */}
        <펜과종이 className="스밈 pointer-events-none absolute right-[-3rem] top-[-1rem] w-[62%] max-w-[18rem] opacity-90 sm:right-0 sm:w-[40%]" />
        <div className="relative">
          <h1 className="명조 느린등장 max-w-[14rem] text-xl text-ink sm:max-w-none sm:text-2xl">
            오늘 남은
            <br />
            한 장면
          </h1>
          <p className="느린등장 늦게1 mt-5 text-base text-muted">
            대학부 예배 기록 · 이름을 한 번만 고르면 다음 주에는 바로 적습니다
          </p>
          <hr className="먹선 느린등장 늦게1 mt-7 w-20" />
          <div className="mt-10">
            <이름고르기 사람들={사람들} />
          </div>
        </div>
      </틀>
    );
  }

  const [사람, 기존] = await Promise.all([
    사람하나(member_id),
    내기록(예배.id, member_id),
  ]);
  const 쌓인것 = 기기 ? await 내가적은것(member_id, 기기) : [];

  return (
    <틀>
      <header className="느린등장">
        <p className="text-sm tracking-wide text-muted">
          {보기좋은날(예배.날짜)}
          {예배.본문 ? ` · ${예배.본문}` : ""}
        </p>
        {예배.설교제목 && (
          <h1 className="명조 mt-1.5 text-lg text-ink sm:text-xl">{예배.설교제목}</h1>
        )}
        {/* 숫자 없는 90초. 끝까지 가도 아무 말도 하지 않습니다. */}
        <div className="mt-5 h-px w-full bg-faint">
          <div className="잉크선 h-px w-full bg-accent opacity-55" />
        </div>
        <p className="mt-2 text-xs text-muted">{사람?.이름}님 · 결단 찬양이 흐르는 동안</p>
      </header>

      {done && (
        <p className="종이 느린등장 mt-7 px-5 py-4 text-base text-surface-ink">
          올렸습니다. 다음 주일 순모임 맨 앞에서 나눕니다.
        </p>
      )}
      {empty && (
        <p className="느린등장 mt-7 text-base text-accent">
          한 장면 칸이 비어 있었습니다. 한 줄이면 충분합니다.
        </p>
      )}

      {예배.열림 ? (
        <적기폼 적을질문={예배.적을질문} 기존={기존} />
      ) : (
        <div className="종이 스밈 mt-7 px-5 py-7">
          <p className="명조 text-md text-surface-ink">이번 주 적는 창문이 닫혔습니다.</p>
          {기존 && (
            <p className="mt-4 text-base text-muted">적어 두신 것은 그대로 있습니다.</p>
          )}
        </div>
      )}

      <nav className="mt-10 flex items-center gap-5 text-sm">
        <Link href="/mine" className="text-accent underline-offset-4 hover:underline">
          내가 적은 것 {쌓인것.length > 0 ? `(${쌓인것.length})` : ""}
        </Link>
        <a href="/who" className="text-muted underline-offset-4 hover:underline">
          내 이름이 아닙니다
        </a>
      </nav>
    </틀>
  );
}

/**
 * 여백이 주인공입니다. T16 의 여백 비율은 60% 이상입니다.
 * 가운데 정렬을 쓰지 않습니다 — 글은 왼쪽 기준선에서 시작합니다.
 */
function 틀({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative mx-auto min-h-dvh w-full max-w-[34rem] overflow-hidden px-6 py-14 sm:px-10 sm:py-20">
      {children}
    </main>
  );
}
