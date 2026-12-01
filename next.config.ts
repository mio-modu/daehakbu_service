import type { NextConfig } from "next";

// 이 앱은 기도제목과 심방 기록을 담습니다. 민감한 글입니다.
// 외부로 새어 나갈 길을 처음부터 막아 둡니다.
const 보안헤더 = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // 링크 키가 주소에 담기므로, 바깥 사이트로 나갈 때 주소를 아예 넘기지 않습니다.
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // 검색엔진에 잡히면 안 되는 앱입니다.
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  // 개발 중 화면 왼쪽 아래에 뜨는 동그라미를 끕니다. 390px 에서 하단 탭을 가립니다.
  devIndicators: false,
  async headers() {
    return [{ source: "/:path*", headers: 보안헤더 }];
  },
};

export default nextConfig;
