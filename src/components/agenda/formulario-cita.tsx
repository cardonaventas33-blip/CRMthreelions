"use client";

import { useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { UserPlus } from "lucide-react";
import { BotonEnviar, Campo, CampoArea, CampoLista, Mensaje, useFormularioAccion } from "@/components/formulario";
import { guardarCita } from "@/lib/acciones/citas";
import { crearProspecto, type DatosProspecto } from "@/lib/acciones/clientes";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { DURACIONES, TITULOS_SUGERIDOS } from "@/lib/agenda/fechas";
import { TIPOS_CITA, ZONAS, type TipoCita } from "@/lib/agenda/opciones";
import { CIUDADES_SUGERIDAS, HORAS, horaBonita } from "@/lib/clientes/opciones";

type Opcion = { id: string; nombre: string };
type ClienteOpcion = Opcion & { sedes: Opcion[] };

export type CitaEditable = {
  id: string;
  title: string;
  kind: TipoCita;
  fecha: string;
  hora: string;
  duracion: number;
  client_id: string | null;
  site_id: string | null;
  user_id: string;
  notes: string | null;
};

const opcionesTipo = Object.entries(TIPOS_CITA).map(([valor, t]) => ({ valor, nombre: t.nombre }));
const opcionesZona = Object.entries(ZONAS).map(([valor, nombre]) => ({ valor, nombre }));
const PROSPECTO_VACIO: Required<DatosProspecto> = { name: "", phone: "", city: "", address: "", zone: "" };
const botonChico = "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60";

export function FormularioCita({
  cita,
  diaInicial,
  clientes,
  equipo,
  clienteInicial = "",
  yoId,
}: {
  cita?: CitaEditable;
  diaInicial: string;
  clientes: ClienteOpcion[];
  /** Solo para el administrador: puede elegir quién va a la cita */
  equipo: Opcion[] | null;
  clienteInicial?: string;
  yoId: string;
}) {
  const { estado, enviando, ref, alEnviar } = useFormularioAccion<EstadoAccion>(guardarCita, {});
  const [lista, setLista] = useState(clientes);
  const [clienteId, setClienteId] = useState(cita?.client_id ?? clienteInicial);
  const sedes = lista.find((c) => c.id === clienteId)?.sedes ?? [];

  // "Cliente nuevo": se crea como prospecto con solo el nombre y queda elegido en la cita
  const [nuevo, setNuevo] = useState<Required<DatosProspecto> | null>(null);
  const [avisoNuevo, setAvisoNuevo] = useState<EstadoAccion>({});
  const [creando, iniciarCreacion] = useTransition();
  const cambiarNuevo = (campo: keyof DatosProspecto, valor: string) =>
    setNuevo((antes) => (antes ? { ...antes, [campo]: valor } : antes));

  const crearNuevo = () => {
    if (!nuevo) return;
    iniciarCreacion(async () => {
      const r = await crearProspecto(nuevo);
      if (r.error || !r.cliente) {
        setAvisoNuevo({ error: r.error ?? "No se pudo crear el cliente nuevo." });
        return;
      }
      const creado = r.cliente;
      setLista((antes) => [creado, ...antes]);
      setClienteId(creado.id);
      setNuevo(null);
      setAvisoNuevo({ ok: r.ok });
    });
  };

  // Enter dentro del cliente nuevo crea el cliente (no la cita)
  const enterEnNuevo = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
      e.preventDefault();
      crearNuevo();
    }
  };

  // Si escribió un cliente nuevo y no lo creó, se le avisa antes de guardar la cita sin cliente
  const alGuardar = (e: FormEvent<HTMLFormElement>) => {
    if (nuevo?.name.trim()) {
      e.preventDefault();
      setAvisoNuevo({ error: "Primero toca «Crear y elegir» para guardar el cliente nuevo (o «Cancelar»)." });
      return;
    }
    alEnviar(e);
  };

  // Si la cita guardada tiene una hora o duración fuera de la lista, se agrega para no perderla
  const horas = HORAS.map((h) => ({ valor: h, nombre: horaBonita(h) }));
  if (cita && !HORAS.includes(cita.hora)) horas.unshift({ valor: cita.hora, nombre: horaBonita(cita.hora) });
  const duraciones: { valor: string; nombre: string }[] = DURACIONES.map((d) => ({ valor: String(d.minutos), nombre: d.nombre }));
  if (cita && !DURACIONES.some((d) => d.minutos === cita.duracion)) {
    duraciones.unshift({ valor: String(cita.duracion), nombre: `${cita.duracion} minutos` });
  }

  return (
    <form ref={ref} onSubmit={alGuardar} noValidate className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {cita && <input type="hidden" name="id" value={cita.id} />}
      <CampoLista id="cita-tipo" etiqueta="Tipo de visita *" name="kind" opciones={opcionesTipo} defaultValue={cita?.kind ?? "planificacion"} />
      <div>
        <Campo
          id="cita-titulo"
          etiqueta="¿De qué es la cita? *"
          name="title"
          defaultValue={cita?.title ?? "Visita"}
          maxLength={200}
          list="titulos-cita"
          autoComplete="off"
          required
        />
        <datalist id="titulos-cita">
          {TITULOS_SUGERIDOS.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </div>
      <div className="flex flex-col gap-1.5">
        <CampoLista
          id="cita-cliente"
          etiqueta="Cliente"
          name="client_id"
          opciones={lista.map((c) => ({ valor: c.id, nombre: c.nombre }))}
          vacio="Sin cliente (cita interna)"
          value={clienteId}
          onChange={(e) => setClienteId(e.target.value)}
        />
        {!nuevo && (
          <button
            type="button"
            onClick={() => {
              setNuevo({ ...PROSPECTO_VACIO });
              setAvisoNuevo({});
            }}
            className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-lg text-sm font-semibold text-brand hover:underline"
          >
            <UserPlus className="size-4" aria-hidden />
            Cliente nuevo (no está en el CRM)
          </button>
        )}
        {!nuevo && avisoNuevo.ok && <Mensaje estado={avisoNuevo} />}
      </div>
      {/* La lista de sedes cambia según el cliente elegido */}
      <CampoLista
        key={clienteId}
        id="cita-sede"
        etiqueta="Sede"
        name="site_id"
        opciones={sedes.map((s) => ({ valor: s.id, nombre: s.nombre }))}
        vacio={!clienteId ? "Primero elige el cliente" : sedes.length ? "Sin sede en particular" : "Este cliente no tiene sedes"}
        defaultValue={cita && cita.client_id === clienteId ? (cita.site_id ?? "") : (sedes.length === 1 ? sedes[0].id : "")}
        disabled={!clienteId || sedes.length === 0}
      />

      {nuevo && (
        <div onKeyDown={enterEnNuevo} className="rounded-xl border border-line bg-mist/60 p-4 md:col-span-2">
          <p className="flex items-center gap-2 font-semibold">
            <UserPlus className="size-5 text-brand" aria-hidden />
            Cliente nuevo
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Queda como <strong className="font-semibold text-ink">prospecto</strong>. Solo el nombre es obligatorio; lo demás lo
            puedes completar después.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Campo
                id="nuevo-nombre"
                etiqueta="Nombre del cliente o del negocio *"
                value={nuevo.name}
                onChange={(e) => cambiarNuevo("name", e.target.value)}
                maxLength={200}
                autoComplete="off"
                autoFocus
              />
            </div>
            <Campo
              id="nuevo-celular"
              etiqueta="Celular"
              type="tel"
              inputMode="tel"
              value={nuevo.phone}
              onChange={(e) => cambiarNuevo("phone", e.target.value)}
              maxLength={30}
              autoComplete="off"
            />
            <div>
              <Campo
                id="nuevo-ciudad"
                etiqueta="Ciudad"
                value={nuevo.city}
                onChange={(e) => cambiarNuevo("city", e.target.value)}
                maxLength={80}
                list="ciudades-nuevo"
                autoComplete="off"
              />
              <datalist id="ciudades-nuevo">
                {CIUDADES_SUGERIDAS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <Campo
              id="nuevo-direccion"
              etiqueta="Dirección"
              value={nuevo.address}
              onChange={(e) => cambiarNuevo("address", e.target.value)}
              maxLength={300}
              autoComplete="off"
            />
            <CampoLista
              id="nuevo-zona"
              etiqueta="Zona"
              opciones={opcionesZona}
              vacio="Sin zona"
              value={nuevo.zone}
              onChange={(e) => cambiarNuevo("zone", e.target.value)}
            />
          </div>
          {avisoNuevo.error && (
            <div className="mt-3">
              <Mensaje estado={avisoNuevo} />
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={crearNuevo} disabled={creando} className={`${botonChico} bg-brand text-on-brand hover:bg-brand-dark`}>
              {creando ? "Creando…" : "Crear y elegir"}
            </button>
            <button
              type="button"
              onClick={() => {
                setNuevo(null);
                setAvisoNuevo({});
              }}
              disabled={creando}
              className={`${botonChico} border border-line bg-paper hover:bg-mist`}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <Campo id="cita-fecha" etiqueta="Fecha *" name="fecha" type="date" defaultValue={cita?.fecha ?? diaInicial} required ayuda="De lunes a sábado." />
      <div className="grid grid-cols-2 gap-3">
        <CampoLista id="cita-hora" etiqueta="Hora *" name="hora" opciones={horas} defaultValue={cita?.hora ?? "09:00"} />
        <CampoLista id="cita-duracion" etiqueta="Duración *" name="duracion" opciones={duraciones} defaultValue={String(cita?.duracion ?? 60)} />
      </div>
      {equipo && (
        <CampoLista
          id="cita-responsable"
          etiqueta="Responsable *"
          name="user_id"
          opciones={equipo.map((p) => ({ valor: p.id, nombre: p.id === yoId ? `${p.nombre} (tú)` : p.nombre }))}
          defaultValue={cita?.user_id ?? yoId}
        />
      )}
      <div className="md:col-span-2">
        <CampoArea
          id="cita-notas"
          etiqueta="Notas"
          name="notes"
          defaultValue={cita?.notes ?? ""}
          maxLength={2000}
          placeholder="Ej.: llevar el catálogo de plumillas; preguntar por el encargado de compras."
        />
      </div>
      <div className="flex flex-col gap-3 md:col-span-2">
        <Mensaje estado={estado} />
        <BotonEnviar enviando={enviando} textoEnviando="Guardando…" className="md:self-start">
          {cita ? "Guardar cambios" : "Crear cita"}
        </BotonEnviar>
      </div>
    </form>
  );
}
