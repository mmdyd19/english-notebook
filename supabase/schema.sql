-- 내 영어 표현장: Supabase SQL Editor 에서 한 번 실행
-- 원칙: 로그인한 본인 행만 읽기/쓰기 가능 (RLS). 비로그인(anon)은 아무것도 못 함.

create table if not exists public.cards (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  expr       text not null check (char_length(expr) between 1 and 2000),
  ctype      text check (char_length(ctype)     <= 2000),
  source     text check (char_length(source)    <= 2000),
  sentence   text check (char_length(sentence)  <= 2000),
  lit        text check (char_length(lit)       <= 2000),
  nat        text check (char_length(nat)       <= 2000),
  meaning    text check (char_length(meaning)   <= 2000),
  formality  text check (char_length(formality) <= 2000),
  mine       text check (char_length(mine)      <= 2000),
  example    text check (char_length(example)   <= 2000),
  created    date not null default current_date,
  due        date not null default current_date,
  level      int  not null default 0 check (level between 0 and 6),
  used       boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists cards_user_idx on public.cards (user_id);

-- 추가 칸: 휴지통(지운 시각), 비교·메모
alter table public.cards add column if not exists deleted_at timestamptz;
alter table public.cards add column if not exists note text check (char_length(note) <= 2000);

alter table public.cards enable row level security;

drop policy if exists "own rows select" on public.cards;
drop policy if exists "own rows insert" on public.cards;
drop policy if exists "own rows update" on public.cards;
drop policy if exists "own rows delete" on public.cards;

create policy "own rows select" on public.cards
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.cards
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows update" on public.cards
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows delete" on public.cards
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 비로그인 사용자는 테이블 권한 자체를 없앤다
revoke all on public.cards from anon;
-- TRUNCATE 는 RLS 를 무시하고 표 전체를 지울 수 있으므로 반드시 뺀다
revoke all on public.cards from authenticated;
grant select, insert, update, delete on public.cards to authenticated;

-- 발음기호 (서버 함수 ipa 가 처음 한 번 채우고 저장)
alter table public.cards add column if not exists ipa text check (char_length(ipa) <= 300);

-- 복습 기록 (📈 내 기록 · 주간 리포트용)
create table if not exists public.review_log (
  id      uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id uuid,
  ok      boolean not null,
  mode    text not null default 'see' check (mode in ('see','speak')),
  at      timestamptz not null default now()
);
create index if not exists review_log_user_at on public.review_log (user_id, at desc);
alter table public.review_log enable row level security;
drop policy if exists "own log select" on public.review_log;
drop policy if exists "own log insert" on public.review_log;
create policy "own log select" on public.review_log for select to authenticated using ((select auth.uid()) = user_id);
create policy "own log insert" on public.review_log for insert to authenticated with check ((select auth.uid()) = user_id);
revoke all on public.review_log from anon, authenticated;
grant select, insert on public.review_log to authenticated;

-- 서버 함수(Edge Function: grade, signup)가 쓰는 관리자 역할 권한 (새 표 자동 권한을 꺼 두었으므로 직접 부여)
grant select, insert, update on public.cards to service_role;
grant select, update on public.entries to service_role;

-- 자동 채점(Gemini) 하루 사용량 (서버 함수에서만 사용)
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null default current_date,
  count   int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select, update on public.ai_usage to service_role;
create or replace function public.bump_ai_usage(uid uuid, lim int)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.ai_usage (user_id, day, count) values (uid, current_date, 1)
  on conflict (user_id, day) do update set count = public.ai_usage.count + 1
  returning count into n;
  if n > lim then
    update public.ai_usage set count = count - 1 where user_id = uid and day = current_date;
    return -1;
  end if;
  return n;
end $$;
revoke all on function public.bump_ai_usage(uuid, int) from public, anon, authenticated;
grant execute on function public.bump_ai_usage(uuid, int) to service_role;

-- 기초 노트: 기본 노트는 앱 파일(grammar-base.js)에 있어 누구나 보고, 여기는 각자의 "내 노트"만
create table if not exists public.grammar_notes (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category   text not null check (char_length(category) between 1 and 40),
  title      text not null check (char_length(title) between 1 and 200),
  body       text check (char_length(body) <= 4000),
  examples   text check (char_length(examples) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists grammar_notes_user_idx on public.grammar_notes (user_id);
alter table public.grammar_notes enable row level security;
drop policy if exists "own notes select" on public.grammar_notes;
drop policy if exists "own notes insert" on public.grammar_notes;
drop policy if exists "own notes update" on public.grammar_notes;
drop policy if exists "own notes delete" on public.grammar_notes;
create policy "own notes select" on public.grammar_notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "own notes insert" on public.grammar_notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own notes update" on public.grammar_notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own notes delete" on public.grammar_notes for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.grammar_notes from anon, authenticated;
grant select, insert, update, delete on public.grammar_notes to authenticated;

-- 받은함 · 영어 일기 · 작문 연습
-- 앱 사용자는 쓰기·읽기·삭제만. 검사 결과(feedback, status)는 Claude 선생님(postgres 권한)만 쓴다.
create table if not exists public.entries (
  id           uuid primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind         text not null check (kind in ('diary','writing','inbox')),
  title        text check (char_length(title) <= 200),
  body         text not null check (char_length(body) between 1 and 8000),
  target_exprs text check (char_length(target_exprs) <= 1000),
  status       text not null default 'new' check (status in ('new','checked')),
  feedback     jsonb check (feedback is null or pg_column_size(feedback) <= 60000),
  created_at   timestamptz not null default now(),
  checked_at   timestamptz
);
create index if not exists entries_user_idx on public.entries (user_id, created_at desc);
create index if not exists entries_status_idx on public.entries (status) where status = 'new';
alter table public.entries enable row level security;
drop policy if exists "own entries select" on public.entries;
drop policy if exists "own entries insert" on public.entries;
drop policy if exists "own entries delete" on public.entries;
create policy "own entries select" on public.entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "own entries insert" on public.entries for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'new' and feedback is null);
create policy "own entries delete" on public.entries for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.entries from anon, authenticated;
grant select, insert, delete on public.entries to authenticated;
