import Link from "next/link";
import { 지금기기, 지금누구 } from "@/lib/auth/권한";
import { 내가적은것 } from "@/lib/records/조회";
import { 사람하나 } from "@/lib/members/조회";
import { 보기좋은날 } from "@/lib/날짜";
import { 응답하기 } from "./응답하기";

/**
 * 내가 적은 것만. 다른 사람 것은 안 보입니다. 앱 안에 담벼락을 만들지 않습니다.
 *
 * 담벼락을 만들면 좋아요 수를 신경 쓰게 되고, 그 순간 하나님이 아니라
 * 사람에게 적는 글이 됩니다. 나눔은 **얼굴 보고 순모임에서** 합니다.
 *
 * 석 달이 쌓이면 여기가 간증문의 재료가 됩니다 — 빈 종이에서 시작하지 않습니다.
 */
export const dynamic = "force-dynamic";

export default async function 내것({
  searchParams,
}: {
  searchParams: Promise<{ answered?: string }>;
}) {
  const [{ answered }, member_id, 기기] = await Promise.all([searchParams, 지금누구(), 지금기기()]);

  if (!member_id || !기기) {
    return (
      <틀>
        <p className="명조 text-lg text-ink">먼저 이름을 고르세요.</p>
        <Link href="/" className="mt-5 inline-block text-base text-accent underline-offset-4 hover:underline">
          오늘 예배로
        </Link>
      </틀>
    );
  }

  const [사람, 들] = await Promise.all([사람하나(member_id), 내가적은것(member_id, 기기)]);

  return (
    <틀>
      <p className="느린등장 text-sm tracking-wide text-muted">{사람?.이름}님이 적은 것</p>
      <h1 className="명조 느린등장 mt-1.5 text-xl text-ink">지나온 한 장면들</h1>
      <hr className="먹선 느린등장 늦게1 mt-6 w-20" />

      {answered && (
        <p className="종이 느린등장 mt-7 px-5 py-4 text-base text-surface-ink">적었습니다.</p>
      )}

      {들.length === 0 ? (
        <div className="mt-9">
          <p className="text-base text-muted">
            이 기기에서 적은 것이 아직 없습니다.
          </p>
          <p className="mt-3 text-sm text-muted">
            폰을 바꾸셨다면 지난 기록은 여기에 안 보입니다. 교역자에게 말씀하세요.
          </p>
        </div>
      ) : (
        <ol className="mt-9 space-y-5">
          {들.map((r, i) => (
            <li key={r.id} className={`종이 스밈 px-5 py-6 ${i < 3 ? `늦게${i}` : ""}`}>
              <p className="text-xs tracking-wide text-muted">{보기좋은날(r.만든때.slice(0, 10))}</p>
              <p className="명조 mt-3 text-md text-surface-ink">{r.한장면}</p>

              {r.기도 && (
                <div className="mt-6 border-l-2 border-faint pl-4">
                  <p className="text-xs text-muted">그 주의 기도</p>
                  <p className="mt-1.5 text-base text-surface-ink">{r.기도}</p>

                  {r.응답함 ? (
                    <div className="mt-4">
                      <p className="text-sm text-accent2">
                        응답받았습니다{r.응답한날 ? ` · ${보기좋은날(r.응답한날)}` : ""}
                      </p>
                      {r.응답메모 && (
                        <p className="mt-1.5 text-base text-surface-ink">{r.응답메모}</p>
                      )}
                    </div>
                  ) : (
                    <응답하기 id={r.id} />
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      <nav className="mt-10 text-sm">
        <Link href="/" className="text-accent underline-offset-4 hover:underline">
          오늘 예배로
        </Link>
      </nav>
    </틀>
  );
}

function 틀({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[34rem] px-6 py-14 sm:px-10 sm:py-20">
      {children}
    </main>
  );
}
