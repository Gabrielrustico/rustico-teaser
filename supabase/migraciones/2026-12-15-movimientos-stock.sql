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
  critico boolean not null default false,   -- aparece primero en el conteo semanal
  vida_dias integer check (vida_dias between 0 and 365),  -- días que dura un elaborado; sugiere el vencimiento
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
  error text,
  vence date,             -- produccion: fecha de vencimiento de la tanda
  lote_estado text check (lote_estado in ('activo', 'terminado', 'botado')),  -- produccion: si queda algo de la tanda
  lote_cerrado timestamptz
);
create index if not exists movstock_estado on public.movimientos_stock (estado, id);
create index if not exists movstock_momento on public.movimientos_stock (momento desc);
create index if not exists movstock_lotes on public.movimientos_stock (vence) where lote_estado = 'activo';
-- Por si la tabla ya existía sin estas columnas.
alter table public.stock_items add column if not exists vida_dias integer;
alter table public.movimientos_stock add column if not exists vence date;
alter table public.movimientos_stock add column if not exists lote_estado text;
alter table public.movimientos_stock add column if not exists lote_cerrado timestamptz;

-- La hora, quién registró y el estado inicial los fija el servidor.
create or replace function public.movstock_al_insertar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.momento := now();
  new.creada_por := auth.uid();
  new.estado := 'pendiente';
  new.aplicado := null; new.valor := null; new.diferencia := null; new.detalle := null; new.error := null;
  if not es_admin() then new.trabajador_id := mi_trabajador(); end if;
  if new.tipo = 'produccion' then
    if new.vence is null then raise exception 'Falta la fecha de vencimiento'; end if;
    new.lote_estado := 'activo';
  else
    new.vence := null; new.lote_estado := null;
  end if;
  new.lote_cerrado := null;
  return new;
end $$;

-- Cerrar una tanda (se terminó o se botó). Cualquiera del equipo puede hacerlo.
create or replace function public.cerrar_lote(lote bigint, como text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (es_admin() or mi_trabajador() is not null) then raise exception 'Sin permiso'; end if;
  if como not in ('terminado', 'botado') then raise exception 'Estado no válido'; end if;
  update movimientos_stock set lote_estado = como, lote_cerrado = now()
   where id = lote and tipo = 'produccion' and lote_estado = 'activo';
end $$;
grant execute on function public.cerrar_lote(bigint, text) to authenticated;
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
-- Las tandas producidas (y sus vencimientos) las ve todo el equipo.
drop policy if exists mov_leer_lotes on public.movimientos_stock;
create policy mov_leer_lotes on public.movimientos_stock for select to authenticated
  using (tipo = 'produccion' and (es_admin() or mi_trabajador() is not null));
drop policy if exists mov_registrar on public.movimientos_stock;
create policy mov_registrar on public.movimientos_stock for insert to authenticated
  with check (es_admin() or mi_trabajador() is not null);
-- Anular: el administrador, o quien lo registró mientras siga pendiente.
drop policy if exists mov_anular on public.movimientos_stock;
create policy mov_anular on public.movimientos_stock for update to authenticated
  using (estado = 'pendiente' and (es_admin() or trabajador_id = mi_trabajador()))
  with check (estado = 'anulado');
