import { NextResponse } from "next/server";
import { 키의역할, 쿠키이름 } from "@/lib/auth/키";

/**
 * 링크 키를 받는 **유일한** 자리입니다.
 *
 *   /?k=<키>  →  (페이지가 여기로 넘깁니다)  →  쿠키를 심고  →  /
 *
 * 왜 이렇게 했나: Next.js 16 의 proxy(옛 middleware) 는 이 버전·Turbopack 조합에서
 * "adapterFn is not a function" 으로 터졌습니다. 한 달 쓰는 앱에 실험적인 자리를
 * 끼워 넣을 까닭이 없어서, 평범한 라우트 핸들러로 내렸습니다.
 * 자세한 내용은 docs/겪은것.md.
 *
 * 쿠키를 심는 까닭: 주소에 키가 남아 있으면 화면 캡처나 공유로 새어 나갑니다.
 * 한 번 열면 기억하고, 주소에서 키를 지웁니다.
 */
export async function GET(req: Request) {
  const 주소 = new URL(req.url);
  const 역할 = 키의역할(주소.searchParams.get("k"));

  // 돌아갈 곳. 바깥 주소로는 절대 보내지 않습니다.
  const 다음원본 = 주소.searchParams.get("next") ?? "/";
  const 다음 = 다음원본.startsWith("/") && !다음원본.startsWith("//") ? 다음원본 : "/";

  // Location 을 **상대 경로**로 냅니다. Vercel 같은 프록시 뒤에서는 req.url 의
  // origin 이 바깥에서 보는 주소와 다를 수 있어서, 절대 주소로 만들면
  // 엉뚱한 곳으로 보낼 여지가 생깁니다. 상대 경로면 그런 일이 없습니다.
  const 답 = new NextResponse(null, { status: 307, headers: { Location: 다음 } });

  if (역할) {
    답.cookies.set(쿠키이름, 역할, {
      httpOnly: true,
      sameSite: "lax",
      secure: 주소.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 60, // 60일. 한 달 쓰고 넘기는 앱입니다
    });
  }
  // 키가 틀렸을 때도 똑같이 "/" 로 보냅니다. 거기서 404 가 납니다 —
  // "키가 틀렸습니다"라는 말은 어디에도 나오지 않습니다.
  return 답;
}
