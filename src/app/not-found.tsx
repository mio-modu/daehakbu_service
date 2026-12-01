/**
 * 키가 없거나 틀렸을 때 나오는 화면입니다.
 * 일부러 아무것도 말하지 않습니다 — "키가 틀렸다"는 말도 정보입니다.
 */
export default function 없음() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <p className="text-sm text-muted">404 — 이 페이지를 찾을 수 없습니다.</p>
    </main>
  );
}
