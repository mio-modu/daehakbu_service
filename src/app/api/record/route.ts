import { NextResponse } from "next/server";
import { 질의 } from "@/lib/db/연결";
import { 지금기기, 지금누구 } from "@/lib/auth/권한";
import { 지금예배 } from "@/lib/services/조회";

/**
 * 한 장면과 기도 한 줄을 받습니다. 한 사람이 한 예배에 한 줄 —
 * 다시 들어오면 고치는 것이 됩니다(unique (예배_id, member_id)).
 *
 * **글자 수를 세지 않습니다.** 강의 노트가 "분량보다 한 장면에 집중하게
 * 하십시오"라고 못 박았습니다. 상한은 사고를 막는 자리(1만 자)에만 둡니다.
 */
export async function POST(req: Request) {
  const [member_id, 기기, 예배] = await Promise.all([지금누구(), 지금기기(), 지금예배()]);
  if (!member_id || !예배 || !예배.열림) {
    return new NextResponse(null, { status: 307, headers: { Location: "/" } });
  }

  const 폼 = await req.formData();
  const 한장면 = String(폼.get("한장면") ?? "").trim().slice(0, 10_000);
  const 기도 = String(폼.get("기도") ?? "").trim().slice(0, 10_000) || null;
  // 공개는 기본값이 '아니오'입니다. 체크해야 나눕니다.
  const 순나눔 = 폼.get("순나눔") === "on";
  const 전체나눔 = 폼.get("전체나눔") === "on";
  // 아무것도 나누지 않겠다면 이름을 밝힐 자리도 없습니다.
  const 이름밝힘 = (순나눔 || 전체나눔) && 폼.get("이름밝힘") === "on";

  if (!한장면) {
    return new NextResponse(null, { status: 307, headers: { Location: "/?empty=1" } });
  }

  await 질의(
    `insert into 예배기록
       (예배_id, member_id, 한장면, 기도, 순나눔, 전체나눔, 이름밝힘, 기기)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     on conflict (예배_id, member_id) do update set
       한장면 = excluded.한장면,
       기도 = excluded.기도,
       순나눔 = excluded.순나눔,
       전체나눔 = excluded.전체나눔,
       이름밝힘 = excluded.이름밝힘,
       기기 = coalesce(예배기록.기기, excluded.기기),
       고친때 = now()`,
    [예배.id, member_id, 한장면, 기도, 순나눔, 전체나눔, 이름밝힘, 기기],
  );

  return new NextResponse(null, { status: 307, headers: { Location: "/?done=1" } });
}
