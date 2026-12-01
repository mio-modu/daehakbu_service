/** 한국 날짜. 서버가 어디에 있든 교역자의 "오늘"은 서울의 오늘입니다. */
export function 서울오늘(): Date {
  const 지금 = new Date();
  const 서울 = new Date(지금.getTime() + 9 * 3_600_000);
  return new Date(`${서울.toISOString().slice(0, 10)}T00:00:00Z`);
}

export function 날짜글(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function 날수차(부터: string | null, 까지: Date): number | null {
  if (!부터) return null;
  const a = Date.parse(`${부터}T00:00:00Z`);
  if (Number.isNaN(a)) return null;
  return Math.round((a - 까지.getTime()) / 86_400_000);
}

const 요일 = ["일", "월", "화", "수", "목", "금", "토"];

export function 보기좋은날(s: string): string {
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return s;
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${요일[d.getUTCDay()]})`;
}

/** 목록에서 쓰는 짧은 날짜. "11/26 (목)" — 한 줄에 들어갑니다. */
export function 짧은날(s: string): string {
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return s;
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} (${요일[d.getUTCDay()]})`;
}

export function 돈글(n: number): string {
  return n.toLocaleString("ko-KR");
}
