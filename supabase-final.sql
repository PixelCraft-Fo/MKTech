-- =====================================================================
-- MKTech — tabelele pentru varianta finală a site-ului
--   mesaje   → formularul „Trimite-ne un mesaj” (contact.html)
--   recenzii → recenziile de pe pagina de produs (produs.html)
--   abonati  → newsletterul din footer
--
-- Rulează TOT acest fișier o singură dată în Supabase:
--   SQL Editor → New query → lipești conținutul → Run.
-- Poate fi rulat de mai multe ori fără probleme (nu șterge date).
--
-- Securitate (Row Level Security):
--   - vizitatorii site-ului (rolul „anon”) pot DOAR să adauge mesaje și abonați,
--     fără să-i poată citi, modifica sau șterge;
--   - recenziile pot fi adăugate și citite (sunt publice pe pagina produsului),
--     dar nu pot fi modificate sau șterse de vizitatori;
--   - tu vezi și gestionezi tot din Supabase → Table Editor.
-- =====================================================================


-- ---------- 1. MESAJE (formularul de contact) ----------
create table if not exists public.mesaje (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  nume text not null check (char_length(nume) between 2 and 100),
  email text not null check (char_length(email) between 5 and 254 and email like '%_@_%._%'),
  mesaj text not null check (char_length(mesaj) between 10 and 1000)
);

alter table public.mesaje enable row level security;

drop policy if exists "site poate trimite mesaje" on public.mesaje;
create policy "site poate trimite mesaje"
  on public.mesaje
  for insert
  to anon
  with check (true);

grant insert on public.mesaje to anon;


-- ---------- 2. RECENZII (pagina de produs) ----------
create table if not exists public.recenzii (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  produs_id text not null check (char_length(produs_id) between 3 and 40),
  nume text not null check (char_length(nume) between 2 and 60),
  stele smallint not null check (stele between 1 and 5),
  text text not null check (char_length(text) between 10 and 500)
);

create index if not exists recenzii_produs_idx on public.recenzii (produs_id, created_at desc);

alter table public.recenzii enable row level security;

drop policy if exists "site poate adauga recenzii" on public.recenzii;
create policy "site poate adauga recenzii"
  on public.recenzii
  for insert
  to anon
  with check (true);

drop policy if exists "oricine poate citi recenziile" on public.recenzii;
create policy "oricine poate citi recenziile"
  on public.recenzii
  for select
  to anon
  using (true);

grant select, insert on public.recenzii to anon;


-- ---------- 3. ABONAȚI (newsletter) ----------
-- Emailul este unic: dacă cineva se abonează a doua oară, baza de date refuză
-- (eroare 23505), iar site-ul afișează „Ești deja abonat. Mulțumim!”.
create table if not exists public.abonati (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) between 5 and 254 and email = lower(email) and email like '%_@_%._%')
);

alter table public.abonati enable row level security;

drop policy if exists "site poate adauga abonati" on public.abonati;
create policy "site poate adauga abonati"
  on public.abonati
  for insert
  to anon
  with check (true);

grant insert on public.abonati to anon;


-- ---------- Unde vezi datele ----------
-- Supabase → Table Editor → mesaje / recenzii / abonati.
-- Ca să ștergi o recenzie nepotrivită: Table Editor → recenzii → selectezi rândul → Delete.
-- Ca să dezabonezi pe cineva: Table Editor → abonati → selectezi rândul → Delete.
