"use client";

import { useState, useTransition } from "react";
import { Undo2 } from "lucide-react";
import { Mensaje } from "@/components/formulario";
import { anularPago } from "@/lib/acciones/cartera";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { pesos } from "@/lib/clientes/opciones";

// Anular un pago reportado por error: vuelve a la cartera y se borra su comprobante
export function AnularPago({ id, monto }: { id: string; monto: number }) {
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<EstadoAccion>({});
  const anular = () => {
    if (!window.confirm(`¿Anular el pago de ${pesos(monto)}? Volverá a la cartera y se borra su comprobante. No se puede deshacer.`)) return;
    iniciar(async () => setMensaje(await anularPago(id)));
  };
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={anular}
        disabled={pendiente}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-60"
      >
        <Undo2 className="size-4" aria-hidden />
        Anular
      </button>
      {mensaje.error && <Mensaje estado={mensaje} />}
    </div>
  );
}
