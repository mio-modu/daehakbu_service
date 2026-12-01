-- 예배 앱의 표 둘. 심방 앱과 **같은 daehakbu 스키마**에 둡니다.
--
-- 왜 같은 스키마인가 — 같은 60명이기 때문입니다. members 를 두 벌 두면
-- 반드시 어긋나고, 어긋나는 순간 둘 다 못 믿게 됩니다.
-- 그리고 '예배 기록 → 심방 → 넘기기'로 이어지는 연결이 이 공유에 걸려 있습니다.
--
-- 왜 public 이 아닌가 — 이 프로젝트는 기도담(prayer-app)과 한 Supabase 를 나눠 씁니다.
-- PostgREST 는 public 과 graphql_public 만 바깥에 엽니다. daehakbu 는 노출 목록에
-- 없으므로 기도담의 anon 키로는 이 표에 닿을 길 자체가 없습니다.
--
-- 돌리는 법: Supabase 대시보드 > SQL Editor 에 이 파일을 그대로 붙여 실행합니다.

set search_path to daehakbu, public;

-- ─────────────────────────────────────────────────────────────
-- 예배 — 주일 한 번. 교역자가 미리 또는 당일에 한 줄 만듭니다.
--
--   적을질문  주마다 돌립니다. 같은 질문 8주면 8주째엔 아무도 안 읽습니다.
--             1주 한 장면 / 2주 어디에 쓰라고 / 3주 삶으로 드린 예배 / 4주 감사
--   나눌질문  OBC 의 "소그룹에서 나눌 질문 하나만 남겨 주십시오" 자리입니다.
--             '이번 주, 내가 …' 형태로 적습니다. 해석이 아니라 이번 주 할 일을 묻습니다.
-- ─────────────────────────────────────────────────────────────
create table if not exists 예배 (
  id          uuid primary key default gen_random_uuid(),
  날짜        date not null unique,
  본문        text,
  설교제목    text,
  -- 지체 화면 첫 칸에 그대로 뜨는 문구. 기본값을 OBC 문구로 못 박아 둡니다.
  적을질문    text not null default '오늘 가장 마음에 남은 한 장면',
  나눌질문    text,
  -- 이야기가 빨리 끝나는 순에만 던지는 두 번째 질문. OBC 진행 노트의 방식입니다.
  나눌질문둘  text,
  나눌본문    text,
  -- 90초 창문. 닫으면 새로 못 적습니다. 예배 뒤에도 열어 둘 수 있습니다.
  열림        boolean not null default true,
  만든때      timestamptz not null default now()
);

create index if not exists 예배_날짜_idx on 예배 (날짜 desc);

-- ─────────────────────────────────────────────────────────────
-- 예배기록 — 지체 한 사람이 한 예배에 한 줄. 민감한 글입니다.
--
--   공개는 기본값이 '아니오'입니다. 체크해야 나눕니다. 그래야 솔직하게 씁니다.
--     순나눔   우리 순에서 나눠도 괜찮아요  → 순장 화면에 뜹니다
--     전체나눔 전체에 나눠도 괜찮아요      → 교역자가 예배 때 읽을 수 있습니다
--     이름밝힘 이름을 밝혀도 괜찮아요      → 체크 안 하면 이름을 부르지 않습니다
-- ─────────────────────────────────────────────────────────────
create table if not exists 예배기록 (
  id          uuid primary key default gen_random_uuid(),
  예배_id     uuid not null references 예배 (id)    on delete cascade,
  member_id   uuid not null references members (id) on delete cascade,
  -- "한 장면"이라는 말을 바꾸지 않습니다. '소감'이나 '느낀 점'으로 쓰면
  -- 길게 써야 할 것 같아서 안 씁니다. 한 장면은 고르기만 하면 됩니다.
  -- 글자 수 상한을 두지 않습니다 — 강의 노트가 "분량보다"라고 못 박았습니다.
  한장면      text not null,
  기도        text,
  순나눔      boolean not null default false,
  전체나눔    boolean not null default false,
  이름밝힘    boolean not null default false,
  -- 주중 아무 때나. 알림은 보내지 않습니다. 보내는 순간 숙제가 됩니다.
  응답함      boolean not null default false,
  응답메모    text,
  응답한날    date,
  -- 교역자가 설교 때 꺼낼 순서. null 이면 고르지 않은 것입니다.
  고름        smallint,
  -- 적은 기기를 가리키는 임의의 값. **이름만 골라서는 남의 글을 못 보게** 하는 자리입니다.
  -- 로그인이 없으므로 명단에서 이름을 고르는 것만으로 들어옵니다. 그 상태로
  -- '나의 기록'을 member_id 만으로 찾으면, 남의 이름을 골라 그 사람의 기도를
  -- 읽을 수 있습니다. 그래서 자기 글을 되읽는 길은 member_id + 기기 둘이 맞을 때만 엽니다.
  -- 교역자·순장 화면은 키로 들어오므로 이 열을 보지 않습니다.
  기기        text,
  만든때      timestamptz not null default now(),
  고친때      timestamptz,
  -- 한 사람이 한 예배에 한 줄. 다시 들어오면 고치는 것이 됩니다.
  unique (예배_id, member_id)
);

create index if not exists 예배기록_예배_idx     on 예배기록 (예배_id);
create index if not exists 예배기록_member_idx   on 예배기록 (member_id);
create index if not exists 예배기록_기기_idx     on 예배기록 (member_id, 기기);
create index if not exists 예배기록_전체나눔_idx on 예배기록 (예배_id, 전체나눔);
create index if not exists 예배기록_고름_idx     on 예배기록 (예배_id, 고름) where 고름 is not null;

-- ─────────────────────────────────────────────────────────────
-- RLS — 켜고, 정책은 만들지 않습니다. 심방 앱의 다섯 표와 같은 규칙입니다.
-- 정책이 없으면 anon·authenticated 는 아무 줄도 읽지 못합니다.
-- 서버는 Postgres 연결 문자열로 들어오므로 RLS 와 무관하게 동작합니다.
-- (전용 역할 yebae 로 좁힐 때는 supabase/예배역할만들기.sql 이 정책을 함께 깝니다.)
-- ─────────────────────────────────────────────────────────────
alter table 예배     enable row level security;
alter table 예배기록 enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on 예배, 예배기록 from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on 예배, 예배기록 from authenticated;
  end if;
end $$;
