"use client";

import { useState } from "react";
import type { 기록 } from "@/lib/타입";

/**
 * 칸은 **둘**입니다. 셋이 되는 순간 완성률이 떨어집니다.
 *
 * 지켜야 할 것 —
 *   · "한 장면"이라는 말을 바꾸지 않습니다. '소감'이나 '느낀 점'으로 쓰면
 *     길게 써야 할 것 같아서 안 씁니다. 한 장면은 고르기만 하면 됩니다
 *   · **글자 수를 세지 않습니다.** 세 줄 쓰는 사람도 있습니다
 *   · 공개는 기본값이 '아니오'. 체크해야 나눕니다. 그래야 솔직하게 씁니다
 *   · 참여율·남은 시간 숫자를 띄우지 않습니다. 숫자가 뜨는 순간 숙제가 됩니다
 */
export function 적기폼({ 적을질문, 기존 }: { 적을질문: string; 기존: 기록 | null }) {
  const [순나눔, 순나눔바꾸기] = useState(기존?.순나눔 ?? false);
  const [전체나눔, 전체나눔바꾸기] = useState(기존?.전체나눔 ?? false);
  const [보냄, 보냄바꾸기] = useState(false);
  const 나눌까 = 순나눔 || 전체나눔;

  return (
    <form
      action="/api/record"
      method="post"
      onSubmit={() => 보냄바꾸기(true)}
      className="종이 스밈 mt-7 px-5 py-7 sm:px-8 sm:py-9"
    >
      <label htmlFor="한장면" className="명조 block text-md text-surface-ink sm:text-lg">
        {적을질문}
      </label>
      <textarea
        id="한장면"
        name="한장면"
        rows={3}
        required
        autoFocus={!기존}
        defaultValue={기존?.한장면 ?? ""}
        placeholder="한 줄이면 충분합니다"
        className="괘선칸 mt-3 text-md"
      />

      <label htmlFor="기도" className="명조 mt-10 block text-md text-surface-ink sm:text-lg">
        이번 주 하나님께 들고 갈 기도 한 줄
      </label>
      <textarea
        id="기도"
        name="기도"
        rows={2}
        defaultValue={기존?.기도 ?? ""}
        placeholder="비워 두어도 됩니다"
        className="괘선칸 mt-3 text-md"
      />

      <hr className="먹선 mt-10 w-16" />

      <fieldset className="mt-5">
        <legend className="text-sm text-muted">이 글은 교역자와 순장만 봅니다.</legend>
        <div className="mt-3 space-y-3">
          <Check
            이름="순나눔"
            눌림={순나눔}
            바꾸기={순나눔바꾸기}
            글="우리 순에서 나눠도 괜찮아요"
          />
          <Check
            이름="전체나눔"
            눌림={전체나눔}
            바꾸기={전체나눔바꾸기}
            글="예배 때 전체에 나눠도 괜찮아요"
          />
          {/* 아무것도 나누지 않겠다면 이름을 밝힐 자리도 없습니다. */}
          {나눌까 && (
            <div className="느린등장 pl-6">
              <Check
                이름="이름밝힘"
                눌림={기존?.이름밝힘 ?? false}
                글="이름을 밝혀도 괜찮아요"
                보조
              />
            </div>
          )}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={보냄}
        className={`mt-9 w-full bg-accent px-6 py-4 text-md text-surface
                    disabled:opacity-70 focus-visible:outline-2
                    focus-visible:outline-offset-2 focus-visible:outline-ink
                    ${보냄 ? "번짐" : ""}`}
        style={{ borderRadius: "2px" }}
      >
        {보냄 ? "올리는 중" : 기존 ? "고쳐서 올립니다" : "올립니다"}
      </button>
    </form>
  );
}

function Check({
  이름,
  눌림,
  바꾸기,
  글,
  보조 = false,
}: {
  이름: string;
  눌림: boolean;
  바꾸기?: (v: boolean) => void;
  글: string;
  보조?: boolean;
}) {
  // 보조 체크는 부모가 다시 그릴 때 상태를 들고 있지 않아도 됩니다.
  const [안쪽, 안쪽바꾸기] = useState(눌림);
  const 켜짐 = 바꾸기 ? 눌림 : 안쪽;
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        name={이름}
        checked={켜짐}
        onChange={(e) => (바꾸기 ?? 안쪽바꾸기)(e.target.checked)}
        className="mt-1.5 size-5 shrink-0 accent-[var(--color-accent)]"
      />
      <span className={보조 ? "text-base text-muted" : "text-base text-surface-ink"}>{글}</span>
    </label>
  );
}
