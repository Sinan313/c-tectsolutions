-- Run once in Supabase > SQL Editor. Plan and course ids must match js/data.js.

create table public.plans (id text primary key, price_cents integer not null check (price_cents > 0));
insert into public.plans values ('basic', 19900), ('premium', 39900), ('professional', 59900);

create table public.courses (id text primary key);
insert into public.courses values ('digital-marketing'), ('full-stack'), ('data-science'), ('python'), ('php'), ('creative-writing');

create table public.enrollments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    course_id text not null references public.courses (id),
    plan_id text not null references public.plans (id),
    status text not null default 'pending' check (status in ('pending', 'paid')),
    order_id text unique,
    payment_id text unique,
    created_at timestamptz not null default now(),
    unique (user_id, course_id)
);

create table public.messages (
    id bigint generated always as identity primary key,
    name text not null check (char_length(name) between 1 and 100),
    email text not null check (char_length(email) between 3 and 200),
    subject text not null check (char_length(subject) between 1 and 150),
    message text not null check (char_length(message) between 1 and 4000),
    created_at timestamptz not null default now()
);

alter table public.plans enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.messages enable row level security;

revoke all on public.plans, public.courses, public.enrollments, public.messages from anon, authenticated;
grant select, delete on public.enrollments to authenticated;
-- Users may choose only the course and plan. Status and payment fields are set by the server.
grant insert (course_id, plan_id) on public.enrollments to authenticated;
grant insert (name, email, subject, message) on public.messages to anon, authenticated;
grant select on public.plans to service_role;
grant select, update on public.enrollments to service_role;

create policy "read own enrollments" on public.enrollments for select to authenticated using (user_id = (select auth.uid()));
create policy "add own enrollments" on public.enrollments for insert to authenticated with check (user_id = (select auth.uid()));
create policy "cancel own unpaid enrollments" on public.enrollments for delete to authenticated using (user_id = (select auth.uid()) and status = 'pending');
create policy "send a message" on public.messages for insert to anon, authenticated with check (true);
