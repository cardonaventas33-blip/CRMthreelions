import "server-only";
import { partesColombia } from "@/lib/agenda/fechas";
import { aplicarAbonos, fechaVence, type Cargo, type CargoConSaldo } from "@/lib/cartera/opciones";
import { enlacesFirmados } from "@/lib/clientes/datos";
import { crearClienteServidor } from "@/lib/supabase/server";

export type Abono = {
  id: string;
  client_id: string;
  amount: number;
  bank: string;
  paid_on: string;
  receipt_path: string | null;
  note: string | null;
  reported_by: string;
  created_at: string;
  quien: string;
  /** Enlace temporal para ver el comprobante */
  comprobante: string | null;
  cliente?: string;
};

type PedidoCrudo = {
  id: string;
  number: number;
  total: number | string;
  user_id: string;
  client_id: string;
  delivered_at: string | null;
  updated_at: string;
  vendedor: { name: string; email: string } | null;
};

type AbonoCrudo = Omit<Abono, "amount" | "quien" | "comprobante" | "cliente"> & {
  amount: number | string;
  quien: { name: string; email: string } | null;
  cliente?: { name: string; trade_name: string | null } | null;
};

const CAMPOS_PEDIDO =
  "id, number, total, user_id, client_id, delivered_at, updated_at, vendedor:profiles!orders_user_id_fkey(name, email)";
const CAMPOS_ABONO =
  "id, client_id, amount, bank, paid_on, receipt_path, note, reported_by, created_at, quien:profiles!client_payments_reported_by_fkey(name, email)";

// Un pedido entregado como "cargo": vence según el plazo del cliente desde la entrega
function aCargo(p: PedidoCrudo, plazo: number): Cargo {
  // Los pedidos completados antes de existir los despachos no tienen fecha de entrega: se usa la última modificación
  const entregado = partesColombia(p.delivered_at ?? p.updated_at).fecha;
  return {
    id: p.id,
    number: p.number,
    total: Number(p.total),
    user_id: p.user_id,
    vendedor: p.vendedor?.name || p.vendedor?.email || "—",
    entregado,
    vence: fechaVence(entregado, plazo),
  };
}

async function conComprobantes(filas: AbonoCrudo[]): Promise<Abono[]> {
  const enlaces = await enlacesFirmados(filas.map((a) => a.receipt_path));
  return filas.map(({ quien, cliente, ...a }) => ({
    ...a,
    amount: Number(a.amount),
    quien: quien?.name || quien?.email || "—",
    comprobante: a.receipt_path ? (enlaces[a.receipt_path] ?? null) : null,
    cliente: cliente ? cliente.trade_name || cliente.name : undefined,
  }));
}

export type EstadoDeCuenta = ReturnType<typeof aplicarAbonos> & { abonos: Abono[]; error: string | null };

// Estado de cuenta de un cliente: pedidos entregados, abonos y saldo
export async function estadoDeCuenta(
  cliente: { id: string; payment_term_days: number },
  hoy: string,
  { comprobantes = true } = {},
): Promise<EstadoDeCuenta> {
  const supabase = await crearClienteServidor();
  const [pedidos, abonos] = await Promise.all([
    supabase.from("orders").select(CAMPOS_PEDIDO).eq("client_id", cliente.id).eq("status", "completado").limit(2000),
    supabase
      .from("client_payments")
      .select(CAMPOS_ABONO)
      .eq("client_id", cliente.id)
      .order("paid_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(500),
  ]);
  const cargos = ((pedidos.data ?? []) as unknown as PedidoCrudo[]).map((p) => aCargo(p, cliente.payment_term_days));
  const filas = (abonos.data ?? []) as unknown as AbonoCrudo[];
  const cuenta = aplicarAbonos(cargos, filas.reduce((suma, a) => suma + Number(a.amount), 0), hoy);
  return {
    ...cuenta,
    abonos: comprobantes ? await conComprobantes(filas) : [],
    error: pedidos.error || abonos.error ? "No se pudo cargar la cartera de este cliente." : null,
  };
}

type ClienteCartera = {
  id: string;
  name: string;
  trade_name: string | null;
  city: string | null;
  phone: string | null;
  payment_term_days: number;
  contactos: { first_name: string; last_name: string; phone: string | null; receives_sales: boolean }[];
};

export type CarteraCliente = ReturnType<typeof aplicarAbonos> & { cliente: ClienteCartera; pendientes: CargoConSaldo[] };

// Cartera de todos los clientes que deben (primero el que más tiene vencido)
export async function listarCartera(hoy: string) {
  const supabase = await crearClienteServidor();
  const [pedidos, abonos] = await Promise.all([
    supabase
      .from("orders")
      .select(
        `${CAMPOS_PEDIDO}, cliente:clients(id, name, trade_name, city, phone, payment_term_days, contactos:client_contacts(first_name, last_name, phone, receives_sales))`,
      )
      .eq("status", "completado")
      .limit(5000),
    supabase.from("client_payments").select("client_id, amount").limit(20000),
  ]);

  const abonadoPor = new Map<string, number>();
  for (const a of (abonos.data ?? []) as { client_id: string; amount: number | string }[]) {
    abonadoPor.set(a.client_id, (abonadoPor.get(a.client_id) ?? 0) + Number(a.amount));
  }

  const porCliente = new Map<string, { cliente: ClienteCartera; cargos: Cargo[] }>();
  for (const p of (pedidos.data ?? []) as unknown as (PedidoCrudo & { cliente: ClienteCartera | null })[]) {
    if (!p.cliente) continue;
    const grupo = porCliente.get(p.cliente.id) ?? { cliente: p.cliente, cargos: [] };
    grupo.cargos.push(aCargo(p, p.cliente.payment_term_days));
    porCliente.set(p.cliente.id, grupo);
  }

  const clientes: CarteraCliente[] = [...porCliente.values()]
    .map(({ cliente, cargos }) => {
      const cuenta = aplicarAbonos(cargos, abonadoPor.get(cliente.id) ?? 0, hoy);
      return { ...cuenta, cliente, pendientes: cuenta.cargos.filter((c) => c.pendiente > 0) };
    })
    .filter((c) => c.saldo > 0)
    .sort((a, b) => b.vencido - a.vencido || b.saldo - a.saldo);

  return {
    clientes,
    total: clientes.reduce((suma, c) => suma + c.saldo, 0),
    vencido: clientes.reduce((suma, c) => suma + c.vencido, 0),
    error: pedidos.error || abonos.error ? "No se pudo cargar la cartera." : null,
  };
}

// Pagos reportados con fecha de pago entre "desde" (incluido) y "hasta" (sin incluir), del más reciente al más antiguo
export async function listarPagos(desde: string, hasta: string) {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("client_payments")
    .select(`${CAMPOS_ABONO}, cliente:clients(name, trade_name)`)
    .gte("paid_on", desde)
    .lt("paid_on", hasta)
    .order("paid_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(2000);
  return {
    pagos: await conComprobantes((data ?? []) as unknown as AbonoCrudo[]),
    error: error ? "No se pudieron cargar los pagos reportados." : null,
  };
}
