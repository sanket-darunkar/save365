create table public.savings_records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  saving_date date not null,
  amount smallint not null check (amount between 1 and 365),
  created_at timestamptz not null default now(),
  constraint savings_records_date_2027 check (saving_date between date '2027-01-01' and date '2027-12-31'),
  constraint savings_records_pkey primary key (user_id, saving_date),
  constraint savings_records_unique_amount unique (user_id, amount)
);
alter table public.savings_records enable row level security;
revoke all on public.savings_records from anon, authenticated;
grant select, insert, delete on public.savings_records to authenticated;
create policy "Users read their own savings" on public.savings_records for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users add their own savings" on public.savings_records for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete their own savings" on public.savings_records for delete to authenticated using ((select auth.uid()) = user_id);
