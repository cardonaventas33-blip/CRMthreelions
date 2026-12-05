import Link from "next/link";
import { ChevronDown, FileText, MessageCircle } from "lucide-react";
import { AnularPago } from "@/components/cartera/anular-pago";
import { FormularioPago } from "@/components/cartera/formulario-pago";
import { textoFecha } from "@/lib/agenda/fechas";
import type { EstadoDeCuenta } from "@/lib/cartera/datos";
import { estadoVence, textoRecordatorio } from "@/lib/cartera/opciones";
import { pesos } from "@/lib/clientes/opciones";
import { enlaceWhatsApp } from "@/lib/contacto";
import { destinoAviso } from "@/lib/despachos/opciones";

const fechaCorta = (fecha: string) => textoFecha(fecha, { day: "numeric", month: "short", year: "numeric" });

const COLOR_TONO = {
  vencido: "bg-danger-soft text-danger",
  hoy: "bg-warn-soft text-warn",
  "al-dia": "bg-mist text-ink-soft",
} as const;

type ClienteCuenta = {
  id: string;
  name: string;
  trade_name: string | null;
  phone: string | null;
  contactos: { first_name: string; last_name: string; phone: string | null; receives_sales: boolean }[];
};

// Pestaña "Cartera" de la ficha del cliente: estado de cuenta, reportar pago, pedidos por pagar y pagos
export function EstadoCuenta({
  cliente,
  cuenta,
  hoy,
  firma,
  puedeAnular,
}: {
  cliente: ClienteCuenta;
  cuenta: EstadoDeCuenta;
  hoy: string;
  firma: string;
  puedeAnular: (reportadoPor: string) => boolean;
}) {
  const pendientes = cuenta.cargos.filter((c) => c.pendiente > 0);
  const pagados = cuenta.cargos.filter((c) => c.pendiente === 0).reverse();
  const destino = destinoAviso(cliente);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <section className={`rounded-xl border p-4 ${cuenta.saldo > 0 ? "border-warn/40" : "border-line"}`}>
          <h3 className="text-sm text-ink-soft">Debe</h3>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{pesos(cuenta.saldo)}</p>
          <p className="text-xs text-ink-soft">
            {pendientes.length} {pendientes.length === 1 ? "pedido por pagar" : "pedidos por pagar"}
          </p>
        </section>
        <section className={`rounded-xl border p-4 ${cuenta.vencido > 0 ? "border-danger/40 bg-danger-soft/40" : "border-line"}`}>
          <h3 className="text-sm text-ink-soft">Vencido</h3>
          <p className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${cuenta.vencido > 0 ? "text-danger" : ""}`}>{pesos(cuenta.vencido)}</p>
          <p className="text-xs text-ink-soft">Ya pasó la fecha de pago</p>
        </section>
        <section className="rounded-xl border border-line p-4">
          <h3 className="text-sm text-ink-soft">Abonado</h3>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{pesos(cuenta.totalAbonos)}</p>
          <p className="text-xs text-ink-soft">
            {cuenta.aFavor > 0 ? `Tiene ${pesos(cuenta.aFavor)} a favor` : `De ${pesos(cuenta.totalCargos)} en pedidos entregados`}
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-start gap-2">
        <FormularioPago clienteId={cliente.id} saldo={cuenta.saldo} hoy={hoy} />
        {destino && pendientes.length > 0 && (
          <a
            href={enlaceWhatsApp(destino.telefono, textoRecordatorio(pendientes, destino.saludo, firma, hoy))}
            target="_blank"
            rel="noopener noreferrer"
            title={`Recordarle a ${destino.nombre}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-mist"
          >
            <MessageCircle className="size-4 text-ok" aria-hidden />
            Recordar por WhatsApp
          </a>
        )}
      </div>

      {cuenta.error && <p className="text-sm text-danger">{cuenta.error}</p>}

      <section>
        <h3 className="font-semibold">Pedidos por pagar</h3>
        {pendientes.length === 0 ? (
          <p className="mt-2 rounded-xl bg-mist px-4 py-4 text-sm text-ink-soft">
            No debe nada. Cuando se le entregue un pedido, aparecerá aquí hasta que se pague.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
            {pendientes.map((c) => {
              const estado = estadoVence(c.vence, hoy);
              return (
                <li key={c.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <Link href={`/pedidos/${c.id}`} className="font-semibold tabular-nums hover:text-brand">
                        Pedido #{c.number}
                      </Link>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLOR_TONO[estado.tono]}`}>{estado.texto}</span>
                    </p>
                    <p className="text-xs text-ink-soft">
                      Entregado el {fechaCorta(c.entregado)} · vence el {fechaCorta(c.vence)} · Vendedor: {c.vendedor}
                    </p>
                  </div>
                  <div className="text-left tabular-nums sm:text-right">
                    <p className="font-semibold">{pesos(c.pendiente)}</p>
                    {c.abonado > 0 && (
                      <p className="text-xs text-ink-soft">
                        Abonado {pesos(c.abonado)} de {pesos(c.total)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h3 className="font-semibold">Pagos reportados ({cuenta.abonos.length})</h3>
        {cuenta.abonos.length === 0 ? (
          <p className="mt-2 rounded-xl bg-mist px-4 py-4 text-sm text-ink-soft">Todavía no hay pagos reportados.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
            {cuenta.abonos.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold tabular-nums">{pesos(a.amount)}</span> · {a.bank} · {fechaCorta(a.paid_on)}
                  </p>
                  <p className="text-xs break-words text-ink-soft">
                    Lo reportó {a.quien}
                    {a.note ? ` · ${a.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {a.comprobante && (
                    <a
                      href={a.comprobante}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-brand hover:bg-brand-soft"
                    >
                      <FileText className="size-4" aria-hidden />
                      Comprobante
                    </a>
                  )}
                  {puedeAnular(a.reported_by) && <AnularPago id={a.id} monto={a.amount} />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {pagados.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            Pedidos ya pagados ({pagados.length})
          </summary>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
            {pagados.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <Link href={`/pedidos/${c.id}`} className="font-semibold tabular-nums hover:text-brand">
                  Pedido #{c.number}
                </Link>
                <span className="text-ink-soft">Entregado el {fechaCorta(c.entregado)}</span>
                <span className="font-semibold tabular-nums">{pesos(c.total)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
