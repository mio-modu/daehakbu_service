import Link from "next/link";
import { notFound } from "next/navigation";
import { 지금역할 } from "@/lib/auth/권한";
import { 예배목록, 예배하나, 지금예배 } from "@/lib/services/조회";
import { 올라온것, 조용한사람 } from "@/lib/records/조회";
import { 보기좋은날, 날짜글, 서울오늘 } from "@/lib/날짜";
import { 예배폼 } from "./예배폼";

export const dynamic = "force-dynamic";

export default async function 교역자({
  searchParams,
}: {
  searchParams: Promise<{ svc?: string; saved?: string }>;
}) {
  if ((await 지금역할()) !== "pastor") notFound();
  const { svc: 고른예배, saved } = await searchParams;

  const 예배 = 고른예배 ? await 예배하나(고른예배) : await 지금예배();
  const [목록, 조용] = await Promise.all([예배목록(12), 조용한사람()]);
  const 글들 = 예배 ? await 올라온것(예배.id) : [];
  const 나눌것 = 글들.filter((r) => r.전체나눔);
  const 고름있음 = 글들.filter((r) => r.고름 != null).length;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[64rem] px-5 py-10 sm:px-8">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className="text-xs tracking-widest text-muted">교역자</p>
          <h1 className="명조 mt-1 text-lg text-ink">이번 주 읽을 것</h1>
        </div>
        <nav className="flex flex-wrap gap-4 text-sm">
          {예배 && (
            <Link href={`/show?svc=${예배.id}`} className="text-accent underline-offset-4 hover:underline">
              설교 때 띄울 화면 {고름있음 > 0 ? `(${고름있음})` : ""}
            </Link>
          )}
          <Link href="/cell" className="text-muted underline-offset-4 hover:underline">
            순 나눔판
          </Link>
        </nav>
      </header>

      {saved && <p className="mt-6 text-sm text-accent2">저장했습니다.</p>}

      {/* ── 예배 한 줄 ─────────────────────────────────────────────── */}
      <section className="mt-8">
        <예배폼 예배={예배} 오늘={날짜글(서울오늘())} />
        {목록.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {목록.map((v) => (
              <Link
                key={v.id}
                href={`/pastor?svc=${v.id}`}
                className={`px-2.5 py-1 ${
                  v.id === 예배?.id ? "text-accent" : "text-muted hover:text-accent"
                }`}
              >
                {보기좋은날(v.날짜)}
              </Link>
            ))}
          </div>
        )}
      </section>

      {예배 && (
        <>
          {/* ── 전체에 나눠도 괜찮다고 한 것 — 맨 위로 ─────────────── */}
          <section className="mt-12">
            <h2 className="text-xs tracking-widest text-accent">
              전체에 나눠도 괜찮다고 한 것
            </h2>
            <p className="mt-2 text-sm text-muted">
              여기서 한둘을 골라 담으세요. 다음 주 설교 직전 2분에 읽습니다.
              <strong className="font-normal text-surface-ink">
                {" "}
                이 칸이 이 바퀴에서 가장 중요합니다.
              </strong>
            </p>
            {나눌것.length === 0 ? (
              <p className="mt-5 text-base text-muted">아직 없습니다.</p>
            ) : (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {나눌것.map((r) => (
                  <글카드 key={r.id} r={r} 예배_id={예배.id} />
                ))}
              </ul>
            )}
          </section>

          {/* ── 올라온 글 전부 ──────────────────────────────────────── */}
          <section className="mt-12">
            <h2 className="text-xs tracking-widest text-muted">올라온 글 전부</h2>
            {글들.length === 0 ? (
              <p className="mt-5 text-base text-muted">아직 올라온 글이 없습니다.</p>
            ) : (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {글들.map((r) => (
                  <글카드 key={r.id} r={r} 예배_id={예배.id} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {/* ── 조용한 사람 ───────────────────────────────────────────── */}
      <section className="mt-12 border-t border-faint pt-8">
        <h2 className="text-xs tracking-widest text-muted">조용한 사람</h2>
        <p className="mt-2 text-sm text-muted">
          최근 세 번의 예배에서 한 번도 안 적은 사람입니다.{" "}
          <strong className="font-normal text-surface-ink">출석부보다 정확한 돌봄 신호</strong>
          입니다. 이 목록은 교역자 화면에만 있습니다 — 지체·순장 화면에는 참여율을
          띄우지 않습니다.
        </p>
        {조용.length === 0 ? (
          <p className="mt-5 text-base text-muted">없습니다.</p>
        ) : (
          <p className="mt-5 text-base text-surface-ink">
            {조용.map((p) => `${p.이름}${p.순 ? ` (${p.순})` : ""}`).join(" · ")}
          </p>
        )}
      </section>
    </main>
  );
}

/** 글 한 장. 밀도가 미감을 이기는 화면이라 카드를 작게 씁니다(T07 구도). */
function 글카드({
  r,
  예배_id,
}: {
  r: Awaited<ReturnType<typeof 올라온것>>[number];
  예배_id: string;
}) {
  return (
    <li className="종이 flex flex-col px-4 py-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs tracking-wide text-muted">
          {r.이름}
          {r.순 ? ` · ${r.순}` : ""}
          {!r.이름밝힘 && <span className="text-muted"> · 이름 비공개</span>}
        </p>
        {r.고름 != null && <span className="text-xs text-accent">{r.고름}</span>}
      </div>
      <p className="명조 mt-2.5 grow text-base text-surface-ink">{r.한장면}</p>
      {r.기도 && (
        <p className="mt-3 border-l-2 border-faint pl-3 text-sm text-muted">{r.기도}</p>
      )}
      {r.응답함 && (
        <p className="mt-3 text-sm text-accent2">
          응답받음{r.응답메모 ? ` — ${r.응답메모}` : ""}
        </p>
      )}
      <form action="/api/pick" method="post" className="mt-3">
        <input type="hidden" name="id" value={r.id} />
        <input type="hidden" name="예배_id" value={예배_id} />
        <button
          type="submit"
          className={`text-sm underline-offset-4 hover:underline ${
            r.고름 != null ? "text-muted" : "text-accent"
          }`}
        >
          {r.고름 != null ? "담은 것 빼기" : "설교 때 꺼낼 것으로 담기"}
        </button>
      </form>
    </li>
  );
}
