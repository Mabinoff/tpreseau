-- Fourni aux étudiants — à exécuter dans le SQL Editor de votre BDD cloud (ex. Supabase)
-- Puis exécuter seed.sql

create table if not exists public.notes (
  id bigint generated always as identity primary key,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);

alter table public.notes enable row level security;

-- Lab pédagogique : lecture/écriture via la clé anon.
-- En prod réelle, resserrez les policies (auth.uid(), etc.).
-- (drop + create : le script peut être rejoué sans erreur)
drop policy if exists "fil_rouge_anon_select" on public.notes;
create policy "fil_rouge_anon_select"
  on public.notes for select
  to anon
  using (true);

drop policy if exists "fil_rouge_anon_insert" on public.notes;
create policy "fil_rouge_anon_insert"
  on public.notes for insert
  to anon
  with check (true);

grant select, insert on table public.notes to anon;
