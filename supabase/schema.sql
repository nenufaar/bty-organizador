-- =============================================================================
-- Better Than Yesterday (BTY) - Esquema inicial de base de datos (Supabase)
-- Región recomendada: Unión Europea (Frankfurt)
-- Seguridad: RLS activado en TODAS las tablas. Cada usuario solo accede a lo suyo.
-- =============================================================================

-- Función reutilizable para actualizar la columna actualizado_en
create or replace function public.actualizar_fecha()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. PERFILES (datos mínimos + constancia de consentimiento legal +18)
-- -----------------------------------------------------------------------------
create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '',
  correo text not null default '',
  mayor_de_18 boolean not null default false,
  acepto_privacidad_en timestamptz,
  acepto_transferencia_en timestamptz,
  version_legal text not null default 'v1',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

drop trigger if exists trg_perfiles_actualizado on public.perfiles;
create trigger trg_perfiles_actualizado
  before update on public.perfiles
  for each row execute function public.actualizar_fecha();

alter table public.perfiles enable row level security;

revoke all on public.perfiles from anon;
grant select, insert, update, delete on public.perfiles to authenticated;

drop policy if exists "perfiles_select_propio" on public.perfiles;
create policy "perfiles_select_propio" on public.perfiles
  for select to authenticated
  using (auth.uid() = id);

drop policy if exists "perfiles_insert_propio" on public.perfiles;
create policy "perfiles_insert_propio" on public.perfiles
  for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "perfiles_update_propio" on public.perfiles;
create policy "perfiles_update_propio" on public.perfiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "perfiles_delete_propio" on public.perfiles;
create policy "perfiles_delete_propio" on public.perfiles
  for delete to authenticated
  using (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- 2. OBJETIVOS (corto, medio y largo plazo)
-- -----------------------------------------------------------------------------
create table if not exists public.objetivos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) > 0),
  plazo text not null check (plazo in ('corto', 'medio', 'largo')),
  cumplido boolean not null default false,
  cumplido_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_objetivos_user_plazo
  on public.objetivos (user_id, plazo, cumplido);

drop trigger if exists trg_objetivos_actualizado on public.objetivos;
create trigger trg_objetivos_actualizado
  before update on public.objetivos
  for each row execute function public.actualizar_fecha();

alter table public.objetivos enable row level security;

revoke all on public.objetivos from anon;
grant select, insert, update, delete on public.objetivos to authenticated;

drop policy if exists "objetivos_select_propio" on public.objetivos;
create policy "objetivos_select_propio" on public.objetivos
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "objetivos_insert_propio" on public.objetivos;
create policy "objetivos_insert_propio" on public.objetivos
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "objetivos_update_propio" on public.objetivos;
create policy "objetivos_update_propio" on public.objetivos
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "objetivos_delete_propio" on public.objetivos;
create policy "objetivos_delete_propio" on public.objetivos
  for delete to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 3. TAREAS (tareas diarias e historial de completadas)
-- -----------------------------------------------------------------------------
create table if not exists public.tareas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) > 0),
  fecha date not null default current_date,
  completada boolean not null default false,
  completada_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_tareas_user_fecha
  on public.tareas (user_id, fecha desc, completada);

drop trigger if exists trg_tareas_actualizado on public.tareas;
create trigger trg_tareas_actualizado
  before update on public.tareas
  for each row execute function public.actualizar_fecha();

alter table public.tareas enable row level security;

revoke all on public.tareas from anon;
grant select, insert, update, delete on public.tareas to authenticated;

drop policy if exists "tareas_select_propio" on public.tareas;
create policy "tareas_select_propio" on public.tareas
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "tareas_insert_propio" on public.tareas;
create policy "tareas_insert_propio" on public.tareas
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "tareas_update_propio" on public.tareas;
create policy "tareas_update_propio" on public.tareas
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "tareas_delete_propio" on public.tareas;
create policy "tareas_delete_propio" on public.tareas
  for delete to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 4. CATEGORIAS (opcionales, creadas por cada usuario para ingresos y egresos)
-- -----------------------------------------------------------------------------
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('ingreso', 'egreso')),
  nombre text not null check (char_length(btrim(nombre)) > 0 and char_length(nombre) <= 60),
  creado_en timestamptz not null default now()
);

create unique index if not exists idx_categorias_unico_usuario_tipo_nombre
  on public.categorias (user_id, tipo, lower(btrim(nombre)));

alter table public.categorias enable row level security;

revoke all on public.categorias from anon;
grant select, insert, update, delete on public.categorias to authenticated;

drop policy if exists "categorias_select_propio" on public.categorias;
create policy "categorias_select_propio" on public.categorias
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "categorias_insert_propio" on public.categorias;
create policy "categorias_insert_propio" on public.categorias
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "categorias_update_propio" on public.categorias;
create policy "categorias_update_propio" on public.categorias
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "categorias_delete_propio" on public.categorias;
create policy "categorias_delete_propio" on public.categorias
  for delete to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 5. MOVIMIENTOS (ingresos y egresos en pesos argentinos)
-- -----------------------------------------------------------------------------
create table if not exists public.movimientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('ingreso', 'egreso')),
  monto numeric(14, 2) not null check (monto > 0),
  fecha date not null default current_date,
  categoria_id uuid references public.categorias (id) on delete set null,
  nota text check (nota is null or char_length(nota) <= 300),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_movimientos_user_fecha
  on public.movimientos (user_id, fecha desc);

drop trigger if exists trg_movimientos_actualizado on public.movimientos;
create trigger trg_movimientos_actualizado
  before update on public.movimientos
  for each row execute function public.actualizar_fecha();

alter table public.movimientos enable row level security;

revoke all on public.movimientos from anon;
grant select, insert, update, delete on public.movimientos to authenticated;

drop policy if exists "movimientos_select_propio" on public.movimientos;
create policy "movimientos_select_propio" on public.movimientos
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "movimientos_insert_propio" on public.movimientos;
create policy "movimientos_insert_propio" on public.movimientos
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and (
      categoria_id is null
      or exists (
        select 1
        from public.categorias c
        where c.id = categoria_id
          and c.user_id = auth.uid()
      )
    )
  );

drop policy if exists "movimientos_update_propio" on public.movimientos;
create policy "movimientos_update_propio" on public.movimientos
  for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      categoria_id is null
      or exists (
        select 1
        from public.categorias c
        where c.id = categoria_id
          and c.user_id = auth.uid()
      )
    )
  );

drop policy if exists "movimientos_delete_propio" on public.movimientos;
create policy "movimientos_delete_propio" on public.movimientos
  for delete to authenticated
  using (auth.uid() = user_id);
