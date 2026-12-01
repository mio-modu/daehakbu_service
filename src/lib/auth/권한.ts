import "server-only";
import { cookies } from "next/headers";
import { 기기쿠키, 누구쿠키, 키의역할, 쿠키이름, type 역할 } from "./키";

export { 키의역할, 쿠키이름, 누구쿠키, 기기쿠키 };
export type { 역할 };

/**
 * 지금 보는 사람의 역할. 키가 없으면 null — 그게 지체입니다.
 * 키가 틀리면 404 처럼 보이게 합니다. "틀렸습니다"라고 알려 주는 것도
 * "여기 무언가 있다"는 정보입니다.
 */
export async function 지금역할(): Promise<역할 | null> {
  const c = await cookies();
  const 담긴값 = c.get(쿠키이름)?.value;
  if (담긴값 === "pastor" || 담긴값 === "leader") return 담긴값;
  return null;
}

/** 지체가 고른 이름(members.id). 안 골랐으면 null. */
export async function 지금누구(): Promise<string | null> {
  const c = await cookies();
  const v = c.get(누구쿠키)?.value ?? "";
  return /^[0-9a-f-]{36}$/i.test(v) ? v : null;
}

/** 이 기기를 가리키는 값. 없으면 null. */
export async function 지금기기(): Promise<string | null> {
  const c = await cookies();
  const v = c.get(기기쿠키)?.value ?? "";
  return /^[A-Za-z0-9_-]{16,64}$/.test(v) ? v : null;
}
