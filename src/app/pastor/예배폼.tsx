"use client";

import { useState } from "react";
import { 나눔질문보기, 돌리는질문 } from "@/lib/질문";
import type { 예배 } from "@/lib/타입";

/**
 * 예배 한 줄을 만들거나 고칩니다.
 *
 * 질문은 손으로 처음부터 쓰지 않아도 됩니다. OBC 강의안이 실제로 남긴 질문들을
 * 한 번 눌러 가져다 씁니다. 주일 아침에 질문을 지어내는 일이 가장 먼저 밀립니다.
 */
export function 예배폼({ 예배: v, 오늘 }: { 예배: 예배 | null; 오늘: string }) {
  const [적을질문, 적을질문바꾸기] = useState(v?.적을질문 ?? 돌리는질문[0]);
  const [나눌질문, 나눌질문바꾸기] = useState(v?.나눌질문 ?? "");
  const [나눌본문, 나눌본문바꾸기] = useState(v?.나눌본문 ?? "");

  return (
    <form action="/api/service" method="post" className="종이 px-5 py-6 sm:px-7">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field 글="날짜" 이름="날짜">
          <input
            type="date"
            name="날짜"
            required
            defaultValue={v?.날짜 ?? 오늘}
            className="괘선칸 text-base"
          />
        </Field>
        <Field 글="본문" 이름="본문">
          <input
            name="본문"
            defaultValue={v?.본문 ?? ""}
            placeholder="요한복음 1:1-18"
            className="괘선칸 text-base"
          />
        </Field>
        <Field 글="설교 제목" 이름="설교제목">
          <input
            name="설교제목"
            defaultValue={v?.설교제목 ?? ""}
            placeholder="영광을 만나기 위한 준비"
            className="괘선칸 text-base"
          />
        </Field>
      </div>

      {/* ── 지체가 적을 질문 ──────────────────────────────────────── */}
      <div className="mt-8">
        <Field 글="지체가 적을 질문 (첫 칸)" 이름="적을질문">
          <input
            name="적을질문"
            required
            value={적을질문}
            onChange={(e) => 적을질문바꾸기(e.target.value)}
            className="괘선칸 text-base"
          />
        </Field>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {돌리는질문.map((q, i) => (
            <button
              key={q}
              type="button"
              onClick={() => 적을질문바꾸기(q)}
              className="border border-faint px-2.5 py-1 text-xs text-muted hover:text-accent"
            >
              {i + 1}주 · {q.length > 18 ? `${q.slice(0, 18)}…` : q}
            </button>
          ))}
        </div>
      </div>

      {/* ── 순모임에서 나눌 질문 ──────────────────────────────────── */}
      <div className="mt-8">
        <Field 글="다음 주 순모임에서 나눌 질문 (하나만)" 이름="나눌질문">
          <input
            name="나눌질문"
            value={나눌질문}
            onChange={(e) => 나눌질문바꾸기(e.target.value)}
            placeholder="이번 주, 내가 …"
            className="괘선칸 text-base"
          />
        </Field>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {나눔질문보기.map((q) => (
            <button
              key={q.질문}
              type="button"
              onClick={() => {
                나눌질문바꾸기(q.질문);
                나눌본문바꾸기(q.본문);
              }}
              className="border border-faint px-2.5 py-1 text-left text-xs text-muted hover:text-accent"
            >
              {q.질문.length > 26 ? `${q.질문.slice(0, 26)}…` : q.질문}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field 글="나눌 본문" 이름="나눌본문">
            <input
              name="나눌본문"
              value={나눌본문}
              onChange={(e) => 나눌본문바꾸기(e.target.value)}
              placeholder="요한복음 4:35"
              className="괘선칸 text-base"
            />
          </Field>
          <Field 글="빨리 끝나는 순에만 던질 두 번째" 이름="나눌질문둘">
            <input
              name="나눌질문둘"
              defaultValue={v?.나눌질문둘 ?? ""}
              className="괘선칸 text-base"
            />
          </Field>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-6">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            name="열림"
            defaultChecked={v?.열림 ?? true}
            className="size-5 accent-[var(--color-accent)]"
          />
          <span className="text-base text-surface-ink">적는 창문 열어 둠</span>
        </label>
        <button
          type="submit"
          className="bg-accent px-6 py-3 text-base text-surface"
          style={{ borderRadius: "2px" }}
        >
          {v ? "고칩니다" : "예배를 엽니다"}
        </button>
      </div>
    </form>
  );
}

/** 라벨이 칸을 감쌉니다 — id 를 따로 맞추지 않아도 짝이 틀어지지 않습니다. */
function Field({ 글, children }: { 글: string; 이름?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs tracking-wide text-muted">{글}</span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}
