-- Inventario de cocina y de barra. El equipo cuenta; el administrador revisa las diferencias con Fudo y da el
-- visto bueno; recién ahí la acción "Movimientos de stock a Fudo" ajusta el stock en Fudo.
create table if not exists public.inventarios (
  id bigserial primary key,
  area text not null check (area in ('cocina', 'barra')),
  estado text not null default 'borrador' check (estado in ('borrador', 'enviado', 'aprobado', 'aplicado', 'anulado')),
  creado timestamptz not null default now(),
  creado_por uuid default auth.uid(),
  enviado timestamptz,
  foto timestamptz,         -- cuándo la acción tomó el stock de Fudo para comparar
  aprobado timestamptz,
  aprobado_por uuid,
  aplicado timestamptz,
  nota text,
  error text
);
create table if not exists public.inventario_lineas (
  inventario_id bigint not null references public.inventarios(id) on delete cascade,
  item text not null references public.stock_items(clave),
  cantidad numeric not null check (cantidad >= 0 and cantidad < 100000),
  contado_por uuid references public.trabajadores(id),
  contado timestamptz not null default now(),
  stock_fudo numeric,       -- stock de Fudo al enviar (lo llena la acción)
  aplicado_delta numeric,   -- ajuste hecho en Fudo
  error text,
  primary key (inventario_id, item)
);
-- Solo un inventario abierto por área.
create unique index if not exists inventario_abierto on public.inventarios (area) where estado in ('borrador', 'enviado', 'aprobado');

alter table public.inventarios enable row level security;
alter table public.inventario_lineas enable row level security;
grant select, insert, update on public.inventarios to authenticated;
grant select, insert, update, delete on public.inventario_lineas to authenticated;
grant usage on sequence public.inventarios_id_seq to authenticated;

drop policy if exists inv_leer on public.inventarios;
create policy inv_leer on public.inventarios for select to authenticated using (es_admin() or mi_trabajador() is not null);
drop policy if exists inv_crear on public.inventarios;
create policy inv_crear on public.inventarios for insert to authenticated
  with check ((es_admin() or mi_trabajador() is not null) and estado = 'borrador');
-- El equipo puede enviarlo a revisión; aprobar, devolver o anular solo el administrador.
drop policy if exists inv_enviar on public.inventarios;
create policy inv_enviar on public.inventarios for update to authenticated
  using (estado = 'borrador' and (es_admin() or mi_trabajador() is not null))
  with check (estado in ('borrador', 'enviado') or es_admin());
drop policy if exists inv_admin on public.inventarios;
create policy inv_admin on public.inventarios for update to authenticated
  using (es_admin() and estado in ('borrador', 'enviado', 'aprobado')) with check (es_admin());

drop policy if exists invl_leer on public.inventario_lineas;
create policy invl_leer on public.inventario_lineas for select to authenticated using (es_admin() or mi_trabajador() is not null);
drop policy if exists invl_escribir on public.inventario_lineas;
create policy invl_escribir on public.inventario_lineas for all to authenticated
  using (exists (select 1 from public.inventarios i where i.id = inventario_id
                 and (i.estado = 'borrador' or (i.estado = 'enviado' and es_admin()))))
  with check (exists (select 1 from public.inventarios i where i.id = inventario_id
                 and (i.estado = 'borrador' or (i.estado = 'enviado' and es_admin())))
              and (es_admin() or mi_trabajador() is not null));

-- Quién contó y cuándo lo fija el servidor.
create or replace function public.invlinea_al_guardar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') = 'service_role' then return new; end if;  -- la acción guarda stock y ajustes
  new.contado := now();
  if not es_admin() then new.contado_por := mi_trabajador(); end if;
  new.stock_fudo := case when tg_op = 'UPDATE' then old.stock_fudo else null end;
  new.aplicado_delta := null; new.error := null;
  return new;
end $$;
drop trigger if exists invlinea_guardar on public.inventario_lineas;
create trigger invlinea_guardar before insert or update on public.inventario_lineas
  for each row execute function public.invlinea_al_guardar();
