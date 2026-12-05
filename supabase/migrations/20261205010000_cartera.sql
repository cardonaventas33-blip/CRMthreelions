-- Cartera (pedido del dueño, 4-dic-2026): lo que deben los clientes por pedidos entregados.
-- Un pedido entregado (completado) queda "por cobrar" hasta que alguien registra su pago.
-- Vence según el plazo del cliente (contado, 8, 15, 30… días) contado desde la entrega.

alter table public.orders
  add column paid_at timestamptz,
  add column payment_note text check (char_length(payment_note) <= 300);
comment on column public.orders.paid_at is 'Cuándo se registró el pago. Vacío en un pedido entregado = por cobrar.';
comment on column public.orders.payment_note is 'Cómo pagó (opcional): transferencia, efectivo…';
grant update (paid_at, payment_note) on public.orders to authenticated;
create index orders_por_cobrar_idx on public.orders (client_id) where status = 'completado' and paid_at is null;

-- Un pedido completado no se puede cambiar… excepto para registrar o quitar su pago.
-- Y el pago solo se registra en pedidos ya entregados.
create or replace function private.validar_pedido() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  if old.status = 'completado' then
    if new.status = old.status
       and new.client_id is not distinct from old.client_id
       and new.user_id is not distinct from old.user_id
       and new.total is not distinct from old.total
       and new.notes is not distinct from old.notes
       and new.dispatched_at is not distinct from old.dispatched_at
       and new.carrier is not distinct from old.carrier
       and new.tracking_number is not distinct from old.tracking_number
       and new.dispatch_notes is not distinct from old.dispatch_notes
       and new.delivered_at is not distinct from old.delivered_at
       and new.received_by is not distinct from old.received_by then
      return new; -- solo cambió el pago
    end if;
    raise exception 'Un pedido completado ya no se puede cambiar' using errcode = 'P0001';
  end if;

  if new.paid_at is not null then
    raise exception 'El pago se registra cuando el pedido ya está entregado' using errcode = 'P0001';
  end if;

  if new.status is distinct from old.status then
    if not (
      (old.status = 'borrador' and new.status = 'enviado')
      or (old.status = 'enviado' and new.status in ('borrador', 'completado'))
    ) then
      raise exception 'Cambio de estado no permitido: de % a %', old.status, new.status using errcode = 'P0001';
    end if;
    if new.status = 'enviado' and not exists (select 1 from public.order_items i where i.order_id = new.id) then
      raise exception 'El pedido no tiene productos' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
