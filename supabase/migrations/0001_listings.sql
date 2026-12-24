-- The storefront catalogue: one row per listed eros-character card.
-- Only the market's server reads and writes it, with the secret key; no client key can.

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
  card jsonb not null,
  tagline jsonb not null,
  description jsonb not null,
  tags jsonb not null,
  cover_path text not null,
  accent text not null check (accent in ('pink', 'cyan', 'violet')),
  nsfw boolean not null default false,
  price_points integer not null check (price_points >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.listings enable row level security;
revoke all on public.listings from anon, authenticated;
-- The secret key acts as service_role.
grant select, insert, update, delete on public.listings to service_role;

-- Covers are public: the page links them directly. Uploads use the secret key.
insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do nothing;
