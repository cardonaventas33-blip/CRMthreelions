// Cartera: vencimientos y recordatorio por WhatsApp (sirven en el navegador y en el servidor)
import { sumarDias, textoFecha } from "@/lib/agenda/fechas";
import { pesos } from "@/lib/clientes/opciones";
import { EMPRESA } from "@/lib/empresa";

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

// Recordatorio amable de pago con los pedidos pendientes del cliente
export function textoRecordatorio(
  pedidos: { number: number; total: number; vence: string }[],
  saludo: string,
  firma: string,
  hoy: string,
) {
  const lineas = pedidos.map((p) => {
    const cuando = textoFecha(p.vence, { day: "numeric", month: "short" });
    return `• Pedido #${p.number}: ${pesos(p.total)} (${diasDesde(p.vence, hoy) > 0 ? "venció" : "vence"} el ${cuando})`;
  });
  const total = pedidos.reduce((suma, p) => suma + p.total, 0);
  return [
    saludo,
    "",
    `Le escribo de ${EMPRESA.nombre} para recordarle ${pedidos.length === 1 ? "el pago pendiente" : "los pagos pendientes"}:`,
    "",
    ...lineas,
    "",
    `Total: ${pesos(total)}`,
    "",
    "Si ya realizó el pago, por favor envíenos el comprobante. ¡Gracias!",
    firma,
  ].join("\n");
}
