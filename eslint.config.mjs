// eslint-config-next 16 은 **플랫 설정을 그대로 내보냅니다.**
// FlatCompat(옛 .eslintrc 다리)로 감싸면 eslint 9.39 에서
// "Converting circular structure to JSON" 으로 죽습니다. 다리를 걷어내고 바로 씁니다.
import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const 설정 = [
  { ignores: [".next/**", "node_modules/**", "scripts/**"] },
  ...coreWebVitals,
  ...typescript,

  {
    // ── react-hooks/rules-of-hooks 를 끕니다. 생각해 보고 끈 것입니다. ──
    //
    // 이 규칙은 **이름의 첫 글자가 대문자인가**로 컴포넌트를 알아봅니다.
    // 한글에는 대소문자가 없어서 `적기폼` `이름고르기` 같은 이름은 무조건
    // "컴포넌트가 아니다"로 찍히고, 그 안의 useState 가 전부 오류가 됩니다.
    //
    // 이름을 영문으로 바꾸면 규칙은 통과하지만, 이 코드를 읽을 사람은
    // 다음 교역자입니다. 그 사람은 SQL보다 한국어를 먼저 읽습니다.
    // 린터 한 줄 때문에 그 약속을 깨지 않습니다.
    //
    // **대신 손으로 지켜야 합니다** — 훅은 함수 맨 위에서, 조건 없이,
    // 반복문 없이 부릅니다. 일찍 return 하는 가지 뒤에 훅을 두지 마십시오.
    files: ["src/**/*.tsx"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  {
    // 이 규칙은 pages 라우터의 `_document.js` 를 전제로 합니다.
    // app 라우터에서는 `app/layout.tsx` 의 <head> 가 바로 그 자리라서
    // 거기 넣은 폰트는 모든 페이지에 적용됩니다. 여기서는 오탐입니다.
    files: ["src/app/layout.tsx"],
    rules: { "@next/next/no-page-custom-font": "off" },
  },
];

export default 설정;
