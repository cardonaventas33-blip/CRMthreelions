import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText, Wallet } from "lucide-react";
import { AnularPago } from "@/components/cartera/anular-pago";
import { PestanasCartera } from "@/components/cartera/pestanas-cartera";
import { conMayuscula, hoyColombia, primerDiaDelMes, textoFecha } from "@/lib/agenda/fechas";
import { listarPagos, type Abono } from "@/lib/cartera/datos";
import { pesos } from "@/lib/clientes/opciones";
import { obtenerUsuarioActual } from "@/lib/sesion";

export const metadata: Metadata = { title: "Pagos reportados" };

type Props = { searchParams: Promise<{ mes?: string }> };

const botonGris = "inline-flex h-11 items-center gap-1.5 rounded-xl bg-mist px-4 text-sm font-semibold hover:bg-line";

// "?mes=2026-11" → "2026-11-01". Sin mes (o con uno que no sirve, o futuro) se muestra el mes de hoy
function inicioDelMes(mes: string | undefined, esteMes: string) {
  const pedido = mes && /^20\d{2}-(0[1-9]|1[0-2])$/.test(mes) ? `${mes}-01` : esteMes;
  return pedido > esteMes ? esteMes : pedido;
}

export default async function PagosReportados({ searchParams }: Props) {
  const { mes } = await searchParams;
  const esteMes = primerDiaDelMes(hoyColombia());
  const inicio = inicioDelMes(mes, esteMes);
  const siguiente = primerDiaDelMes(inicio, 1);
  const anterior = primerDiaDelMes(inicio, -1);

  const [yo, { pagos, error }] = await Promise.all([obtenerUsuarioActual(), listarPagos(inicio, siguiente)]);
  const esAdmin = yo?.rol === "admin";

  const total = pagos.reduce((suma, a) => suma + a.amount, 0);
  const porBanco = new Map<string, number>();
  const porDia = new Map<string, Abono[]>();
  for (const a of pagos) {
    porBanco.set(a.bank, (porBanco.get(a.bank) ?? 0) + a.amount);
    porDia.set(a.paid_on, [...(porDia.get(a.paid_on) ?? []), a]);
  }
  const bancos = [...porBanco].sort((a, b) => b[1] - a[1]);

  const nombreMes = textoFecha(inicio, { month: "long", year: "numeric" });
  const enlaceMes = (fecha: string) => (fecha === esteMes ? "/cartera/pagos" : `/cartera/pagos?mes=${fecha.slice(0, 7)}`);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
        <Wallet className="size-8 shrink-0 text-brand" aria-hidden />
        Cartera
      </h1>
      <PestanasCartera activa="/cartera/pagos" />
      <p className="mt-4 max-w-2xl text-base text-ink-soft">
        Todos los pagos (abonos) que reportó el equipo, ordenados por la fecha en que pagó el cliente. Un pago nuevo se
        reporta en Por cobrar o en la pestaña Cartera de cada cliente.
      </p>

      {/* Mes que se está viendo */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">{conMayuscula(nombreMes)}</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={enlaceMes(anterior)} scroll={false} className={botonGris}>
            <ArrowLeft className="size-4" aria-hidden />
            Anterior
          </Link>
          {inicio !== esteMes && (
            <Link href={enlaceMes(esteMes)} scroll={false} className={botonGris}>
              Este mes
            </Link>
          )}
          {/* No hay pagos en el futuro: el botón Siguiente llega hasta el mes de hoy */}
          {siguiente <= esteMes && (
            <Link href={enlaceMes(siguiente)} scroll={false} className={botonGris}>
              Siguiente
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <section className="rounded-xl border border-line p-4">
          <h3 className="text-sm text-ink-soft">Pagado en el mes</h3>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{pesos(total)}</p>
          <p className="text-xs text-ink-soft tabular-nums">
            {pagos.length} {pagos.length === 1 ? "pago" : "pagos"}
          </p>
        </section>
        <section className="rounded-xl border border-line p-4 sm:col-span-2">
          <h3 className="text-sm text-ink-soft">Por banco</h3>
          {bancos.length === 0 ? (
            <p className="mt-1 text-sm text-ink-soft">Sin pagos.</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {bancos.map(([banco, monto]) => (
                <li key={banco} className="rounded-lg bg-mist px-2.5 py-1 text-sm">
                  <span className="text-ink-soft">{banco}</span>{" "}
                  <span className="font-semibold tabular-nums">{pesos(monto)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}

      {pagos.length === 0 ? (
        <p className="mt-6 rounded-xl bg-mist px-4 py-6 text-center text-ink-soft">
          No hay pagos reportados en {nombreMes}.
        </p>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          {[...porDia].map(([dia, delDia]) => (
            <section key={dia}>
              <div className="flex items-baseline justify-between gap-3 text-sm font-semibold text-ink-soft">
                <h3>{conMayuscula(textoFecha(dia, { weekday: "long", day: "numeric", month: "long" }))}</h3>
                <p className="tabular-nums">
                  <span className="sr-only">Total del día: </span>
                  {pesos(delDia.reduce((suma, a) => suma + a.amount, 0))}
                </p>
              </div>
              {/* Cada fila usa las columnas de la lista: así los montos quedan alineados uno debajo del otro */}
              <ul className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 divide-y divide-line rounded-xl border border-line px-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-4">
                {delDia.map((a) => {
                  const puedeAnular = esAdmin || a.reported_by === yo?.id;
                  return (
                    <li key={a.id} className="col-span-full grid grid-cols-subgrid items-center gap-y-1 py-3">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-baseline gap-x-2">
                          <Link
                            href={`/clientes/${a.client_id}?pestana=cartera`}
                            className="font-semibold break-words hover:text-brand"
                          >
                            {a.cliente ?? "Cliente"}
                          </Link>
                          <span className="text-sm text-ink-soft">{a.bank}</span>
                        </p>
                        <p className="text-xs break-words text-ink-soft">
                          Lo reportó {a.quien}
                          {a.note ? ` · ${a.note}` : ""}
                        </p>
                      </div>
                      <p className="text-right font-semibold tabular-nums">{pesos(a.amount)}</p>
                      {(a.comprobante || puedeAnular) && (
                        <div className="col-span-2 -ml-3 flex flex-wrap items-center gap-1 sm:col-span-1 sm:ml-0 sm:justify-end">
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
                          {puedeAnular && <AnularPago id={a.id} monto={a.amount} />}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
