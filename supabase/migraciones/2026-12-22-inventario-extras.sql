-- Inventario: cosas contadas que no existen en Fudo (el administrador decide si crearlas).
create table if not exists public.inventario_extras (
  id bigserial primary key,
  inventario_id bigint not null references public.inventarios(id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 120),
  unidad text not null default 'unid' check (unidad in ('kg', 'L', 'unid')),
  cantidad numeric not null check (cantidad >= 0 and cantidad < 100000),
  nota text,
  contado_por uuid default mi_trabajador(),
  contado timestamptz not null default now()
);
alter table public.inventario_extras enable row level security;
grant select, insert, update, delete on public.inventario_extras to authenticated;
grant usage on sequence public.inventario_extras_id_seq to authenticated;

drop policy if exists inve_leer on public.inventario_extras;
create policy inve_leer on public.inventario_extras for select to authenticated using (es_admin() or mi_trabajador() is not null);
drop policy if exists inve_escribir on public.inventario_extras;
create policy inve_escribir on public.inventario_extras for all to authenticated
  using (exists (select 1 from public.inventarios i where i.id = inventario_id
                 and (i.estado = 'borrador' or (i.estado = 'enviado' and es_admin()))))
  with check (exists (select 1 from public.inventarios i where i.id = inventario_id
                 and (i.estado = 'borrador' or (i.estado = 'enviado' and es_admin())))
              and (es_admin() or mi_trabajador() is not null));
