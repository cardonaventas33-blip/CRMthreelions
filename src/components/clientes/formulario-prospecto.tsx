"use client";

import { BotonEnviar, Campo, CampoLista, Mensaje, useFormularioAccion } from "@/components/formulario";
import { crearProspectoFormulario } from "@/lib/acciones/clientes";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { ZONAS } from "@/lib/agenda/opciones";
import { CIUDADES_SUGERIDAS } from "@/lib/clientes/opciones";

const opcionesZona = Object.entries(ZONAS).map(([valor, nombre]) => ({ valor, nombre }));

// Prospecto rápido: solo el nombre es obligatorio (al guardar, el formulario queda limpio para el siguiente)
export function FormularioProspecto() {
  const { estado, enviando, ref, alEnviar } = useFormularioAccion<EstadoAccion>(crearProspectoFormulario, {}, {
    limpiarAlTerminar: true,
  });

  return (
    <form ref={ref} onSubmit={alEnviar} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="col-span-full">
        <Campo
          id="prospecto-nombre"
          etiqueta="Nombre del cliente o del negocio *"
          name="name"
          maxLength={200}
          autoComplete="off"
          required
          placeholder="Ej.: Lubricentro El Paso"
        />
      </div>
      <Campo id="prospecto-celular" etiqueta="Celular" name="phone" type="tel" inputMode="tel" maxLength={30} autoComplete="off" />
      <div>
        <Campo id="prospecto-ciudad" etiqueta="Ciudad" name="city" maxLength={80} list="ciudades-prospecto" autoComplete="off" />
        <datalist id="ciudades-prospecto">
          {CIUDADES_SUGERIDAS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
      <Campo id="prospecto-direccion" etiqueta="Dirección" name="address" maxLength={300} autoComplete="off" />
      <CampoLista id="prospecto-zona" etiqueta="Zona" name="zone" opciones={opcionesZona} vacio="Sin zona" defaultValue="" />
      <div className="col-span-full flex flex-col gap-3">
        <Mensaje estado={estado} />
        <BotonEnviar enviando={enviando} textoEnviando="Guardando…" className="sm:self-start">
          Agregar prospecto
        </BotonEnviar>
      </div>
    </form>
  );
}
