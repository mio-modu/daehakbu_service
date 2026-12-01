import "server-only";
import { 질의, 한줄 } from "@/lib/db/연결";
import type { 예배 } from "@/lib/타입";

const 칸 = `id, 날짜::text as 날짜, 본문, 설교제목, 적을질문,
            나눌질문, 나눌질문둘, 나눌본문, 열림`;

/**
 * 지금 적을 예배. 가장 최근 날짜의 예배 하나입니다.
 *
 * 왜 '오늘 날짜와 똑같은 것'을 찾지 않는가 — 예배가 끝난 뒤에도 못 적은 사람이
 * 저녁에 들어옵니다. 날짜가 꼭 맞아야 한다면 그 사람은 영원히 못 적습니다.
 * 창문을 닫는 일은 교역자가 '열림'으로 합니다. 날짜로 자동으로 닫지 않습니다.
 * 앞날로 미리 만들어 둔 예배는 그날이 되기 전에는 잡히지 않습니다.
 */
export async function 지금예배(): Promise<예배 | null> {
  return 한줄<예배>(`
    select ${칸} from 예배
    where 날짜 <= (now() at time zone 'Asia/Seoul')::date
    order by 날짜 desc limit 1`);
}

/** 기록이 하나라도 올라온 가장 최근 예배. 순장 나눔판이 띄우는 것입니다. */
export async function 나눌예배(): Promise<예배 | null> {
  return 한줄<예배>(`
    select ${칸.split(",").map((c) => `v.${c.trim()}`).join(", ")}
    from 예배 v
    where exists (select 1 from 예배기록 r where r.예배_id = v.id)
    order by v.날짜 desc limit 1`);
}

export async function 예배하나(id: string): Promise<예배 | null> {
  return 한줄<예배>(`select ${칸} from 예배 where id = $1`, [id]);
}

export async function 예배목록(최대 = 20): Promise<예배[]> {
  return 질의<예배>(`select ${칸} from 예배 order by 날짜 desc limit $1`, [최대]);
}

// 질문 은행은 src/lib/질문.ts 에 있습니다 (클라이언트 폼에서도 쓰므로).
export { 돌리는질문, 나눔질문보기 } from "@/lib/질문";
