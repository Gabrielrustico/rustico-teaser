-- Corregir un registro de producción, merma o conteo ya cargado (por ejemplo, anotado en gramos en vez de kg).
-- Solo el administrador. Guarda en "revertir" los ajustes que ya se hicieron en Fudo; la acción los deshace
-- y vuelve a aplicar el registro con la cantidad corregida.
alter table public.movimientos_stock add column if not exists revertir jsonb;

create or replace function public.corregir_movimiento(mid bigint, nueva numeric, nuevos jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo el administrador puede corregir'; end if;
  if nueva is null or nueva < 0 or nueva >= 100000 then raise exception 'Cantidad inválida'; end if;
  update movimientos_stock set
    revertir = case when estado in ('aplicado', 'error') and detalle is not null and jsonb_typeof(detalle) = 'array'
                    then coalesce(revertir, '[]'::jsonb) || detalle else revertir end,
    cantidad = nueva,
    insumos = coalesce(nuevos, insumos),
    estado = 'pendiente', detalle = null, error = null, aplicado = null, valor = null, diferencia = null
  where id = mid and estado <> 'anulado';
  if not found then raise exception 'No existe o está anulado'; end if;
end $$;
revoke all on function public.corregir_movimiento(bigint, numeric, jsonb) from anon;
grant execute on function public.corregir_movimiento(bigint, numeric, jsonb) to authenticated;
