create extension if not exists pgcrypto;

create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) > 0),
  descricao text,
  preco numeric(12, 2) not null check (preco >= 0),
  created_at timestamptz not null default now()
);

ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;