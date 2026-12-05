-- Abonos de cartera (pedido del dueño, 4-dic-2026, como "Reportar pago" de Rexion):
-- cada pago del cliente se reporta con banco, monto, fecha, comprobante (foto o PDF) y comentario.
-- Saldo del cliente = pedidos entregados − abonos; los abonos pagan primero los pedidos que vencen antes.
-- Reemplaza el "Registrar pago" pedido por pedido (columnas orders.paid_at y payment_note, que no se alcanzaron a usar;
-- se quitan en otra migración cuando la página publicada ya no las lea).

create table public.client_payments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0 and amount <= 10000000000),
  bank text not null check (char_length(btrim(bank)) between 1 and 60),
  paid_on date not null default ((now() at time zone 'America/Bogota')::date),
  -- El comprobante va en el almacén privado "clientes", en la carpeta del mismo cliente
  receipt_path text check (
    receipt_path is null
    or (receipt_path like client_id::text || '/pagos/%' and position('..' in receipt_path) = 0)
  ),
  note text check (char_length(note) <= 1000),
  reported_by uuid not null default auth.uid() references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now()
);
comment on table public.client_payments is 'Abonos (pagos) que reportan los clientes, con banco, monto y comprobante.';
create index client_payments_client_id_idx on public.client_payments (client_id);
create index client_payments_reported_by_idx on public.client_payments (reported_by);
create index orders_completados_cliente_idx on public.orders (client_id) where status = 'completado';

alter table public.client_payments enable row level security;
grant select, delete on public.client_payments to authenticated;
grant insert (client_id, amount, bank, paid_on, receipt_path, note) on public.client_payments to authenticated;
grant select, insert, update, delete on public.client_payments to service_role;

create policy "abonos: el equipo los ve" on public.client_payments
  for select to authenticated using ((select private.es_equipo()));
create policy "abonos: el equipo los reporta a su nombre" on public.client_payments
  for insert to authenticated
  with check ((select private.es_equipo()) and reported_by = (select auth.uid()));
create policy "abonos: quien lo reportó o el admin lo anula" on public.client_payments
  for delete to authenticated
  using ((select private.es_equipo()) and (reported_by = (select auth.uid()) or (select private.es_admin())));
