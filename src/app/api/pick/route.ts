import { NextResponse } from "next/server";
import { 묶어쓰기 } from "@/lib/db/연결";
import { 지금역할 } from "@/lib/auth/권한";

/**
 * 설교 때 꺼낼 것을 담거나 뺍니다. 교역자만.
 *
 * '지난주의 응답' 2분이 이 바퀴에서 가장 중요한 칸입니다.
 * 사람들이 적지 않는 이유는 귀찮아서가 아니라 아무 일도 일어나지 않기 때문입니다.
 * 지난주에 적은 것이 이번 주 예배에서 소리 내어 읽히면, 다음 주에 또 적습니다.
 */
export async function POST(req: Request) {
  if ((await 지금역할()) !== "pastor") {
    return new NextResponse(null, { status: 404 });
  }

  const 폼 = await req.formData();
  const id = String(폼.get("id") ?? "");
  const 예배_id = String(폼.get("예배_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(예배_id)) {
    return new NextResponse(null, { status: 307, headers: { Location: "/pastor" } });
  }

  await 묶어쓰기(async (q) => {
    const [현재] = (await q(`select 고름 from 예배기록 where id = $1`, [id])) as {
      고름: number | null;
    }[];
    if (현재?.고름 != null) {
      await q(`update 예배기록 set 고름 = null where id = $1`, [id]);
      return;
    }
    // 다음 번호. 비어 있으면 1 부터.
    const [끝] = (await q(
      `select coalesce(max(고름), 0) + 1 as 다음 from 예배기록 where 예배_id = $1`,
      [예배_id],
    )) as { 다음: number }[];
    await q(`update 예배기록 set 고름 = $2 where id = $1`, [id, 끝?.다음 ?? 1]);
  });

  return new NextResponse(null, {
    status: 307,
    headers: { Location: `/pastor?svc=${예배_id}` },
  });
}
