-- 예배 앱 전용 DB 역할. **명단이 들어가고 앱이 안정된 뒤에** 돌리십시오.
--
-- 왜 필요한가 —
-- 예배 앱은 키 없이 60명이 들어오는 앱입니다. 그 앱의 DATABASE_URL 이
-- members 전체(고민·아쉬운점·한마디·메모·연락처)와 prayers 를 읽을 수 있으면
-- 위험이 큽니다. 심방 앱은 교역자 한 명이 키로 들어오지만 이쪽은 다릅니다.
--
-- 이렇게 좁히면 예배 앱이 통째로 털려도 지체들의 속엣말은 나가지 않습니다.
-- 심방 앱은 지금처럼 postgres 로 붙습니다.
--
-- ── 돌리는 법 ────────────────────────────────────────────────
-- 1. 아래 <비밀번호> 를 직접 지은 긴 값으로 바꿉니다.
--    @ # / : % 같은 기호를 넣지 마십시오 — 연결 문자열이 그 자리에서 잘립니다.
-- 2. Supabase 대시보드 > SQL Editor 에 붙여 실행합니다.
-- 3. Vercel 의 DATABASE_URL 을 이 역할로 바꿉니다. 아이디만 갈아 끼웁니다:
--      postgresql://yebae.uyauwsnwswifaosbodre:<비밀번호>@...pooler.supabase.com:5432/postgres
--    (Supavisor 는 아이디 뒤의 .{ref} 로 프로젝트를 찾고, 실제 DB 에는 앞의
--     이름으로 붙습니다. 그래서 ref 를 꼭 붙입니다.)
-- 4. **환경변수를 바꾼 뒤 반드시 재배포하십시오.** Vercel 은 이미 돌고 있는
--    배포에는 새 값을 반영하지 않습니다.

create role yebae login password '<비밀번호>';

grant usage on schema daehakbu to yebae;

-- members — **이름과 순만** 봅니다.
-- 고민 · 아쉬운점 · 리더라면 · 한마디 · 메모 · 연락처 · 설문 답에는 권한을
-- 주지 않습니다. 열을 하나씩 적는 것이 번거로워도 이 방식이어야 합니다 —
-- 표 전체에 select 를 주면 나중에 열이 늘 때 조용히 새어 나갑니다.
grant select (id, 이름, 순) on daehakbu.members to yebae;

-- 예배 · 예배기록 — 이 앱의 표입니다. 읽고 씁니다.
grant select, insert, update on daehakbu.예배     to yebae;
grant select, insert, update on daehakbu.예배기록 to yebae;

-- prayers · meetings · attendees · settings — 심방 앱의 표입니다. 권한 없음.
-- (아무것도 주지 않는 것이 곧 금지입니다. 명시적으로 적어 두는 것은 의도를
--  남기기 위해서입니다.)

-- ── RLS 정책 ─────────────────────────────────────────────────
-- 두 표에는 RLS 가 켜져 있고 정책이 하나도 없습니다. 그 상태로는 yebae 가
-- **한 줄도 못 읽습니다**(postgres 는 소유자라서 통과합니다).
-- 그래서 yebae 에게만 열어 주는 정책을 깝니다. anon·authenticated 는 그대로 막힙니다.
create policy 예배앱_예배     on daehakbu.예배     for all to yebae using (true) with check (true);
create policy 예배앱_예배기록 on daehakbu.예배기록 for all to yebae using (true) with check (true);

-- ── 좁혀졌는지 직접 재 봅니다 ────────────────────────────────
-- 설정만 믿지 않고 그 역할이 되어 읽어 봅니다.
do $$
begin
  set local role yebae;
  begin
    perform 1 from daehakbu.prayers limit 1;
    raise exception '막혀 있어야 하는데 prayers 가 읽혔습니다';
  exception when insufficient_privilege then
    raise notice 'prayers        막힘 · 권한없음  ✓';
  end;
  begin
    perform 고민 from daehakbu.members limit 1;
    raise exception '막혀 있어야 하는데 members.고민 이 읽혔습니다';
  exception when insufficient_privilege then
    raise notice 'members.고민   막힘 · 권한없음  ✓';
  end;
  perform 이름 from daehakbu.members limit 1;
  raise notice 'members.이름   읽힘              ✓';
  reset role;
end $$;
