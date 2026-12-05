import "server-only";
import { partesColombia } from "@/lib/agenda/fechas";
import { diasDesde, fechaVence } from "@/lib/cartera/opciones";
import { crearClienteServidor } from "@/lib/supabase/server";

type ClienteCartera = {
  id: string;
  name: string;
  trade_name: string | null;
  city: string | null;
  phone: string | null;
  payment_term_days: number;
  contactos: { first_name: string; last_name: string; phone: string | null; receives_sales: boolean }[];
};

export type PedidoPorCobrar = {
  id: string;
  number: number;
  total: number;
  user_id: string;
  vendedor: string;
  /** Día de la entrega (en Colombia) */
  entregado: string;
  /** Día en que vence según el plazo del cliente */
  vence: string;
  /** Días de vencido (0 o menos = al día) */
  diasVencido: number;
};

export type CarteraCliente = {
  cliente: ClienteCartera;
  pedidos: PedidoPorCobrar[];
  total: number;
  vencido: number;
};

export type PagoReciente = {
  id: string;
  number: number;
  total: number;
  user_id: string;
  paid_at: string;
  payment_note: string | null;
  cliente: string;
};

const CAMPOS =
  "id, number, total, user_id, delivered_at, updated_at, " +
  "cliente:clients(id, name, trade_name, city, phone, payment_term_days, contactos:client_contacts(first_name, last_name, phone, receives_sales)), " +
  "vendedor:profiles!orders_user_id_fkey(name, email)";

// Pedidos entregados sin pagar, agrupados por cliente (primero el que más tiene vencido) y los últimos pagos
export async function listarCartera(hoy: string) {
  const supabase = await crearClienteServidor();
  const [porCobrar, pagados] = await Promise.all([
    supabase.from("orders").select(CAMPOS).eq("status", "completado").is("paid_at", null).limit(2000),
    supabase
      .from("orders")
      .select("id, number, total, user_id, paid_at, payment_note, cliente:clients(name, trade_name)")
      .eq("status", "completado")
      .not("paid_at", "is", null)
      .order("paid_at", { ascending: false })
      .limit(20),
  ]);

  type Crudo = {
    id: string;
    number: number;
    total: number | string;
    user_id: string;
    delivered_at: string | null;
    updated_at: string;
    cliente: ClienteCartera | null;
    vendedor: { name: string; email: string } | null;
  };

  const porCliente = new Map<string, CarteraCliente>();
  for (const p of (porCobrar.data ?? []) as unknown as Crudo[]) {
    if (!p.cliente) continue;
    // Los pedidos completados antes de existir los despachos no tienen fecha de entrega: se usa la última modificación
    const entregado = partesColombia(p.delivered_at ?? p.updated_at).fecha;
    const vence = fechaVence(entregado, p.cliente.payment_term_days);
    const pedido: PedidoPorCobrar = {
      id: p.id,
      number: p.number,
      total: Number(p.total),
      user_id: p.user_id,
      vendedor: p.vendedor?.name || p.vendedor?.email || "—",
      entregado,
      vence,
      diasVencido: diasDesde(vence, hoy),
    };
    const grupo = porCliente.get(p.cliente.id) ?? { cliente: p.cliente, pedidos: [], total: 0, vencido: 0 };
    grupo.pedidos.push(pedido);
    grupo.total += pedido.total;
    if (pedido.diasVencido > 0) grupo.vencido += pedido.total;
    porCliente.set(p.cliente.id, grupo);
  }

  const clientes = [...porCliente.values()]
    .map((g) => ({ ...g, pedidos: g.pedidos.sort((a, b) => a.vence.localeCompare(b.vence) || a.number - b.number) }))
    .sort((a, b) => b.vencido - a.vencido || b.total - a.total);

  type CrudoPago = Omit<PagoReciente, "total" | "cliente"> & {
    total: number | string;
    cliente: { name: string; trade_name: string | null } | null;
  };
  const recientes: PagoReciente[] = ((pagados.data ?? []) as unknown as CrudoPago[]).map((p) => ({
    ...p,
    total: Number(p.total),
    cliente: p.cliente ? p.cliente.trade_name || p.cliente.name : "—",
  }));

  return {
    clientes,
    recientes,
    total: clientes.reduce((suma, c) => suma + c.total, 0),
    vencido: clientes.reduce((suma, c) => suma + c.vencido, 0),
    pedidos: clientes.reduce((suma, c) => suma + c.pedidos.length, 0),
    error: porCobrar.error || pagados.error ? "No se pudo cargar la cartera." : null,
  };
}
