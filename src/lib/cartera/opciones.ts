// Cartera: abonos, vencimientos y recordatorio por WhatsApp (sirven en el navegador y en el servidor)
import { sumarDias, textoFecha } from "@/lib/agenda/fechas";
import { pesos } from "@/lib/clientes/opciones";
import { EMPRESA } from "@/lib/empresa";

export const EFECTIVO = "Efectivo";
export const OTRO_BANCO = "Otro";
export const BANCOS = [
  "Bancolombia",
  "Davivienda",
  "Banco de Bogotá",
  "BBVA",
  "Banco de Occidente",
  "Banco Popular",
  "AV Villas",
  "Banco Caja Social",
  "Banco Agrario",
  "Itaú",
  "Scotiabank Colpatria",
  "Nequi",
  "Daviplata",
  EFECTIVO,
  OTRO_BANCO,
] as const;

// Fecha en que vence: el día de la entrega más el plazo del cliente (contado = el mismo día)
export function fechaVence(entregado: string, plazoDias: number) {
  return sumarDias(entregado, Math.max(0, plazoDias));
}

// Días entre dos fechas "AAAA-MM-DD" (positivo si "fecha" ya pasó)
export function diasDesde(fecha: string, hoy: string) {
  return Math.round((Date.parse(`${hoy}T00:00:00Z`) - Date.parse(`${fecha}T00:00:00Z`)) / 86_400_000);
}

export type EstadoVence = { texto: string; tono: "vencido" | "hoy" | "al-dia" };

// "Vencido hace 5 días", "Vence hoy", "Vence en 3 días"
export function estadoVence(vence: string, hoy: string): EstadoVence {
  const dias = diasDesde(vence, hoy);
  if (dias > 0) return { texto: `Vencido hace ${dias} ${dias === 1 ? "día" : "días"}`, tono: "vencido" };
  if (dias === 0) return { texto: "Vence hoy", tono: "hoy" };
  return { texto: `Vence en ${-dias} ${dias === -1 ? "día" : "días"}`, tono: "al-dia" };
}

const centavos = (n: number) => Math.round(n * 100) / 100;

// Un pedido entregado (lo que el cliente debe por él)
export type Cargo = {
  id: string;
  number: number;
  total: number;
  user_id: string;
  vendedor: string;
  entregado: string;
  vence: string;
};

export type CargoConSaldo = Cargo & { abonado: number; pendiente: number; diasVencido: number };

// Los abonos pagan primero los pedidos que vencen antes; lo que sobre queda a favor del cliente
export function aplicarAbonos(cargos: Cargo[], totalAbonos: number, hoy: string) {
  let restante = centavos(totalAbonos);
  const lista: CargoConSaldo[] = [...cargos]
    .sort((a, b) => a.vence.localeCompare(b.vence) || a.number - b.number)
    .map((c) => {
      const abonado = centavos(Math.min(c.total, Math.max(0, restante)));
      restante = centavos(restante - abonado);
      return { ...c, abonado, pendiente: centavos(c.total - abonado), diasVencido: diasDesde(c.vence, hoy) };
    });
  const totalCargos = centavos(cargos.reduce((suma, c) => suma + c.total, 0));
  return {
    cargos: lista,
    totalCargos,
    totalAbonos: centavos(totalAbonos),
    /** Lo que debe (0 si está al día) */
    saldo: centavos(Math.max(0, totalCargos - totalAbonos)),
    /** Lo que ya pasó la fecha de pago */
    vencido: centavos(lista.filter((c) => c.diasVencido > 0).reduce((suma, c) => suma + c.pendiente, 0)),
    /** Abonos de más (saldo a favor del cliente) */
    aFavor: centavos(Math.max(0, totalAbonos - totalCargos)),
  };
}

// "150.000", "150000", "1.500,50" o "1500.50" → número (null si no se entiende)
export function leerMonto(texto: string): number | null {
  let s = texto.replace(/[\s$]/g, "");
  if (!s) return null;
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); // 1.500,50
  else if (/\.\d{1,2}$/.test(s)) s = s.replace(/,/g, ""); // 1500.50
  else s = s.replace(/[.,]/g, ""); // 150.000
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// Recordatorio amable de pago con los pedidos pendientes del cliente (lo que falta de cada uno)
export function textoRecordatorio(
  pendientes: { number: number; pendiente: number; vence: string }[],
  saludo: string,
  firma: string,
  hoy: string,
) {
  const lineas = pendientes.map((p) => {
    const cuando = textoFecha(p.vence, { day: "numeric", month: "short" });
    return `• Pedido #${p.number}: ${pesos(p.pendiente)} (${diasDesde(p.vence, hoy) > 0 ? "venció" : "vence"} el ${cuando})`;
  });
  const total = pendientes.reduce((suma, p) => suma + p.pendiente, 0);
  return [
    saludo,
    "",
    `Le escribo de ${EMPRESA.nombre} para recordarle ${pendientes.length === 1 ? "el pago pendiente" : "los pagos pendientes"}:`,
    "",
    ...lineas,
    "",
    `Total: ${pesos(total)}`,
    "",
    "Si ya realizó el pago, por favor envíenos el comprobante. ¡Gracias!",
    firma,
  ].join("\n");
}
