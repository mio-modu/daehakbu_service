/**
 * 키를 역할로 바꾸는 순수 함수만 둡니다.
 *
 * 이 앱의 문은 셋입니다.
 *   키 없음          지체 — 명단에서 이름을 고르고 바로 적습니다
 *   /open?k=<순장키>   순장 — 자기 순의 나눔판만 봅니다
 *   /open?k=<교역자키> 교역자 — 전부 봅니다
 *
 * 심방 앱(mio-modu/daehakbu)의 같은 파일에서 가져왔습니다. 그쪽에서 피를 본
 * 자리를 그대로 피해 둡니다 — 자세한 내용은 docs/겪은것-이어받은것.md.
 */
export type 역할 = "pastor" | "leader";

// 쿠키 이름은 ASCII 여야 합니다. 한글로 두면 헤더를 만들다 터집니다
// ("Cannot convert argument to a ByteString"). 값도 ASCII 로 둡니다.
export const 쿠키이름 = "yebae";
/** 지체가 고른 이름(members.id)을 담는 쿠키. */
export const 누구쿠키 = "yebae_who";
/** 이 기기를 가리키는 임의의 값. 자기 글을 되읽는 길을 이것으로 좁힙니다. */
export const 기기쿠키 = "yebae_dev";

/** 길이가 달라도 같은 시간이 걸리게 비교합니다. */
function 같은가(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let 다름 = 0;
  for (let i = 0; i < a.length; i += 1) 다름 |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return 다름 === 0;
}

/**
 * 환경변수를 대문자·소문자 **둘 다** 받아들입니다.
 *
 * 왜: Vercel 화면에서 손으로 넣다 보면 `pastor_key` 로 들어가기 쉽습니다.
 * 환경변수 이름은 대소문자를 구분하므로 값이 멀쩡히 있어도 코드가 못 봅니다.
 * 심방 앱에서 그걸 찾는 데 한 시간을 썼습니다. **권장 이름은 대문자**입니다.
 */
export function 환경값(이름: string): string {
  return process.env[이름] ?? process.env[이름.toLowerCase()] ?? "";
}

/** 환경변수의 키를 역할로 바꿉니다. 짧은 키는 키로 치지 않습니다. */
export function 키의역할(키: string | undefined | null): 역할 | null {
  if (!키 || 키.length < 12) return null;
  const 교역자 = 환경값("PASTOR_KEY");
  const 순장 = 환경값("LEADER_KEY");
  // 두 값이 같게 설정된 실수가 있어도 교역자 쪽이 이깁니다.
  if (교역자.length >= 12 && 같은가(키, 교역자)) return "pastor";
  if (순장.length >= 12 && 같은가(키, 순장)) return "leader";
  return null;
}
