/**
 * T16 의 초점은 **아날로그 오브젝트 하나**입니다.
 *
 * 사진을 쓰지 않고 SVG 로 그렸습니다. 이유 둘 —
 *   1. 유형의 안티패턴 마지막 줄이 "아날로그 소품이 서비스와 무관" 입니다.
 *      이 앱이 다루는 매체는 '적는 것' 하나뿐이라, 종이 위의 펜이 바로 그 물건입니다.
 *   2. 쓸 만한 측광 접사 사진이 없습니다. 없는 사진을 스톡으로 메우면
 *      장식으로 떨어집니다. 그릴 수 있는 것은 그려서 결을 직접 넣습니다.
 *
 * 조명은 **왼쪽 위 측광 하나**입니다. 확산광을 쓰지 않습니다.
 * 기울이거나 돌리지 않습니다 — 유형의 원근은 "정면 또는 살짝 위에서" 입니다.
 */
export function 펜과종이({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 400"
      className={className}
      role="img"
      aria-label="종이 위에 놓인 펜"
      fill="none"
    >
      <defs>
        {/* 종이 결. 배경과 같은 방식으로 만들어 재질을 맞춥니다. */}
        <filter id="결" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.035" numOctaves="3" seed="11" />
          <feColorMatrix values="0 0 0 0 0.13  0 0 0 0 0.11  0 0 0 0 0.08  0 0 0 0.09 0" />
        </filter>
        {/* 측광 — 왼쪽 위가 밝고 오른쪽 아래로 떨어집니다. */}
        <linearGradient id="측광" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf8" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#fffdf8" stopOpacity="0" />
          <stop offset="1" stopColor="#221d16" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="펜대" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#4a4038" />
          <stop offset="0.3" stopColor="#221d16" />
          <stop offset="1" stopColor="#15110c" />
        </linearGradient>
      </defs>

      {/* 겹 1 — 종이. 네 각이 조금씩 다릅니다. 자른 종이는 반듯하지 않습니다. */}
      <path
        d="M44 26 L276 30 L272 366 L40 362 Z"
        fill="#f2eadb"
        stroke="#c9bca2"
        strokeWidth="1"
      />
      <path d="M44 26 L276 30 L272 366 L40 362 Z" fill="url(#측광)" />
      <path d="M44 26 L276 30 L272 366 L40 362 Z" filter="url(#결)" opacity="0.55" />

      {/* 괘선 — 글을 적는 자리. 끝이 들립니다. */}
      {[120, 168, 216].map((y, i) => (
        <path
          key={y}
          d={`M72 ${y} L${236 - i * 18} ${y + 1}`}
          stroke="#c9bca2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}

      {/* 먹으로 적힌 한 줄. 글씨가 아니라 '적혔다'는 사실만 보입니다. */}
      <path
        d="M72 112 C96 104 108 118 128 110 C146 103 154 115 178 108"
        stroke="#221d16"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M72 160 C92 153 104 165 120 158"
        stroke="#221d16"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* 겹 2 — 펜. 측광 방향 그림자 **하나**. 확산광을 더하지 않습니다. */}
      <g>
        <path
          d="M150 258 L246 300 L252 316 L156 274 Z"
          fill="#221d16"
          opacity="0.26"
          transform="translate(5 11)"
        />
        <path d="M150 258 L246 300 L252 316 L156 274 Z" fill="url(#펜대)" />
        {/* 펜촉 — 주사 한 점. 화면에서 액센트가 가장 작게 쓰이는 자리입니다. */}
        <path d="M150 258 L156 274 L134 266 Z" fill="#7a2e20" />
        {/* 금속 띠 하나. T16 에 반사·금속 질감은 없으므로 선 하나로만 표시합니다. */}
        <path d="M196 280 L202 296" stroke="#c9bca2" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* 먹 한 방울. 종이에 스민 자리. */}
      <ellipse cx="128" cy="266" rx="7" ry="5.5" fill="#221d16" opacity="0.2" />
    </svg>
  );
}
