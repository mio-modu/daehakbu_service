import "server-only";
import { 질의, 한줄 } from "@/lib/db/연결";
import type { 기록, 나눔줄 } from "@/lib/타입";

const 칸 = `r.id, r.예배_id, r.member_id, m.이름, m.순,
            r.한장면, r.기도, r.순나눔, r.전체나눔, r.이름밝힘,
            r.응답함, r.응답메모, r.응답한날::text as 응답한날,
            r.고름, r.만든때::text as 만든때`;

/** 이 사람이 이 예배에 이미 적었는가. 다시 들어오면 고치는 것이 됩니다. */
export async function 내기록(예배_id: string, member_id: string): Promise<기록 | null> {
  return 한줄<기록>(
    `select ${칸} from 예배기록 r join members m on m.id = r.member_id
     where r.예배_id = $1 and r.member_id = $2`,
    [예배_id, member_id],
  );
}

/**
 * 내가 지금까지 적은 것. **member_id 와 기기가 둘 다 맞아야** 돌려줍니다.
 *
 * 로그인이 없어서 명단에서 이름만 고르면 들어옵니다. member_id 만으로 찾으면
 * 남의 이름을 골라 그 사람의 기도를 읽을 수 있습니다. 그래서 길을 좁힙니다.
 * 폰을 바꾸면 지난 기록이 안 보입니다 — 그건 의도된 불편입니다.
 */
export async function 내가적은것(member_id: string, 기기: string): Promise<기록[]> {
  return 질의<기록>(
    `select ${칸} from 예배기록 r
     join members m on m.id = r.member_id
     join 예배 v on v.id = r.예배_id
     where r.member_id = $1 and r.기기 = $2
     order by v.날짜 desc`,
    [member_id, 기기],
  );
}

/**
 * 순장 나눔판. 한 예배 · 한 순.
 *
 * - '우리 순에서 나눠도 괜찮아요'에 체크한 것만 글이 뜹니다. 기본값은 비공개입니다
 * - **안 적은 사람도 이름을 보여 줍니다** — 빠뜨리지 않기 위해서입니다.
 *   다만 채근하지 않습니다. 숫자로 세지 않고, 순서도 이름순 그대로 둡니다
 */
export async function 순나눔판(예배_id: string, 순: string): Promise<나눔줄[]> {
  return 질의<나눔줄>(
    `select m.id as member_id, m.이름,
            case when r.순나눔 then r.한장면 end as 한장면,
            case when r.순나눔 then r.기도   end as 기도
     from members m
     left join 예배기록 r on r.member_id = m.id and r.예배_id = $1
     where m.순 = $2
     order by m.이름`,
    [예배_id, 순],
  );
}

/** 교역자: 이 예배에 올라온 글 전부. 전체나눔에 체크한 것이 맨 위로 옵니다. */
export async function 올라온것(예배_id: string): Promise<기록[]> {
  return 질의<기록>(
    `select ${칸} from 예배기록 r join members m on m.id = r.member_id
     where r.예배_id = $1
     order by r.전체나눔 desc, r.고름 nulls last, m.순 nulls last, m.이름`,
    [예배_id],
  );
}

/** 설교 때 띄울 것. 교역자가 고른 순서대로. */
export async function 고른것(예배_id: string): Promise<기록[]> {
  return 질의<기록>(
    `select ${칸} from 예배기록 r join members m on m.id = r.member_id
     where r.예배_id = $1 and r.고름 is not null
     order by r.고름`,
    [예배_id],
  );
}

/**
 * 한 사람이 쌓아 온 것. 이게 목양 자료입니다.
 * 설문은 한 번의 사진이고, 이것은 움직이는 기록입니다.
 * 분기 말 간증문도 여기서 뽑습니다 — 빈 종이에서 시작하지 않게 합니다.
 */
export async function 사람이쌓은것(member_id: string, 최대 = 40): Promise<기록[]> {
  return 질의<기록>(
    `select ${칸}, v.날짜::text as 예배날짜 from 예배기록 r
     join members m on m.id = r.member_id
     join 예배 v on v.id = r.예배_id
     where r.member_id = $1
     order by v.날짜 desc limit $2`,
    [member_id, 최대],
  );
}

/**
 * 조용한 사람 — 최근 세 번의 예배에서 한 번도 안 적은 사람.
 * **출석부보다 정확한 돌봄 신호**입니다. 이 숫자는 교역자 화면에만 있습니다.
 * 지체·순장 화면에 참여율을 띄우지 않습니다. 세는 순간 숙제가 됩니다.
 */
export async function 조용한사람(): Promise<{ id: string; 이름: string; 순: string | null }[]> {
  return 질의(
    `with 최근 as (select id from 예배 order by 날짜 desc limit 3)
     select m.id, m.이름, m.순 from members m
     where not exists (
       select 1 from 예배기록 r
       where r.member_id = m.id and r.예배_id in (select id from 최근)
     )
     order by m.순 nulls last, m.이름`,
  );
}
