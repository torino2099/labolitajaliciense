-- La Bolita Jalisciense · endurecimiento de seguridad para bases YA en operación
-- Ejecuta TODO este archivo una sola vez en: Supabase → SQL Editor → New query → Run
-- Es seguro repetirlo (idempotente). No borra datos ni cambia reservas existentes.

-- =====================================================================
-- ENDURECIMIENTO DE SEGURIDAD (agregado 2026-12-25)
-- Para bases YA en operación: ejecuta supabase/seguridad-extra.sql.
-- Las instalaciones nuevas lo obtienen al final de este archivo.
-- =====================================================================

-- 1) Anti-abuso: un mismo celular no puede acumular reservas sin pagar.
--    Máximo 10 reservas en pendiente/revisión y 3,000 boletos apartados sin validar.
create or replace function public.reservas_antiabuso()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_n int; v_q int;
begin
  if public.es_admin() then return new; end if;  -- restaurar/respaldo del admin no se bloquea
  perform public.liberar_vencidas();
  select count(*), coalesce(sum(cantidad),0) into v_n, v_q
    from public.reservas
   where celular = new.celular and estado in ('pendiente','revision');
  if v_n >= 10 or v_q + new.cantidad > 3000 then
    raise exception 'limite_reservas';
  end if;
  return new;
end $$;
revoke all on function public.reservas_antiabuso() from public, anon, authenticated;
drop trigger if exists trg_reservas_antiabuso on public.reservas;
create trigger trg_reservas_antiabuso before insert on public.reservas
  for each row execute function public.reservas_antiabuso();

-- 2) Comprobante: la ruta debe ser exactamente <codigo>/<archivo>.<ext permitida>
create or replace function public.registrar_comprobante(p_cel text, p_codigo text, p_path text)
returns void language plpgsql security definer set search_path = public as $$
declare v_cel text := regexp_replace(coalesce(p_cel, ''), '\D', '', 'g');
begin
  perform public.liberar_vencidas();
  if p_path is null or p_path !~ ('^' || p_codigo || '/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp|pdf)$') then
    raise exception 'reserva_no_acepta_comprobante';
  end if;
  update public.reservas
     set estado = 'revision', comprobante_path = p_path, comprobante_subido = now()
   where codigo = p_codigo and celular = v_cel and estado = 'pendiente';
  if not found then raise exception 'reserva_no_acepta_comprobante'; end if;
end $$;
revoke all on function public.registrar_comprobante(text, text, text) from public;
grant execute on function public.registrar_comprobante(text, text, text) to anon, authenticated;

-- 3) Enlaces de pago publicados: solo https (evita enlaces javascript:/data:)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'pagos_clip_link_https') then
    alter table public.pagos_config add constraint pagos_clip_link_https
      check (clip_link = '' or clip_link ~ '^https://[^[:space:]]+$');
  end if;
end $$;

-- 4) liberar_vencidas ya no la puede llamar el público anónimo directamente
--    (las funciones públicas la ejecutan por dentro; el panel la usa con sesión).
revoke execute on function public.liberar_vencidas() from anon;
