-- Run once in Supabase > SQL Editor, after schema.sql. Adds lesson progress and quiz scores.
-- Progress and scores are reported by the browser, so treat them as study aids, not proof of completion.

create table public.lesson_progress (
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    course_id text not null references public.courses (id),
    lesson_id text not null check (char_length(lesson_id) between 1 and 50),
    completed_at timestamptz not null default now(),
    primary key (user_id, course_id, lesson_id)
);

create table public.quiz_scores (
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    course_id text not null references public.courses (id),
    score integer not null,
    total integer not null check (total > 0),
    check (score between 0 and total),
    primary key (user_id, course_id)
);

alter table public.lesson_progress enable row level security;
alter table public.quiz_scores enable row level security;

revoke all on public.lesson_progress, public.quiz_scores from anon, authenticated;
grant select, delete on public.lesson_progress to authenticated;
grant insert (course_id, lesson_id) on public.lesson_progress to authenticated;
grant select on public.quiz_scores to authenticated;
grant insert (course_id, score, total), update (course_id, score, total) on public.quiz_scores to authenticated;

create policy "own progress" on public.lesson_progress for all to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id = (select auth.uid()) and exists (
        select 1 from public.enrollments e where e.user_id = (select auth.uid()) and e.course_id = lesson_progress.course_id));

create policy "own scores" on public.quiz_scores for all to authenticated
    using (user_id = (select auth.uid()))
    with check (user_id = (select auth.uid()) and exists (
        select 1 from public.enrollments e where e.user_id = (select auth.uid()) and e.course_id = quiz_scores.course_id));
