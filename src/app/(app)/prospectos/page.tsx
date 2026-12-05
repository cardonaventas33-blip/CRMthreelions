import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, MessageCircle, Pencil, Phone, UserPlus } from "lucide-react";
import { FormularioProspecto } from "@/components/clientes/formulario-prospecto";
import { conMayuscula, hoyColombia, partesColombia, sinDomingo, textoFecha, textoHora } from "@/lib/agenda/fechas";
import { textoLugar } from "@/lib/agenda/opciones";
import { listarProspectos, type Prospecto } from "@/lib/clientes/prospectos";
import { enlaceWhatsApp, tieneWhatsApp } from "@/lib/contacto";

export const metadata: Metadata = { title: "Prospectos" };

const botonChico = "inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium hover:bg-mist";

// "28 de nov" (o "hoy") a partir de un instante de la base
function diaCorto(instante: string, hoy: string) {
  const { fecha } = partesColombia(instante);
  return fecha === hoy ? "hoy" : textoFecha(fecha, { day: "numeric", month: "short" });
}

function TarjetaProspecto({ p, hoy }: { p: Prospecto; hoy: string }) {
  const sede = p.sedes[0];
  const lugar = textoLugar(sede?.city ?? p.city, sede?.zone);
  const direccion = sede?.address ?? p.address;
  // Teléfono: primero el de un contacto (comercial primero), si no, el de la empresa
  const contacto = [...p.contactos].sort((a, b) => Number(b.receives_sales) - Number(a.receives_sales)).find((c) => c.phone);
  const telefono = contacto?.phone ?? p.phone;
  // Próxima cita; si no hay, la última que tuvo
  const cita = p.proximaVisita ?? p.ultimaCita;
  const fechaCita = cita
    ? `${conMayuscula(textoFecha(partesColombia(cita).fecha, { weekday: "short", day: "numeric", month: "short" }))} · ${textoHora(cita)}`
    : null;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-line p-4">
      <div className="min-w-0">
        <Link href={`/clientes/${p.id}`} className="font-semibold break-words hover:text-brand">
          {p.trade_name || p.name}
        </Link>
        {lugar && <p className="text-xs font-semibold tracking-wide text-ink-soft">{lugar}</p>}
        {direccion && <p className="text-sm break-words text-ink-soft">{direccion}</p>}
      </div>

      <dl className="grid grid-cols-1 gap-1 text-sm">
        <div className="flex flex-wrap gap-x-1.5">
          <dt className="text-ink-soft">{p.proximaVisita || !p.ultimaCita ? "Próxima visita:" : "Última cita:"}</dt>
          <dd className={p.proximaVisita ? "font-medium" : "text-ink-soft"}>{fechaCita ?? "sin agendar"}</dd>
        </div>
        {p.ultimaVisita && (
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="text-ink-soft">Última visita:</dt>
            <dd>{diaCorto(p.ultimaVisita, hoy)}</dd>
          </div>
        )}
        <div className="flex flex-wrap gap-x-1.5 text-xs text-ink-soft">
          <dt>Lo creó:</dt>
          <dd>
            {p.creador?.name || p.creador?.email || "—"} · {diaCorto(p.created_at, hoy)}
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2">
        <Link
          href={`/agenda/nueva?cliente=${p.id}&dia=${sinDomingo(hoy)}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand px-3 text-sm font-semibold text-on-brand hover:bg-brand-dark"
        >
          <CalendarPlus className="size-4" aria-hidden />
          Agendar visita
        </Link>
        {telefono && (
          <a href={`tel:${telefono.replace(/[^\d+]/g, "")}`} className={botonChico}>
            <Phone className="size-4" aria-hidden />
            Llamar
          </a>
        )}
        {tieneWhatsApp(telefono) && (
          <a href={enlaceWhatsApp(telefono)} target="_blank" rel="noopener noreferrer" className={botonChico}>
            <MessageCircle className="size-4 text-ok" aria-hidden />
            WhatsApp
          </a>
        )}
        <Link href={`/clientes/${p.id}/editar`} className={botonChico}>
          <Pencil className="size-4" aria-hidden />
          Completar datos
        </Link>
      </div>
    </li>
  );
}

export default async function Prospectos() {
  const hoy = hoyColombia();
  const { prospectos, error } = await listarProspectos();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
        <UserPlus className="size-8 shrink-0 text-brand" aria-hidden />
        Prospectos
      </h1>
      <p className="mt-2 max-w-2xl text-base text-ink-soft">
        Clientes nuevos que todavía no compran. Créalos con solo el nombre, aquí o en la agenda con «Cliente nuevo». Cuando se
        les envía el primer pedido, pasan solos a Clientes.
      </p>

      <section className="mt-6 rounded-xl border border-line p-4 sm:p-6">
        <h2 className="mb-4 font-semibold">Nuevo prospecto</h2>
        <FormularioProspecto />
      </section>

      <h2 className="mt-8 flex items-center gap-2 font-semibold">
        Lista de prospectos
        <span className="rounded-full bg-mist px-2 py-0.5 text-xs text-ink-soft tabular-nums">{prospectos.length}</span>
      </h2>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      {prospectos.length === 0 ? (
        <p className="mt-3 rounded-xl bg-mist px-4 py-6 text-center text-ink-soft">
          Todavía no hay prospectos. Cuando visites a alguien nuevo, agrégalo aquí o desde la agenda.
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {prospectos.map((p) => (
            <TarjetaProspecto key={p.id} p={p} hoy={hoy} />
          ))}
        </ul>
      )}
    </div>
  );
}
