-- Bach Musicale: banco do catálogo (Supabase)
-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > colar > Run.
-- Pode rodar de novo sem perder dados (cria só o que ainda não existe).
--
-- O que ele cria:
--   products    catálogo do site (qualquer pessoa lê; só a equipe da loja grava)
--   categories  categorias do menu, criadas e ordenadas pela Área da loja
--   staff       quem é da equipe da loja (pode entrar na Área da loja)
--   bucket "produtos" no Storage para as fotos (qualquer pessoa vê; só a equipe envia)

-- ---------- Produtos ----------
create table if not exists public.products (
  id          text primary key,
  name        text not null check (length(name) between 1 and 140),
  brand       text,
  category    text not null,
  type        text,
  image       text not null,                 -- foto principal (link do Storage, caminho do CDN ou assets/...)
  images      text[],                        -- todas as fotos, quando tiver mais de uma
  price       numeric(10,2) not null check (price > 0),          -- preço no cartão (ou o preço promocional)
  list_price  numeric(10,2) check (list_price is null or list_price > price), -- preço "de" quando está em promoção
  tag         text check (tag in ('Novidade', 'Pronta entrega', 'Vitrine', 'Oferta')),
  featured    boolean not null default false, -- destaque na página inicial
  sold_out    boolean not null default false, -- esgotado
  description text,
  length_m    numeric(4,2),                  -- não usado na Bach (herdado do modelo)
  parts       smallint,                      -- não usado na Bach (herdado do modelo)
  extra       jsonb not null default '{}'::jsonb, -- preço no PIX, cores, ficha técnica, modelo
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_idx on public.products (created_at desc);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Equipe da loja ----------
create table if not exists public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text,
  created_at timestamptz not null default now()
);

-- Diz se quem está logado é da equipe. "security definer" para as regras não dependerem
-- de a pessoa conseguir ler a tabela staff. Fica no schema "private", que a API não expõe:
-- ninguém consegue chamar a função direto pela internet, só as regras abaixo usam.
create schema if not exists private;
create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;
revoke all on function private.is_staff() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_staff() to authenticated;

-- ---------- Regras de acesso (RLS) ----------
alter table public.products enable row level security;
alter table public.staff enable row level security;

drop policy if exists "todos leem produtos" on public.products;
create policy "todos leem produtos" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "equipe cadastra produtos" on public.products;
create policy "equipe cadastra produtos" on public.products
  for insert to authenticated with check (private.is_staff());

drop policy if exists "equipe edita produtos" on public.products;
create policy "equipe edita produtos" on public.products
  for update to authenticated using (private.is_staff()) with check (private.is_staff());

drop policy if exists "equipe exclui produtos" on public.products;
create policy "equipe exclui produtos" on public.products
  for delete to authenticated using (private.is_staff());

-- Cada pessoa da equipe só enxerga a própria linha (o painel usa isso para saber se tem acesso).
drop policy if exists "ve o proprio cadastro de equipe" on public.staff;
create policy "ve o proprio cadastro de equipe" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));
-- Sem regra de insert/update/delete: a equipe só é alterada aqui pelo SQL Editor.

-- ---------- Categorias ----------
-- Enquanto a tabela estiver vazia, o site usa as categorias de assets/js/data.js.
-- Na primeira vez que a loja salvar uma categoria pelo painel, a lista inteira é gravada aqui.
create table if not exists public.categories (
  slug        text primary key check (slug ~ '^[a-z0-9-]{1,40}$'), -- endereço: categoria.html?cat=<slug>
  name        text not null check (length(name) between 1 and 40),
  description text,                          -- texto do topo da página da categoria
  image       text,                          -- foto do quadro na página inicial (vazio = foto de um produto)
  feature     text,                          -- produto em destaque no menu (vazio = automático)
  position    integer not null default 0,    -- ordem no menu
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();

alter table public.categories enable row level security;

drop policy if exists "todos leem categorias" on public.categories;
create policy "todos leem categorias" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "equipe cadastra categorias" on public.categories;
create policy "equipe cadastra categorias" on public.categories
  for insert to authenticated with check (private.is_staff());

drop policy if exists "equipe edita categorias" on public.categories;
create policy "equipe edita categorias" on public.categories
  for update to authenticated using (private.is_staff()) with check (private.is_staff());

drop policy if exists "equipe exclui categorias" on public.categories;
create policy "equipe exclui categorias" on public.categories
  for delete to authenticated using (private.is_staff());

-- ---------- Fotos (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "equipe envia fotos" on storage.objects;
create policy "equipe envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'produtos' and private.is_staff());

drop policy if exists "equipe troca fotos" on storage.objects;
create policy "equipe troca fotos" on storage.objects
  for update to authenticated using (bucket_id = 'produtos' and private.is_staff());

drop policy if exists "equipe apaga fotos" on storage.objects;
create policy "equipe apaga fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'produtos' and private.is_staff());

-- Versão antiga da função (ficava exposta na API). Some depois que as regras acima usam a nova.
drop function if exists public.is_staff();

-- Bancos criados antes da etiqueta "Pronta entrega": atualiza a regra da coluna tag.
alter table public.products drop constraint if exists products_tag_check;
alter table public.products add constraint products_tag_check
  check (tag in ('Novidade', 'Pronta entrega', 'Vitrine', 'Oferta'));