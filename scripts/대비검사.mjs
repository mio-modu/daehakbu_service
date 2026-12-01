/**
 * 모든 화면의 **모든 글자**에 대해 대비를 잽니다. 기준은 4.5 (큰 글자 3.0).
 *
 *   npm run dev          # 먼저 띄워 두고
 *   node scripts/대비검사.mjs 390
 *   node scripts/대비검사.mjs 768
 *
 * 심방 앱(mio-modu/daehakbu)에서 그대로 가져와 이 앱의 화면에 맞췄습니다.
 * 그 앱에서 이 검사가 실제로 잡아낸 것: 저장 버튼이 눌리지 않을 때의
 * 글자색(대비 3.03) — 선 전용 색을 글자에 쓴 자리였습니다.
 *
 * **눈으로 보고 "괜찮아 보인다"로 넘기지 마십시오.**
 * 그리고 색을 손으로 뜯지 마십시오. 심방 앱에서 두 번 틀렸습니다 —
 *   1) Tailwind v4 가 color(srgb 1 1 1 / .95) 로 낸 흰색을 rgb(1,1,1) 로 읽어 검정 취급
 *   2) oklab() 은 Chromium 캔버스도 못 읽어서 조용히 검정이 됨
 * 그래서 oklab/oklch 는 사양대로 직접 바꿉니다.
 */
import pw from "/opt/node-tools/node_modules/playwright/index.js";
const { chromium } = pw;

const 바탕 = "http://localhost:3000";
const 교역자키 = process.env.PASTOR_KEY ?? "local-pastor-key-0001";

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: Number(process.argv[2] ?? 390), height: 844 } });
const p = await ctx.newPage();

// 1) 이름을 안 고른 상태의 첫 화면을 먼저 잽니다 (명단 고르기).
const 쪽들 = [{ 이름: "/ (이름 고르기)", 주소: "/" }];

// 2) 이름을 하나 골라 쿠키를 심습니다. 그래야 적는 화면과 /mine 을 잴 수 있습니다.
await p.goto(`${바탕}/`, { waitUntil: "networkidle" });
const 첫이름 = p.locator('form[action="/api/who"] button[type="submit"]').first();
if (await 첫이름.count()) {
  await 첫이름.click();
  await p.waitForLoadState("networkidle");
}
쪽들.push({ 이름: "/ (적기)", 주소: "/" }, { 이름: "/mine", 주소: "/mine" });

// 3) 교역자 키를 심고 키가 필요한 화면을 더합니다.
await p.goto(`${바탕}/open?k=${encodeURIComponent(교역자키)}`, { waitUntil: "networkidle" });
쪽들.push(
  { 이름: "/cell (순 고르기)", 주소: "/cell" },
  { 이름: "/cell (나눔판)", 주소: `/cell?${new URLSearchParams({ cell: "1순" })}` },
  { 이름: "/pastor", 주소: "/pastor" },
  { 이름: "/show", 주소: "/show" },
);

