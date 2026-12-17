-- Producción con el peso real de cada ingrediente (rusti-co.cl/equipo → Cocina y barra → Producción).
-- Pegar en Supabase → SQL Editor → Run. Se puede volver a correr sin romper nada.
-- insumos: [{id, nombre, unidad, cantidad (lo que entró), receta (lo que pedía la receta), extra}]
alter table public.movimientos_stock add column if not exists insumos jsonb;

-- Cambios de receta: el administrador aprueba o rechaza la receta propuesta con el promedio real de las tandas.
-- Queda el historial. Fudo no permite cambiar recetas por API: una aprobada se carga a mano y se marca "aplicado".
create table if not exists public.cambios_receta (
  id bigserial primary key,
  item text not null references public.stock_items(clave),
  receta_actual jsonb not null default '[]',   -- [{id, nombre, unidad, cantidad}] por 1 unidad, bruto
  receta_nueva jsonb not null default '[]',
  tandas integer not null default 0,           -- tandas con pesos usadas para el promedio
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aprobado', 'rechazado', 'aplicado')),
  creado timestamptz not null default now(),
  creado_por uuid default auth.uid(),
  aplicado timestamptz
);
alter table public.cambios_receta enable row level security;
drop policy if exists recetas_admin on public.cambios_receta;
create policy recetas_admin on public.cambios_receta for all to authenticated using (es_admin()) with check (es_admin());
