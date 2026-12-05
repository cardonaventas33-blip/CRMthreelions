"use client";

import { useState, useTransition } from "react";
import { BadgeCheck, Undo2 } from "lucide-react";
import { Mensaje } from "@/components/formulario";
import { quitarPago, registrarPago } from "@/lib/acciones/cartera";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { pesos } from "@/lib/clientes/opciones";

const boton = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-60";

// "Registrar pago": pide una nota opcional (transferencia, efectivo…) y saca el pedido de la cartera
export function BotonPago({ id, numero, total }: { id: string; numero: number; total: number }) {
  const [abierto, setAbierto] = useState(false);
  const [nota, setNota] = useState("");
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<EstadoAccion>({});

  const confirmar = () =>
    iniciar(async () => {
      const r = await registrarPago(id, nota);
      setMensaje(r);
      if (!r.error) setAbierto(false);
    });

  if (!abierto) {
    return (
      <div className="flex flex-col items-start gap-2 sm:items-end">
        <button type="button" onClick={() => setAbierto(true)} className={`${boton} bg-brand text-on-brand hover:bg-brand-dark`}>
          <BadgeCheck className="size-4" aria-hidden />
          Registrar pago
        </button>
        <Mensaje estado={mensaje} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl bg-mist/70 p-3 sm:max-w-sm">
      <p className="text-sm">
        ¿El cliente pagó el pedido <strong className="tabular-nums">#{numero}</strong> por{" "}
        <strong className="tabular-nums">{pesos(total)}</strong>?
      </p>
      <label htmlFor={`nota-pago-${id}`} className="text-xs font-medium text-ink-soft">
        ¿Cómo pagó? (opcional)
      </label>
      <input
        id={`nota-pago-${id}`}
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            confirmar();
          }
        }}
        maxLength={300}
        autoComplete="off"
        placeholder="Ej.: transferencia Bancolombia"
        className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-base outline-none focus:border-ink focus:ring-2 focus:ring-brand/15 sm:text-sm"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={confirmar} disabled={pendiente} className={`${boton} bg-brand text-on-brand hover:bg-brand-dark`}>
          {pendiente ? "Guardando…" : "Sí, registrar pago"}
        </button>
        <button type="button" onClick={() => setAbierto(false)} disabled={pendiente} className={`${boton} border border-line bg-paper hover:bg-mist`}>
          Cancelar
        </button>
      </div>
      <Mensaje estado={mensaje} />
    </div>
  );
}

// "Quitar pago": por si se registró por error (el pedido vuelve a la cartera)
export function QuitarPago({ id, numero }: { id: string; numero: number }) {
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<EstadoAccion>({});
  const quitar = () => {
    if (!window.confirm(`¿Quitar el pago del pedido #${numero}? Volverá a la cartera como pendiente.`)) return;
    iniciar(async () => setMensaje(await quitarPago(id)));
  };
  return (
    <div className="flex flex-col items-end gap-1">
      <button type="button" onClick={quitar} disabled={pendiente} className={`${boton} text-ink-soft hover:bg-mist hover:text-ink`}>
        <Undo2 className="size-4" aria-hidden />
        Quitar pago
      </button>
      {mensaje.error && <Mensaje estado={mensaje} />}
    </div>
  );
}
