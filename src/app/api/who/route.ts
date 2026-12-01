import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { 기기쿠키, 누구쿠키 } from "@/lib/auth/키";
import { 사람하나 } from "@/lib/members/조회";

/**
 * 명단에서 고른 이름을 기억합니다. 비밀번호도 인증도 없습니다.
 *
 * 한 번 고르면 다음 주일에는 바로 적는 화면이 뜹니다. 90초 안에 끝내야 하는데
 * 매주 60명 중에서 자기 이름을 찾는 데 20초를 쓰면 안 됩니다.
 *
 * 기기 값을 함께 심습니다. 이름만 골라서는 남의 글을 되읽지 못하게 하는 자리입니다
 * (src/lib/records/조회.ts 의 내가적은것 참고).
 */
export async function POST(req: Request) {
  const 폼 = await req.formData();
  const id = String(폼.get("member_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return new NextResponse(null, { status: 307, headers: { Location: "/" } });
  }
  // 명단에 없는 id 는 받지 않습니다.
  const 사람 = await 사람하나(id);
  if (!사람) {
    return new NextResponse(null, { status: 307, headers: { Location: "/" } });
  }

  // Location 은 **상대 경로**로 냅니다. 프록시 뒤에서 req.url 의 origin 이
  // 바깥 주소와 다를 수 있습니다.
  const 답 = new NextResponse(null, { status: 307, headers: { Location: "/" } });
  const https = new URL(req.url).protocol === "https:";
  const 공통 = { httpOnly: true, sameSite: "lax" as const, secure: https, path: "/" };

  답.cookies.set(누구쿠키, id, { ...공통, maxAge: 60 * 60 * 24 * 400 });
  if (!req.headers.get("cookie")?.includes(`${기기쿠키}=`)) {
    답.cookies.set(기기쿠키, randomBytes(18).toString("base64url"), {
      ...공통,
      maxAge: 60 * 60 * 24 * 400,
    });
  }
  return 답;
}