let 전체 = 0;
for (const 쪽 of 쪽들) {
  await p.goto(`${바탕}${쪽.주소}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(300);
  const 문제 = await p.evaluate(() => {
    // 색을 손으로 뜯지 않습니다. Tailwind v4 는 oklab()·color-mix() 를 내보내고,
    // 그 숫자를 0~255 로 알아들으면 흰 바탕을 검정으로 읽습니다(처음에 그렇게 틀렸습니다).
    // 캔버스에 칠하게 해서 브라우저가 해석한 rgba 를 돌려받습니다.
    // ── 색 풀기 ────────────────────────────────────────────────
    // Tailwind v4 는 oklab() 로 내보내는데, Chromium 의 캔버스는 그걸 못 읽고
    // 조용히 검정으로 둡니다. 숫자를 손으로 뜯어도 틀립니다(둘 다 겪었습니다).
    // 그래서 oklab 은 사양대로 직접 sRGB 로 바꿉니다.
    const 감마 = (x) =>
      x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
    const oklab에서 = (L, a, bb, al) => {
      const l = (L + 0.3963377774 * a + 0.2158037573 * bb) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * bb) ** 3;
      const s2 = (L - 0.0894841775 * a - 1.2914855480 * bb) ** 3;
      const 선형 = [
        +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s2,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s2,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s2,
      ];
      return 선형.map((v) => Math.max(0, Math.min(255, Math.round(감마(v) * 255)))).concat(al);
    };
    const 붓 = document.createElement("canvas").getContext("2d");
    const 색풀기 = (css) => {
      const t = (css ?? "").trim();
      if (!t || t === "transparent") return [0, 0, 0, 0];
      const n = (t.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
      if (/^oklab\(/.test(t)) return oklab에서(n[0], n[1], n[2], n[3] ?? 1);
      if (/^oklch\(/.test(t)) {
        const h = ((n[2] ?? 0) * Math.PI) / 180;
        return oklab에서(n[0], (n[1] ?? 0) * Math.cos(h), (n[1] ?? 0) * Math.sin(h), n[3] ?? 1);
      }
      if (/^rgba?\(/.test(t)) return [n[0], n[1], n[2], n[3] ?? 1];
      붓.fillStyle = "#010101";
      try { 붓.fillStyle = t; } catch { return [0, 0, 0, 1]; }
      const v = 붓.fillStyle;
      if (v.startsWith("#")) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
      const m2 = (v.match(/[\d.]+/g) ?? []).map(Number);
      return [m2[0] ?? 0, m2[1] ?? 0, m2[2] ?? 0, m2[3] ?? 1];
    };
    const 겹치기 = (앞, 뒤) => {
      const a = 앞[3];
      return [0, 1, 2].map((i) => Math.round(앞[i] * a + 뒤[i] * (1 - a))).concat(1);
    };
    const 뒤색 = (el) => {
      const 쌓임 = [];
      let n = el;
      while (n) {
        const c = 색풀기(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) 쌓임.push(c);
        if (c[3] >= 0.999) break;
        n = n.parentElement;
      }
      let 바닥 = [255, 255, 255, 1];
      for (const c of 쌓임.reverse()) 바닥 = 겹치기(c, 바닥);
      return 바닥;
    };
    const L = (c) => {
      const [r, g, bb] = c.slice(0, 3).map((v) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bb;
    };
    const 나쁜것 = [];
    for (const el of document.querySelectorAll("body *")) {
      const 글 = [...el.childNodes]
        .filter((n) => n.nodeType === 3 && n.textContent.trim())
        .map((n) => n.textContent.trim()).join(" ");
      if (!글) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) < 0.5) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const fg = 색풀기(cs.color);
      const bg = 뒤색(el);
      const [hi, lo] = [L(겹치기(fg, bg)), L(bg)].sort((a, c) => c - a);
      const 비 = (hi + 0.05) / (lo + 0.05);
      const px = parseFloat(cs.fontSize);
      const 큰글자 = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
      const 기준 = 큰글자 ? 3 : 4.5;
      if (비 < 기준) 나쁜것.push({ 글: 글.slice(0, 30), 비: 비.toFixed(2), 기준, px: px.toFixed(0), 색: cs.color.slice(0, 30) });
    }
    return 나쁜것;
  });
  전체 += 문제.length;
  console.log(`${쪽.이름.padEnd(18)} ${문제.length === 0 ? "통과" : "✗ " + 문제.length + "곳"}`);
  for (const x of 문제.slice(0, 8)) console.log(`           "${x.글}"  ${x.비} < ${x.기준}  (${x.px}px, ${x.색})`);
}
console.log(전체 === 0 ? "\n전부 통과 — 대비 4.5 이상 (큰 글자 3.0)" : `\n문제 ${전체}곳`);
await b.close();
