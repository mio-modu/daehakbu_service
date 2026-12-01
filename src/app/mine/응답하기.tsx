"use client";

import { useState } from "react";

/**
 * 기도 한 줄 옆의 버튼 **하나**입니다. 누르면 한 줄 적는 칸이 열립니다.
 * 처음부터 칸을 열어 두지 않습니다 — 열려 있으면 적어야 할 것처럼 보입니다.
 */
export function 응답하기({ id }: { id: string }) {
  const [열림, 열림바꾸기] = useState(false);

  if (!열림) {
    return (
      <button
        type="button"
        onClick={() => 열림바꾸기(true)}
        className="mt-3 text-sm text-accent underline-offset-4 hover:underline"
      >
        응답받았어요
      </button>
    );
  }

  return (
    <form action="/api/answer" method="post" className="느린등장 mt-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`메모-${id}`} className="block text-sm text-muted">
        어떻게 되었는지 한 줄
      </label>
      <textarea
        id={`메모-${id}`}
        name="응답메모"
        rows={2}
        autoFocus
        placeholder="비워 두고 눌러도 됩니다"
        className="괘선칸 mt-1 text-base"
      />
      <div className="mt-3 flex gap-3">
        <button
          type="submit"
          className="bg-accent px-4 py-2 text-sm text-surface"
          style={{ borderRadius: "2px" }}
        >
          올립니다
        </button>
        <button
          type="button"
          onClick={() => 열림바꾸기(false)}
          className="px-2 py-2 text-sm text-muted"
        >
          그만
        </button>
      </div>
    </form>
  );
}
