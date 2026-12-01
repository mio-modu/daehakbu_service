import { NextResponse } from "next/server";
import { 한줄 } from "@/lib/db/연결";
import { 지금역할 } from "@/lib/auth/권한";

/** 예배 한 줄을 만들거나 고칩니다. 교역자만. */
export async function POST(req: Request) {
  if ((await 지금역할()) !== "pastor") {
    return new NextResponse(null, { status: 404 });
  }

  const 폼 = await req.formData();
  const 글 = (이름: string, 길이 = 300) => {
    const v = String(폼.get(이름) ?? "").trim().slice(0, 길이);
    return v || null;
  };
  const 날짜 = 글("날짜", 10);
  if (!날짜 || !/^\d{4}-\d{2}-\d{2}$/.test(날짜)) {
    return new NextResponse(null, { status: 307, headers: { Location: "/pastor?bad=date" } });
  }
  const 적을질문 = 글("적을질문") ?? "오늘 가장 마음에 남은 한 장면";

  const 줄 = await 한줄<{ id: string }>(
    `insert into 예배 (날짜, 본문, 설교제목, 적을질문, 나눌질문, 나눌질문둘, 나눌본문, 열림)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     on conflict (날짜) do update set
       본문 = excluded.본문,
       설교제목 = excluded.설교제목,
       적을질문 = excluded.적을질문,
       나눌질문 = excluded.나눌질문,
       나눌질문둘 = excluded.나눌질문둘,
       나눌본문 = excluded.나눌본문,
       열림 = excluded.열림
     returning id`,
    [
      날짜,
      글("본문"),
      글("설교제목"),
      적을질문,
      글("나눌질문", 500),
      글("나눌질문둘", 500),
      글("나눌본문"),
      폼.get("열림") === "on",
    ],
  );

  const 주소 = 줄 ? `/pastor?svc=${줄.id}&saved=1` : "/pastor";
  return new NextResponse(null, { status: 307, headers: { Location: 주소 } });
}
