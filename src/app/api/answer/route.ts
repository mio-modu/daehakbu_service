import { NextResponse } from "next/server";
import { 질의 } from "@/lib/db/연결";
import { 지금기기, 지금누구 } from "@/lib/auth/권한";

/**
 * "응답받았어요". 주중 아무 때나 누릅니다. 안 눌러도 됩니다.
 * **주중에 알림을 보내지 않습니다.** 보내는 순간 숙제가 됩니다.
 *
 * 자기 글에만 손댈 수 있습니다 — member_id 와 기기가 둘 다 맞아야 합니다.
 */
export async function POST(req: Request) {
  const [member_id, 기기] = await Promise.all([지금누구(), 지금기기()]);
  if (!member_id || !기기) {
    return new NextResponse(null, { status: 307, headers: { Location: "/mine" } });
  }

  const 폼 = await req.formData();
  const id = String(폼.get("id") ?? "");
  const 메모 = String(폼.get("응답메모") ?? "").trim().slice(0, 10_000) || null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return new NextResponse(null, { status: 307, headers: { Location: "/mine" } });
  }

  await 질의(
    `update 예배기록
        set 응답함 = true,
            응답메모 = $3,
            응답한날 = (now() at time zone 'Asia/Seoul')::date
      where id = $1 and member_id = $2 and 기기 = $4`,
    [id, member_id, 메모, 기기],
  );

  return new NextResponse(null, { status: 307, headers: { Location: "/mine?answered=1" } });
}
