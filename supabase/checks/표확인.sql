-- 올린 뒤 재 보는 것. 설정만 믿지 않습니다.
-- Supabase SQL Editor 에 붙여 실행하고, 아래 기대값과 맞는지 눈으로 봅니다.

-- 1. 표가 daehakbu 에 있는가 (기대: 예배 · 예배기록 둘 다 있음)
select table_name from information_schema.tables
where table_schema = 'daehakbu' and table_name in ('예배', '예배기록')
order by table_name;

-- 2. 기도담 public 에 새지 않았는가 (기대: 0)
select count(*) as 기도담에섞인것 from information_schema.tables
where table_schema = 'public' and table_name in ('예배', '예배기록');

-- 3. RLS 가 켜져 있는가 (기대: 둘 다 true)
select relname, relrowsecurity from pg_class
where relnamespace = 'daehakbu'::regnamespace and relname in ('예배', '예배기록');

-- 4. anon 이 스키마에 닿는가 (기대: false)
select has_schema_privilege('anon', 'daehakbu', 'usage') as anon_스키마접근;

-- 5. anon 이 되어 직접 읽어 봅니다 (기대: 권한없음으로 터짐)
do $$
begin
  set local role anon;
  begin
    perform 1 from daehakbu.예배기록 limit 1;
    raise exception 'anon 이 예배기록을 읽었습니다 — 즉시 고치십시오';
  exception when insufficient_privilege then
    raise notice 'anon → 예배기록  막힘 · 권한없음  ✓';
  end;
  reset role;
end $$;

-- 6. members 를 심방 앱과 **함께** 보고 있는가 (기대: 60 — 명단이 들어간 뒤)
select count(*) as 명단수 from daehakbu.members;
