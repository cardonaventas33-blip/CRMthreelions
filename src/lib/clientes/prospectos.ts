import "server-only";
import { crearClienteServidor } from "@/lib/supabase/server";

export type Prospecto = {
  id: string;
  name: string;
  trade_name: string | null;
  city: string | null;
  address: string | null;
  phone: string | null;
  created_at: string;
  creador: { name: string; email: string } | null;
  sedes: { zone: string | null; city: string; address: string }[];
  contactos: { first_name: string; last_name: string; phone: string | null; receives_sales: boolean }[];
  /** Próxima cita (sin cancelar ni hacer) */
  proximaVisita: string | null;
  /** Si no hay próxima: la última cita que tuvo (sin cancelar) */
  ultimaCita: string | null;
  /** Última visita registrada ("Iniciar visita") */
  ultimaVisita: string | null;
};

const CAMPOS =
  "id, name, trade_name, city, address, phone, created_at, " +
  "creador:profiles!clients_created_by_fkey(name, email), " +
  "sedes:client_sites(zone, city, address), " +
  "contactos:client_contacts(first_name, last_name, phone, receives_sales)";

// Los prospectos (clientes nuevos que todavía no compran), los más nuevos primero, con su próxima y última visita
export async function listarProspectos() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("clients")
    .select(CAMPOS)
    .eq("status", "prospecto")
    .order("created_at", { ascending: false })
    .limit(300);

  const filas = (data ?? []) as unknown as Omit<Prospecto, "proximaVisita" | "ultimaCita" | "ultimaVisita">[];
  const aviso = error ? "No se pudieron cargar los prospectos." : null;
  if (filas.length === 0) return { prospectos: [] as Prospecto[], error: aviso };

  const ids = filas.map((p) => p.id);
  const [citas, visitas] = await Promise.all([
    supabase
      .from("appointments")
      .select("client_id, start_at, completed_at")
      .in("client_id", ids)
      .eq("cancelled", false)
      .order("start_at", { ascending: true })
      .limit(5000),
    supabase
      .from("interactions")
      .select("client_id, date")
      .in("client_id", ids)
      .eq("type", "visita")
      .order("date", { ascending: false })
      .limit(2000),
  ]);

  // Citas en orden: la primera pendiente desde ahora es la próxima; la última antes de ahora, la última cita
  const ahora = Date.now();
  const proxima = new Map<string, string>();
  const ultimaCita = new Map<string, string>();
  for (const c of (citas.data ?? []) as { client_id: string; start_at: string; completed_at: string | null }[]) {
    if (new Date(c.start_at).getTime() >= ahora) {
      if (!c.completed_at && !proxima.has(c.client_id)) proxima.set(c.client_id, c.start_at);
    } else {
      ultimaCita.set(c.client_id, c.start_at);
    }
  }
  const ultima = new Map<string, string>();
  for (const v of (visitas.data ?? []) as { client_id: string; date: string }[]) {
    if (!ultima.has(v.client_id)) ultima.set(v.client_id, v.date);
  }

  return {
    prospectos: filas.map((p) => ({
      ...p,
      proximaVisita: proxima.get(p.id) ?? null,
      ultimaCita: ultimaCita.get(p.id) ?? null,
      ultimaVisita: ultima.get(p.id) ?? null,
    })),
    error: aviso,
  };
}
