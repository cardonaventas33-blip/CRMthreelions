-- Prospectos (pedido del dueño, 28-nov-2026): clientes nuevos que todavía no compran.
-- Se crean desde la agenda (o la página Prospectos) con solo el nombre y viven en la misma tabla de clientes,
-- así sus citas, visitas y notas no se pierden cuando se vuelven clientes.

-- 1) Nuevo estado del cliente, antes de "pendiente"
alter type public.estado_cliente add value if not exists 'prospecto' before 'pendiente';

-- 2) Cuando se envía (borrador → enviado) el primer pedido de un prospecto, pasa solo a cliente "pendiente"
--    (pendiente = falta validarlo con sus documentos). Los demás estados no se tocan.
create function private.prospecto_a_cliente() returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $$
begin
  if new.status = 'enviado' and old.status = 'borrador' and new.client_id is not null then
    update public.clients
       set status = 'pendiente'
     where id = new.client_id
       and status = 'prospecto';
  end if;
  return new;
end;
$$;

revoke execute on function private.prospecto_a_cliente() from public, anon, authenticated;

create trigger orders_prospecto_a_cliente after update of status on public.orders
  for each row execute function private.prospecto_a_cliente();
