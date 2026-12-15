-- Movimientos de cocina y barra (rusti-co.cl/equipo → pestaña Cocina y barra).
-- Pegar en Supabase → SQL Editor → Run. Se puede volver a correr sin romper nada.
--
-- stock_items: insumos y productos de Fudo (con su receta), para que el formulario los liste.
--   La escribe la acción "Movimientos de stock a Fudo" de GitHub. El administrador marca los críticos.
-- movimientos_stock: lo que registra el equipo:
--   produccion  se preparó una tanda: Fudo suma el elaborado y descuenta sus ingredientes.
--   merma       se botó algo (insumo, elaborado o un plato/trago): Fudo lo descuenta.
--   conteo      conteo rápido de un insumo crítico: NO cambia Fudo, solo guarda la diferencia.
-- La acción aplica los pendientes en Fudo y guarda el valor ($ al costo de Fudo).

create table if not exists public.stock_items (
  clave text primary key,                   -- 'i123' ingrediente, 'p45' producto (id de Fudo)
  tipo text not null check (tipo in ('insumo', 'producto')),
  fudo_id integer not null,
  nombre text not null,
  unidad text not null,                     -- kg, L o unid
  categoria text,
  receta jsonb not null default '[]',       -- [{id, nombre, cantidad, unidad}] por 1 unidad
  critico boolean not null default false,   -- aparece en el conteo semanal
  activo boolean not null default true,
  actualizado timestamptz not null default now()
);

create table if not exists public.movimientos_stock (
  id bigserial primary key,
  tipo text not null check (tipo in ('produccion', 'merma', 'conteo')),
  item text not null references public.stock_items(clave),
  cantidad numeric not null check (cantidad >= 0 and cantidad < 100000),
  motivo text,
  nota text,
  trabajador_id uuid references public.trabajadores(id),
  creada_por uuid default auth.uid(),
  momento timestamptz not null default now(),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aplicado', 'error', 'anulado')),
  aplicado timestamptz,
  valor numeric,          -- $ al costo de Fudo (merma: lo perdido; conteo: la diferencia)
  diferencia numeric,     -- conteo: contado − stock de Fudo
  detalle jsonb,
  error text
);
create index if not exists movstock_estado on public.movimientos_stock (estado, id);
create index if not exists movstock_momento on public.movimientos_stock (momento desc);

-- La hora, quién registró y el estado inicial los fija el servidor.
create or replace function public.movstock_al_insertar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.momento := now();
  new.creada_por := auth.uid();
  new.estado := 'pendiente';
  new.aplicado := null; new.valor := null; new.diferencia := null; new.detalle := null; new.error := null;
  if not es_admin() then new.trabajador_id := mi_trabajador(); end if;
  return new;
end $$;
drop trigger if exists movstock_insertar on public.movimientos_stock;
create trigger movstock_insertar before insert on public.movimientos_stock
  for each row execute function public.movstock_al_insertar();

alter table public.stock_items enable row level security;
alter table public.movimientos_stock enable row level security;

drop policy if exists items_leer on public.stock_items;
create policy items_leer on public.stock_items for select to authenticated using (true);
drop policy if exists items_admin on public.stock_items;
create policy items_admin on public.stock_items for update to authenticated
  using (es_admin()) with check (es_admin());

drop policy if exists mov_leer on public.movimientos_stock;
create policy mov_leer on public.movimientos_stock for select to authenticated
  using (es_admin() or trabajador_id = mi_trabajador());
drop policy if exists mov_registrar on public.movimientos_stock;
create policy mov_registrar on public.movimientos_stock for insert to authenticated
  with check (es_admin() or mi_trabajador() is not null);
-- Anular: el administrador, o quien lo registró mientras siga pendiente.
drop policy if exists mov_anular on public.movimientos_stock;
create policy mov_anular on public.movimientos_stock for update to authenticated
  using (estado = 'pendiente' and (es_admin() or trabajador_id = mi_trabajador()))
  with check (estado = 'anulado');
