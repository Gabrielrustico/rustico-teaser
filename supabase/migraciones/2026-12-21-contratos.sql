-- Contratos de trabajo: plantillas por cargo, envío a firma y firma electrónica simple del trabajador.
-- Pegar completo en Supabase → SQL Editor → Run. Se puede volver a correr sin romper nada.
--
-- Cómo queda protegido:
--   * Solo administradores crean plantillas y contratos.
--   * Al enviar un contrato a firma se congela su texto y se guarda su huella (SHA-256).
--     Desde ahí nadie puede cambiar el texto, ni siquiera un administrador.
--   * El trabajador firma con la función firmar_contrato: tiene que estar dentro de su cuenta
--     (enlace a su correo), el contrato tiene que ser suyo y la huella del texto que leyó tiene que
--     coincidir con la guardada. Se registran fecha y hora del servidor, correo, IP y navegador.
--   * Un contrato firmado no se puede borrar ni editar: solo anular, y queda el registro.

create extension if not exists pgcrypto;

-- Plantillas por cargo. El texto usa campos como {{nombre}} o {{sueldo}} que se llenan desde la ficha.
create table if not exists public.plantillas_contrato (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  cargo text,
  funciones text,
  cuerpo text not null,
  activa boolean not null default true,
  actualizada timestamptz not null default now()
);

-- Empleadores (una o más sociedades) que pueden contratar. Solo administradores.
create table if not exists public.empleadores (
  id uuid primary key default gen_random_uuid(),
  razon text not null,
  rut text,
  representante text,
  rut_representante text,
  domicilio text,
  ciudad text default 'Concepción',
  firma text,              -- imagen PNG (data URL) de la firma del representante
  activo boolean not null default true,
  actualizado timestamptz not null default now()
);

create table if not exists public.contratos (
  id uuid primary key default gen_random_uuid(),
  trabajador_id uuid not null references public.trabajadores(id) on delete restrict,
  plantilla_id uuid references public.plantillas_contrato(id) on delete set null,
  empleador_id uuid references public.empleadores(id) on delete restrict,
  tipo text not null default 'contrato' check (tipo in ('contrato','anexo')),
  modalidad text check (modalidad in ('indefinido','plazo_fijo','obra')),
  termino date,
  titulo text not null,
  contenido text not null,
  huella text,             -- SHA-256 del contenido, se fija al enviar
  estado text not null default 'borrador' check (estado in ('borrador','enviado','firmado','anulado')),
  creado timestamptz not null default now(),
  creado_por text default lower(auth.jwt() ->> 'email'),
  -- Empleador y firma de su representante (se copian al enviar)
  empleador_razon text,
  empleador_nombre text,
  empleador_rut text,
  empleador_firma text,
  enviado timestamptz,
  -- Firma del trabajador
  firmado timestamptz,
  firma_nombre text,
  firma_rut text,
  firma_imagen text,
  firma_email text,
  firma_user uuid,
  firma_ip text,
  firma_navegador text,
  anulado timestamptz,
  motivo_anulacion text
);
create index if not exists contratos_trab on public.contratos (trabajador_id, creado desc);

-- ---------- Reglas que no dependen de la pantalla ----------
create or replace function public.contratos_proteger() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  if tg_op = 'DELETE' then
    if old.estado = 'firmado' or (old.estado = 'anulado' and old.firmado is not null) then
      raise exception 'Un contrato firmado no se puede borrar. Anúlalo.';
    end if;
    return old;
  end if;

  -- Al pasar a "enviado" se congela el texto y se copia la firma del empleador.
  if new.estado = 'enviado' and (tg_op = 'INSERT' or old.estado = 'borrador') then
    if new.empleador_id is null then raise exception 'Elige el empleador antes de enviar.'; end if;
    new.huella := encode(digest(convert_to(new.contenido, 'UTF8'), 'sha256'), 'hex');
    new.enviado := now();
    select e.razon, e.representante, e.rut_representante, e.firma
      into new.empleador_razon, new.empleador_nombre, new.empleador_rut, new.empleador_firma
      from empleadores e where e.id = new.empleador_id;
  end if;

  if tg_op = 'UPDATE' and old.estado <> 'borrador' then
    if new.contenido is distinct from old.contenido or new.huella is distinct from old.huella
       or new.trabajador_id is distinct from old.trabajador_id or new.titulo is distinct from old.titulo
       or new.modalidad is distinct from old.modalidad or new.termino is distinct from old.termino
       or new.empleador_firma is distinct from old.empleador_firma or new.empleador_id is distinct from old.empleador_id
       or new.enviado is distinct from old.enviado then
      raise exception 'El contrato ya fue enviado a firma: su texto no se puede cambiar. Anúlalo y crea otro.';
    end if;
    if old.estado = 'firmado' and new.estado not in ('firmado','anulado') then
      raise exception 'Un contrato firmado solo se puede anular.';
    end if;
    if old.estado = 'anulado' and new.estado <> 'anulado' then
      raise exception 'Un contrato anulado no se puede reactivar.';
    end if;
    -- La firma del trabajador solo la escribe firmar_contrato.
    if current_setting('rusti.firmando', true) is distinct from 'si' and (
         new.firmado is distinct from old.firmado or new.firma_imagen is distinct from old.firma_imagen
         or new.firma_nombre is distinct from old.firma_nombre or new.firma_rut is distinct from old.firma_rut
         or new.firma_email is distinct from old.firma_email or new.firma_ip is distinct from old.firma_ip
         or (new.estado = 'firmado' and old.estado <> 'firmado')) then
      raise exception 'Solo el trabajador puede firmar su contrato.';
    end if;
    if new.estado = 'anulado' and old.estado <> 'anulado' then new.anulado := now(); end if;
  end if;

  if tg_op = 'INSERT' and new.estado in ('firmado','anulado') then
    raise exception 'Un contrato nuevo parte como borrador o enviado.';
  end if;
  return new;
