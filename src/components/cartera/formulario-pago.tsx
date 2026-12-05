"use client";

import { useRef, useState, type FormEvent } from "react";
import { BadgeDollarSign, LoaderCircle, Paperclip, X } from "lucide-react";
import { Campo, CampoArea, CampoLista, Mensaje } from "@/components/formulario";
import { reportarPago } from "@/lib/acciones/cartera";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { BANCOS, EFECTIVO, OTRO_BANCO } from "@/lib/cartera/opciones";
import { TAMANO_MAXIMO, TIPOS_ARCHIVO, pesos } from "@/lib/clientes/opciones";
import { crearClienteNavegador } from "@/lib/supabase/navegador";

const EXTENSIONES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};
const opcionesBanco = BANCOS.map((b) => ({ valor: b, nombre: b === OTRO_BANCO ? "Otro banco" : b }));
const boton = "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60";

// "Reportar pago" como en Rexion: banco, monto, fecha, comprobante (foto o PDF) y comentario
export function FormularioPago({ clienteId, saldo, hoy }: { clienteId: string; saldo: number; hoy: string }) {
  const [abierto, setAbierto] = useState(false);
  const [banco, setBanco] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState<EstadoAccion>({});
  const entrada = useRef<HTMLInputElement>(null);

  const elegirArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const elegido = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!elegido) return;
    const extension = (elegido.name.split(".").pop() ?? "").toLowerCase();
    const tipo = elegido.type || Object.entries(EXTENSIONES).find(([, ext]) => ext === extension)?.[0] || "";
    if (!TIPOS_ARCHIVO.includes(tipo)) return setEstado({ error: "El comprobante debe ser una foto (JPG, PNG) o un PDF." });
    if (elegido.size > TAMANO_MAXIMO) return setEstado({ error: "El comprobante pesa más de 10 MB. Prueba con uno más liviano." });
    setEstado({});
    setArchivo(elegido);
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formulario = e.currentTarget;
    const datos = new FormData(formulario);
    if (!archivo && banco !== EFECTIVO) return setEstado({ error: "Sube la foto o el PDF del comprobante del pago." });

    setEnviando(true);
    setEstado({});
    if (archivo) {
      const tipo = archivo.type || "application/pdf";
      const ruta = `${clienteId}/pagos/comprobante-${Date.now()}.${EXTENSIONES[tipo] ?? "pdf"}`;
      const { error } = await crearClienteNavegador().storage.from("clientes").upload(ruta, archivo, { contentType: tipo, upsert: false });
      if (error) {
        setEnviando(false);
        return setEstado({ error: "No se pudo subir el comprobante. Revisa tu conexión e intenta de nuevo." });
      }
      datos.set("receipt_path", ruta);
    }
    const r = await reportarPago({}, datos);
    setEnviando(false);
    setEstado(r);
    if (!r.error) {
      formulario.reset();
      setBanco("");
      setArchivo(null);
      setAbierto(false);
    }
  };

  if (!abierto) {
    return (
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          onClick={() => {
            setAbierto(true);
            setEstado({});
          }}
          className={`${boton} bg-ok text-on-brand hover:opacity-90`}
        >
          <BadgeDollarSign className="size-5" aria-hidden />
          Reportar pago
        </button>
        <Mensaje estado={estado} />
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="@container w-full rounded-2xl border border-line bg-paper p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-semibold">
          <BadgeDollarSign className="size-5 text-ok" aria-hidden />
          Reportar pago
        </p>
        <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar" className="grid size-10 place-items-center rounded-xl hover:bg-mist">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <input type="hidden" name="client_id" value={clienteId} />
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
        <CampoLista
          id={`banco-${clienteId}`}
          etiqueta="Banco *"
          name="bank"
          opciones={opcionesBanco}
          vacio="Seleccionar banco…"
          value={banco}
          onChange={(e) => setBanco(e.target.value)}
        />
        {banco === OTRO_BANCO && <Campo id={`banco-otro-${clienteId}`} etiqueta="¿Cuál banco? *" name="bank_otro" maxLength={60} autoComplete="off" />}
        <Campo
          id={`monto-${clienteId}`}
          etiqueta="Monto *"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Ingresa el monto"
          ayuda={saldo > 0 ? `Hoy debe ${pesos(saldo)}.` : undefined}
        />
        <Campo id={`fecha-pago-${clienteId}`} etiqueta="Fecha del pago *" name="paid_on" type="date" defaultValue={hoy} max={hoy} />
        <div className="flex flex-col gap-1.5 @lg:col-span-2">
          <p className="text-sm font-medium">Comprobante de pago {banco === EFECTIVO ? "(opcional en efectivo)" : "*"}</p>
          <input ref={entrada} type="file" accept="application/pdf,image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={elegirArchivo} />
          <button
            type="button"
            onClick={() => entrada.current?.click()}
            className="flex min-h-12 items-center gap-2 rounded-xl border border-dashed border-line px-3 py-2 text-left text-sm hover:bg-mist"
          >
            <Paperclip className="size-4 shrink-0 text-ink-soft" aria-hidden />
            {archivo ? (
              <span className="min-w-0 break-all">{archivo.name}</span>
            ) : (
              <span className="text-ink-soft">
                Toca para elegir la foto o el PDF <span className="text-xs">(JPG, PNG o PDF — máx. 10 MB)</span>
              </span>
            )}
          </button>
        </div>
        <div className="@lg:col-span-2">
          <CampoArea id={`comentario-${clienteId}`} etiqueta="Comentario" name="note" rows={2} maxLength={1000} placeholder="Observaciones adicionales (opcional)" />
        </div>
        <div className="flex flex-col gap-3 @lg:col-span-2">
          <Mensaje estado={estado} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={enviando} className={`${boton} bg-ok text-on-brand hover:opacity-90`}>
              {enviando && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
              {enviando ? "Reportando…" : "Reportar pago"}
            </button>
            <button type="button" onClick={() => setAbierto(false)} disabled={enviando} className={`${boton} border border-line hover:bg-mist`}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
