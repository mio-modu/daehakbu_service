-- 로컬에서 화면을 확인할 때 쓰는 가짜 데이터입니다.
-- **운영 DB(Supabase)에 넣지 마십시오.** members 는 심방 앱이 주인입니다.
--
--   psql ... -f supabase/seed/예시-로컬.sql
set search_path to daehakbu, public;

insert into members (이름, 이름키, 순, 학년, 상태) values
  ('가온',   '가온',   '1순', '1', '재학'),
  ('나래',   '나래',   '1순', '2', '재학'),
  ('다슬',   '다슬',   '1순', '3', '재학'),
  ('라온',   '라온',   '1순', '4 이상', '재학'),
  ('마루',   '마루',   '2순', '2', '재학'),
  ('바름',   '바름',   '2순', '3', '휴학'),
  ('사랑',   '사랑',   '2순', null, '졸업'),
  ('아름',   '아름',   '2순', '1', '재학'),
  ('자람',   '자람',   '3순', '4 이상', '졸업유예'),
  ('차오름', '차오름', '3순', '2', '재학'),
  ('카람',   '카람',   '3순', '3', '재학'),
  ('하람',   '하람',   null,  null, null)
on conflict (이름키) do nothing;

insert into 예배 (날짜, 본문, 설교제목, 적을질문, 나눌질문, 나눌질문둘, 나눌본문, 열림)
values (
  (now() at time zone 'Asia/Seoul')::date,
  '요한복음 1:1-18',
  '영광을 만나기 위한 준비',
  '오늘 가장 마음에 남은 한 장면',
  '이번 주, 내가 눈을 들어 보아야 할 밭은 어디입니까?',
  '그 사람이 한 것은 설득이었습니까, "와서 보라"였습니까?',
  '요한복음 4:35',
  true
)
on conflict (날짜) do nothing;

-- 공개 상태를 섞어 둡니다. 비공개가 기본값이라는 것을 화면에서 확인하려고요.
insert into 예배기록 (예배_id, member_id, 한장면, 기도, 순나눔, 전체나눔, 이름밝힘, 기기)
select v.id, m.id, d.한장면, d.기도, d.순나눔, d.전체나눔, d.이름밝힘, 'seed-device-0001'
from 예배 v
join (values
  ('가온',   '내가 먼저 사랑했다는 말이 오래 남았어요',                 '진로 때문에 조급한 마음을 내려놓게 해 주세요', true,  true,  true),
  ('나래',   '조급해하지 말라고 하시는 것 같았어요',                     '이번 학기 끝까지 버틸 힘',                     true,  false, false),
  ('다슬',   '말씀이 육신이 되어 우리 가운데 거하셨다는 한 구절',         null,                                           true,  true,  false),
  ('마루',   '빛이 어둠에 비치되 어둠이 깨닫지 못하더라',                 '가족이 교회에 함께 오게 해 주세요',            true,  false, false),
  ('바름',   '아무에게도 말 못한 게 있는데 오늘 들킨 것 같았습니다',       '혼자 있는 시간이 두렵지 않게',                 false, false, false),
  ('자람',   '은혜 위에 은혜라는 말',                                     '졸업 후의 길',                                 true,  true,  false)
) as d(이름, 한장면, 기도, 순나눔, 전체나눔, 이름밝힘) on true
join members m on m.이름 = d.이름
where v.날짜 = (now() at time zone 'Asia/Seoul')::date
on conflict (예배_id, member_id) do nothing;

-- 설교 때 꺼낼 것 하나를 담아 둡니다 (/show 확인용).
update 예배기록 set 고름 = 1
where id = (
  select r.id from 예배기록 r join members m on m.id = r.member_id
  where r.전체나눔 and m.이름 = '가온' limit 1
);

-- 응답 하나 (/mine 확인용).
update 예배기록 set 응답함 = true,
                    응답메모 = '면접을 보게 됐어요',
                    응답한날 = (now() at time zone 'Asia/Seoul')::date
where id = (
  select r.id from 예배기록 r join members m on m.id = r.member_id
  where m.이름 = '나래' limit 1
);
