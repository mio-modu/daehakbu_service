"use client";

import { useMemo, useState } from "react";
import type { 사람 } from "@/lib/타입";

/**
 * 명단에서 이름을 고릅니다. 비밀번호도 인증도 없습니다 — 심방 앱과 같은 원칙입니다.
 *
 * 한 번만 고르면 됩니다. 다음 주일에는 바로 적는 화면이 뜹니다.
 * 60명 중에서 자기 이름을 찾는 데 20초를 쓰면 90초가 모자랍니다.
 */
export function 이름고르기({ 사람들 }: { 사람들: 사람[] }) {
  const [찾는말, 찾는말바꾸기] = useState("");

  const 순별 = useMemo(() => {
    const 말 = 찾는말.replace(/\s+/g, "");
    const 걸린사람 = 말 ? 사람들.filter((p) => p.이름.replace(/\s+/g, "").includes(말)) : 사람들;
    const 통 = new Map<string, 사람[]>();
    for (const p of 걸린사람) {
      const 키 = p.순?.trim() || "순 없음";
      (통.get(키) ?? 통.set(키, []).get(키)!).push(p);
    }
    return [...통.entries()];
  }, [사람들, 찾는말]);

  return (
    <div className="느린등장 늦게1">
      <label htmlFor="찾기" className="block text-sm text-muted">
        이름을 찾아 누르세요
      </label>
      <input
        id="찾기"
        type="search"
        inputMode="text"
        autoComplete="off"
        value={찾는말}
        onChange={(e) => 찾는말바꾸기(e.target.value)}
        placeholder="김은혜"
        className="괘선칸 mt-1 text-md"
      />

      <div className="mt-8 space-y-7">
        {순별.map(([순, 들]) => (
          <section key={순}>
            <h2 className="text-xs tracking-widest text-muted">{순}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {들.map((p) => (
                <form key={p.id} action="/api/who" method="post">
                  <input type="hidden" name="member_id" value={p.id} />
                  <button
                    type="submit"
                    className="종이 px-4 py-2.5 text-base text-surface-ink
                               hover:text-accent focus-visible:outline-2
                               focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {p.이름}
                  </button>
                </form>
              ))}
            </div>
          </section>
        ))}
        {순별.length === 0 && (
          <p className="text-base text-muted">
            그 이름이 명단에 없습니다. 교역자에게 말씀해 주세요.
          </p>
        )}
      </div>
    </div>
  );
}
