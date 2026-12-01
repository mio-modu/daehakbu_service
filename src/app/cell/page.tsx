import Link from "next/link";
import { notFound } from "next/navigation";
import { 지금역할 } from "@/lib/auth/권한";
import { 나눌예배 } from "@/lib/services/조회";
import { 순목록 } from "@/lib/members/조회";
import { 순나눔판 } from "@/lib/records/조회";
import { 보기좋은날 } from "@/lib/날짜";

/**
 * 순장 나눔판 — 순모임 **맨 앞** 10분에 띄웁니다.
 *
 * 이 화면이 이 앱의 핵심입니다. OBC 요한복음 강의안이 하던 것을 그대로 가져왔습니다.
 * 지난주에 적은 것을 이번 주 맨 처음에 나눕니다. 강의보다, 다른 무엇보다 먼저입니다.
 * 이 순서가 "적어 봐야 아무 일도 안 일어난다"를 구조적으로 막습니다.
 *
 * 이 공동체에 이 칸이 특히 중요한 까닭 —
 *   · 최대 아쉬움이 관계의 문턱입니다. 교역자가 읽어 주는 것으로는 안 풀립니다.
 *     지체끼리 말이 오가야 풀립니다
 *   · 안정·신중형이 대다수입니다. 먼저 말을 못 겁니다. 그런데 "지난주에 적은 걸
 *     읽는다"는 건 먼저 말을 거는 게 아닙니다. **말할 거리를 손에 쥐여 주는 것**입니다
 *
 * 구도는 T04(초대형 한글 한 방)를 빌렸습니다 — 질문 하나가 화면을 지배해야
 * 모임이 그 질문으로 열립니다. 색·글자·그림자 토큰은 T16 그대로입니다.
 */
export const dynamic = "force-dynamic";

export default async function 나눔판({
  searchParams,
}: {
  searchParams: Promise<{ cell?: string }>;
}) {
  const 역할 = await 지금역할();
  // 키가 없으면 404 처럼 보입니다. "키가 틀렸다"는 말도 정보입니다.
  if (!역할) notFound();

  const [{ cell: 고른순 }, 예배, 순들] = await Promise.all([searchParams, 나눌예배(), 순목록()]);

  if (!예배) {
    return (
      <틀>
        <p className="명조 text-lg text-ink">아직 올라온 기록이 없습니다.</p>
        <p className="mt-4 text-base text-muted">주일에 적은 것이 생기면 여기 모입니다.</p>
      </틀>
    );
  }

  // 순을 안 골랐으면 고르게 합니다. 순장은 **자기 순만** 봅니다.
  if (!고른순 || !순들.includes(고른순)) {
    return (
      <틀>
        <p className="느린등장 text-sm tracking-wide text-muted">
          {보기좋은날(예배.날짜)} 예배 기록
        </p>
        <h1 className="명조 느린등장 mt-2 text-xl text-ink">어느 순입니까</h1>
        <hr className="먹선 느린등장 늦게1 mt-6 w-20" />
        <div className="느린등장 늦게1 mt-8 flex flex-wrap gap-2.5">
          {순들.map((s) => (
            <Link
              key={s}
              href={`/cell?${new URLSearchParams({ cell: s })}`}
              className="종이 px-5 py-3 text-base text-surface-ink hover:text-accent"
            >
              {s}
            </Link>
          ))}
        </div>
      </틀>
    );
  }

  const 줄들 = await 순나눔판(예배.id, 고른순);
  const 적은것 = 줄들.filter((r) => r.한장면);

  return (
    <틀>
      <header className="느린등장">
        <p className="text-sm tracking-wide text-muted">
          {고른순} · {보기좋은날(예배.날짜)}
          {예배.본문 ? ` · ${예배.본문}` : ""}
        </p>
      </header>

      {/* ── 이번 주 나눌 질문 — 화면을 지배합니다(T04 구도) ───────── */}
      {예배.나눌질문 ? (
        <section className="mt-7">
          <p className="느린등장 text-xs tracking-widest text-accent">이번 주 나눌 질문</p>
          <h1 className="명조 스밈 mt-4 text-xl leading-snug text-ink sm:text-2xl">
            {예배.나눌질문}
          </h1>
          {예배.나눌본문 && (
            <p className="느린등장 늦게2 mt-5 text-sm text-muted">{예배.나눌본문}</p>
          )}
          {/* OBC 진행 노트 그대로입니다. 조장이 먼저 답하면 그 길이가 그 조의 기준이 됩니다. */}
          <p className="느린등장 늦게2 mt-6 text-sm text-accent2">
            순장이 먼저 · 한 사람 1분 30초 · 전체 8분
          </p>
          {예배.나눌질문둘 && (
            <p className="느린등장 늦게3 mt-5 border-l-2 border-faint pl-4 text-base text-muted">
              이야기가 빨리 끝나면 — {예배.나눌질문둘}
            </p>
          )}
        </section>
      ) : (
        <p className="느린등장 mt-7 text-base text-muted">
          교역자가 아직 나눌 질문을 적지 않았습니다. 지난주 적은 것을 먼저 읽으세요.
        </p>
      )}

      <hr className="먹선 mt-12 w-20" />

      {/* ── 지난주 우리 순이 적은 것 ──────────────────────────────── */}
      <section className="mt-8">
        <h2 className="text-xs tracking-widest text-muted">
          지난주 우리 순이 적은 것
        </h2>
        <p className="mt-2 text-sm text-muted">
          &ldquo;우리 순에서 나눠도 괜찮아요&rdquo;에 체크한 것만 보입니다.
        </p>

        <ol className="mt-7 space-y-4">
          {적은것.map((r, i) => (
            <li key={r.member_id} className={`종이 스밈 px-5 py-6 ${i < 3 ? `늦게${i}` : ""}`}>
              <p className="text-xs tracking-wide text-muted">{r.이름}</p>
              <p className="명조 mt-2.5 text-md text-surface-ink">{r.한장면}</p>
              {r.기도 && (
                <div className="mt-5 border-l-2 border-faint pl-4">
                  <p className="text-xs text-muted">이번 주 기도</p>
                  <p className="mt-1.5 text-base text-surface-ink">{r.기도}</p>
                </div>
              )}
            </li>
          ))}
        </ol>

        {/*
          안 적은 사람도 이름을 보여 줍니다 — **빠뜨리지 않기 위해서**입니다.
          다만 채근하지 않습니다. "아직 안 적음"까지만 적고 **숫자로 세지 않습니다.**
          참여율을 띄우는 순간 숙제가 됩니다.
        */}
        {줄들.some((r) => !r.한장면) && (
          <p className="mt-7 text-sm text-muted">
            아직 안 적음 ·{" "}
            {줄들
              .filter((r) => !r.한장면)
              .map((r) => r.이름)
              .join(" · ")}
          </p>
        )}

        {적은것.length === 0 && (
          <p className="mt-7 text-base text-muted">
            나눠도 괜찮다고 한 글이 아직 없습니다. 질문 하나로 먼저 여세요.
          </p>
        )}
      </section>

      <nav className="안찍음 mt-12 text-sm">
        <Link href="/cell" className="text-muted underline-offset-4 hover:underline">
          다른 순 보기
        </Link>
      </nav>
    </틀>
  );
}

function 틀({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[42rem] px-6 py-12 sm:px-12 sm:py-16">
      {children}
    </main>
  );
}
