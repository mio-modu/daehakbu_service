import { NextResponse } from "next/server";
import { 누구쿠키 } from "@/lib/auth/키";

/**
 * 고른 이름을 지웁니다. 폰을 빌려 쓰거나 잘못 골랐을 때 씁니다.
 * 기기 값은 지우지 않습니다 — 그걸 지우면 지금까지 적은 것을 되읽을 길이 끊깁니다.
 */
export async function GET(req: Request) {
  const 답 = new NextResponse(null, { status: 307, headers: { Location: "/" } });
  답.cookies.set(누구쿠키, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: new URL(req.url).protocol === "https:",
    path: "/",
    maxAge: 0,
  });
  return 답;
}