end $$;
drop trigger if exists contratos_proteger on public.contratos;
create trigger contratos_proteger before insert or update or delete on public.contratos
  for each row execute function public.contratos_proteger();

-- Firma del trabajador. p_huella es la huella del texto que el trabajador tuvo en pantalla.
create or replace function public.firmar_contrato(p_id uuid, p_nombre text, p_rut text, p_imagen text, p_huella text, p_navegador text)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare c contratos; hdr json; ip text; rut_ficha text;
  norm constant text := '[^0-9K]';
begin
  select * into c from contratos where id = p_id for update;
  if not found or c.trabajador_id is distinct from mi_trabajador() then
    raise exception 'Este contrato no es tuyo.';
  end if;
  if c.estado <> 'enviado' then raise exception 'Este contrato no está pendiente de firma.'; end if;
  if c.huella is distinct from lower(p_huella) then
    raise exception 'El texto del contrato cambió. Vuelve a abrirlo antes de firmar.';
  end if;
  if coalesce(trim(p_nombre), '') = '' or coalesce(trim(p_rut), '') = '' then
    raise exception 'Escribe tu nombre completo y tu RUT.';
  end if;
  select rut into rut_ficha from trabajadores where id = c.trabajador_id;
  if coalesce(rut_ficha, '') <> '' and regexp_replace(upper(rut_ficha), norm, '', 'g') <> regexp_replace(upper(p_rut), norm, '', 'g') then
    raise exception 'El RUT no coincide con el de tu ficha.';
  end if;
  if p_imagen is null or p_imagen not like 'data:image/png;base64,%' or length(p_imagen) > 400000 then
    raise exception 'Falta la firma dibujada.';
  end if;
  begin hdr := current_setting('request.headers', true)::json; exception when others then hdr := null; end;
  ip := coalesce(split_part(hdr ->> 'x-forwarded-for', ',', 1), hdr ->> 'x-real-ip');
  perform set_config('rusti.firmando', 'si', true);
  update contratos set estado = 'firmado', firmado = now(), firma_nombre = trim(p_nombre), firma_rut = trim(p_rut),
    firma_imagen = p_imagen, firma_email = lower(auth.jwt() ->> 'email'), firma_user = auth.uid(),
    firma_ip = nullif(trim(ip), ''), firma_navegador = left(p_navegador, 300)
   where id = p_id;
  perform set_config('rusti.firmando', '', true);
  -- Si la ficha decía "sin contrato", pasa a la modalidad recién firmada.
  if c.tipo = 'contrato' and c.modalidad is not null then
    update trabajadores set contrato = c.modalidad where id = c.trabajador_id and contrato = 'sin_contrato';
  end if;
  return (select firmado from contratos where id = p_id);
end $$;
revoke all on function public.firmar_contrato(uuid, text, text, text, text, text) from anon, public;
grant execute on function public.firmar_contrato(uuid, text, text, text, text, text) to authenticated;

-- ---------- Seguridad por filas ----------
alter table public.plantillas_contrato enable row level security;
alter table public.empleadores enable row level security;
alter table public.contratos enable row level security;

drop policy if exists pla_admin on public.plantillas_contrato;
create policy pla_admin on public.plantillas_contrato for all to authenticated
  using (es_admin()) with check (es_admin());

drop policy if exists emp_admin on public.empleadores;
create policy emp_admin on public.empleadores for all to authenticated
  using (es_admin()) with check (es_admin());

-- El trabajador ve sus contratos ya enviados (no los borradores). Firma solo con firmar_contrato.
drop policy if exists con_leer on public.contratos;
create policy con_leer on public.contratos for select to authenticated
  using (es_admin() or (trabajador_id = mi_trabajador() and estado <> 'borrador'));
drop policy if exists con_admin on public.contratos;
create policy con_admin on public.contratos for all to authenticated
  using (es_admin()) with check (es_admin());
