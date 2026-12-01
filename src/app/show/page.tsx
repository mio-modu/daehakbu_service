import Link from "next/link";
import { notFound } from "next/navigation";
import { 지금역할 } from "@/lib/auth/권한";
import { 예배하나, 지금예배 } from "@/lib/services/조회";
import { 고른것 } from "@/lib/records/조회";
import { 보기좋은날 } from "@/lib/날짜";

/**
 * 설교 때 띄울 화면. 프로젝터입니다.
 *
 * 예배 순서에서 이 화면이 뜨는 자리 —
 *   봉헌 → 【 지난주의 응답 】 2분 → 설교 → 【 오늘 남은 한 줄 】 90초 → 결단 찬양
 *
 * 교역자가 말하고 지체는 듣기만 합니다. **이름은 부르지 않습니다** —
 * 본인이 "이름을 밝혀도 괜찮아요"에 체크한 것만 이름이 뜹니다.
 *
 * 구도는 T06(여백 70%, 초대형 한 덩어리)을 빌렸습니다. 멀리서 읽는 화면이라
 * 한 화면에 하나만 둡니다. 색·글자 토큰은 T16 그대로입니다 —
 * 종이 바탕이 밝아서 예배당에서 글자가 또렷하게 읽힙니다.
 */
export const dynamic = "force-dynamic";

export default async function 띄움({
  searchParams,
}: {
  searchParams: Promise<{ svc?: string }>;
}) {
  if ((await 지금역할()) !== "pastor") notFound();
  const { svc: 고른예배 } = await searchParams;

  const 예배 = 고른예배 ? await 예배하나(고른예배) : await 지금예배();
  if (!예배) notFound();
  const 들 = await 고른것(예배.id);

  if (들.length === 0) {
    return (
      <main className="flex min-h-dvh flex-col justify-center px-[8vw]">
        <p className="명조 text-xl text-ink">아직 담은 것이 없습니다.</p>
        <Link
          href={`/pastor?svc=${예배.id}`}
          className="안찍음 mt-8 text-base text-accent underline-offset-4 hover:underline"
        >
          교역자 화면에서 한둘을 담으세요
        </Link>
      </main>
    );
  }

  return (
    <div className="h-dvh snap-y snap-mandatory overflow-y-auto">
      {/* 여는 장 — 무엇을 하는 시간인지 한 줄로 알립니다. */}
      <section className="flex h-dvh snap-start flex-col justify-center px-[8vw]">
        <p className="느린등장 text-md tracking-widest text-accent sm:text-lg">
          지난주의 응답
        </p>
        <h1 className="명조 스밈 mt-[4vh] text-2xl leading-tight text-ink sm:text-3xl">
          지난주에
          <br />
          이렇게 적어
          <br />
          주셨습니다
        </h1>
        <p className="느린등장 늦게2 mt-[5vh] text-base text-muted sm:text-md">
          {보기좋은날(예배.날짜)}
          {예배.본문 ? ` · ${예배.본문}` : ""}
        </p>
      </section>

      {/* 한 화면에 하나. 여백이 70% 입니다. */}
      {들.map((r) => (
        <section
          key={r.id}
          className="flex h-dvh snap-start flex-col justify-center px-[8vw]"
        >
          <blockquote className="명조 스밈 text-xl leading-snug text-ink sm:text-2xl lg:text-3xl">
            <span className="text-accent">&ldquo;</span>
            {r.한장면}
            <span className="text-accent">&rdquo;</span>
          </blockquote>

          {/* 이름은 본인이 밝혀도 좋다고 한 것만 부릅니다. */}
          {r.이름밝힘 && (
            <p className="느린등장 늦게2 mt-[5vh] text-md text-muted sm:text-lg">
              — {r.이름}
            </p>
          )}

          {r.기도 && (
            <div className="느린등장 늦게3 mt-[7vh] max-w-[46rem] border-l-2 border-faint pl-[3vw]">
              <p className="text-base text-muted sm:text-md">이번 주 기도</p>
              <p className="mt-[2vh] text-lg text-ink sm:text-xl">{r.기도}</p>
            </div>
          )}
        </section>
      ))}

      {/* 마지막 — 다음 바퀴로 넘깁니다. */}
      <section className="flex h-dvh snap-start flex-col justify-center px-[8vw]">
        <p className="명조 스밈 text-xl leading-snug text-ink sm:text-2xl">
          오늘도
          <br />
          한 장면을
          <br />
          남겨 주세요
        </p>
        <p className="느린등장 늦게2 mt-[5vh] text-base text-muted sm:text-md">
          설교가 끝나면 90초 드립니다
        </p>
      </section>
    </div>
  );
}
