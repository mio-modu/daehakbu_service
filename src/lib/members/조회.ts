import "server-only";
import { 질의, 한줄 } from "@/lib/db/연결";
import type { 사람 } from "@/lib/타입";

/**
 * 명단. 이 앱은 members 에서 **이름과 순만** 읽습니다.
 *
 * 심방 앱이 가진 고민·아쉬운점·한마디·메모·연락처에는 손대지 않습니다.
 * 예배 앱은 키 없이 60명이 들어오는 앱이라, 통째로 털려도 지체들의 속엣말이
 * 나가지 않아야 합니다. 전용 DB 역할(yebae)로 좁히면 권한 자체가 없습니다 —
 * supabase/예배역할만들기.sql 참고. 코드에서도 같은 약속을 지킵니다.
 */
export async function 명단(): Promise<사람[]> {
  return 질의<사람>(`select id, 이름, 순 from members order by 순 nulls last, 이름`);
}

export async function 사람하나(id: string): Promise<사람 | null> {
  return 한줄<사람>(`select id, 이름, 순 from members where id = $1`, [id]);
}

/** 순 목록. 순장 화면에서 자기 순을 고를 때 씁니다. */
export async function 순목록(): Promise<string[]> {
  const rows = await 질의<{ 순: string }>(
    `select distinct 순 from members where 순 is not null and 순 <> '' order by 순`,
  );
  return rows.map((r) => r.순);
}
