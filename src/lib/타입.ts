/** 한 주일의 예배. 교역자가 한 줄 만듭니다. */
export type 예배 = {
  id: string;
  날짜: string;
  본문: string | null;
  설교제목: string | null;
  적을질문: string;
  나눌질문: string | null;
  나눌질문둘: string | null;
  나눌본문: string | null;
  열림: boolean;
};

/** 지체 한 사람이 한 예배에 적은 한 줄. */
export type 기록 = {
  id: string;
  예배_id: string;
  member_id: string;
  이름: string;
  순: string | null;
  한장면: string;
  기도: string | null;
  순나눔: boolean;
  전체나눔: boolean;
  이름밝힘: boolean;
  응답함: boolean;
  응답메모: string | null;
  응답한날: string | null;
  고름: number | null;
  만든때: string;
};

/** 순장 나눔판의 한 줄. 안 적은 사람도 이름이 뜹니다. */
export type 나눔줄 = {
  member_id: string;
  이름: string;
  한장면: string | null;
  기도: string | null;
};

export type 사람 = { id: string; 이름: string; 순: string | null };
