import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, FileText, MessageCircle, Wallet } from "lucide-react";
import { AnularPago } from "@/components/cartera/anular-pago";
import { FormularioPago } from "@/components/cartera/formulario-pago";
import { hoyColombia, textoFecha } from "@/lib/agenda/fechas";
import { listarCartera, type CarteraCliente } from "@/lib/cartera/datos";
import { estadoVence, textoRecordatorio } from "@/lib/cartera/opciones";
import { nombrePlazo, pesos } from "@/lib/clientes/opciones";
import { enlaceWhatsApp } from "@/lib/contacto";
import { destinoAviso } from "@/lib/despachos/opciones";
import { EMPRESA } from "@/lib/empresa";
import { obtenerUsuarioActual } from "@/lib/sesion";

export const metadata: Metadata = { title: "Cartera" };

const fechaCorta = (fecha: string) => textoFecha(fecha, { day: "numeric", month: "short" });

const COLOR_TONO = {
  vencido: "bg-danger-soft text-danger",
  hoy: "bg-warn-soft text-warn",
  "al-dia": "bg-mist text-ink-soft",
} as const;

function TarjetaCliente({ grupo, hoy, firma }: { grupo: CarteraCliente; hoy: string; firma: string }) {
  const c = grupo.cliente;
  const destino = destinoAviso(c);

  return (
    <li className={`rounded-xl border p-4 sm:p-5 ${grupo.vencido > 0 ? "border-danger/40" : "border-line"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/clientes/${c.id}?pestana=cartera`} className="font-semibold break-words hover:text-brand">
            {c.trade_name || c.name}
          </Link>
          <p className="text-xs text-ink-soft">{[c.city, `Plazo: ${nombrePlazo(c.payment_term_days)}`].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-lg font-bold tabular-nums">{pesos(grupo.saldo)}</p>
          {grupo.vencido > 0 && <p className="text-xs font-semibold text-danger tabular-nums">Vencido: {pesos(grupo.vencido)}</p>}
        </div>
      </div>

      <ul className="mt-2 divide-y divide-line">
        {grupo.pendientes.map((p) => {
          const estado = estadoVence(p.vence, hoy);
          return (
            <li key={p.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={`/pedidos/${p.id}`} className="font-semibold tabular-nums hover:text-brand">
                    Pedido #{p.number}
                  </Link>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLOR_TONO[estado.tono]}`}>{estado.texto}</span>
                </p>
                <p className="text-xs text-ink-soft">
                  Entregado el {fechaCorta(p.entregado)} · vence el {fechaCorta(p.vence)} · Vendedor: {p.vendedor}
                </p>
              </div>
              <div className="text-left tabular-nums sm:text-right">
                <p className="font-semibold">{pesos(p.pendiente)}</p>
                {p.abonado > 0 && <p className="text-xs text-ink-soft">Abonado {pesos(p.abonado)} de {pesos(p.total)}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 flex flex-wrap items-start gap-2">
        <FormularioPago clienteId={c.id} saldo={grupo.saldo} hoy={hoy} />
        {destino && (
          <a
            href={enlaceWhatsApp(destino.telefono, textoRecordatorio(grupo.pendientes, destino.saludo, firma, hoy))}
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
    </li>
  );
}

export default async function Cartera() {
  const hoy = hoyColombia();
  const [yo, cartera] = await Promise.all([obtenerUsuarioActual(), listarCartera(hoy)]);
  const esAdmin = yo?.rol === "admin";
  const firma = [yo?.nombre, EMPRESA.nombre].filter(Boolean).join("\n");
  const alDia = cartera.total - cartera.vencido;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
        <Wallet className="size-8 shrink-0 text-brand" aria-hidden />
        Cartera
      </h1>
      <p className="mt-2 max-w-2xl text-base text-ink-soft">
        Lo que deben los clientes por pedidos entregados. Cada pedido vence según el plazo del cliente, contado desde la
        entrega. Los pagos que se reportan se descuentan primero de los pedidos que vencen antes.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <section className="rounded-xl border border-line p-4">
          <h2 className="text-sm text-ink-soft">Por cobrar</h2>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{pesos(cartera.total)}</p>
          <p className="text-xs text-ink-soft tabular-nums">
            {cartera.clientes.length} {cartera.clientes.length === 1 ? "cliente" : "clientes"}
          </p>
        </section>
        <section className={`rounded-xl border p-4 ${cartera.vencido > 0 ? "border-danger/40 bg-danger-soft/40" : "border-line"}`}>
          <h2 className="text-sm text-ink-soft">Vencida</h2>
          <p className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${cartera.vencido > 0 ? "text-danger" : ""}`}>
            {pesos(cartera.vencido)}
          </p>
          <p className="text-xs text-ink-soft">Ya pasó la fecha de pago</p>
        </section>
        <section className="rounded-xl border border-line p-4">
          <h2 className="text-sm text-ink-soft">Al día</h2>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{pesos(alDia)}</p>
          <p className="text-xs text-ink-soft">Todavía no vence</p>
        </section>
      </div>

      {cartera.error && <p className="mt-4 text-sm text-danger">{cartera.error}</p>}

      {cartera.clientes.length === 0 ? (
        <p className="mt-6 rounded-xl bg-mist px-4 py-6 text-center text-ink-soft">
          No hay cartera pendiente. Cuando un pedido se marque como entregado en Despachos, aparecerá aquí hasta que se
          paguen.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {cartera.clientes.map((g) => (
            <TarjetaCliente key={g.cliente.id} grupo={g} hoy={hoy} firma={firma} />
          ))}
        </ul>
      )}

      {cartera.recientes.length > 0 && (
        <details className="group mt-8">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            Pagos reportados hace poco ({cartera.recientes.length})
          </summary>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
            {cartera.recientes.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold tabular-nums">{pesos(a.amount)}</span> ·{" "}
                    <Link href={`/clientes/${a.client_id}?pestana=cartera`} className="hover:text-brand">
                      {a.cliente}
                    </Link>{" "}
                    · {a.bank} · {fechaCorta(a.paid_on)}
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
                  {(esAdmin || a.reported_by === yo?.id) && <AnularPago id={a.id} monto={a.amount} />}
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
