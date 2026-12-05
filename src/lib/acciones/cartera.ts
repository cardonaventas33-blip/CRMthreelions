"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { esFecha, hoyColombia } from "@/lib/agenda/fechas";
import { BANCOS, EFECTIVO, OTRO_BANCO, leerMonto } from "@/lib/cartera/opciones";
import { pesos } from "@/lib/clientes/opciones";
import { obtenerUsuarioActual } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/server";

const SIN_PERMISO = "Tu cuenta no tiene permiso para esto.";
const uuid = z.uuid();

function refrescar() {
  revalidatePath("/", "layout");
}

// "Reportar pago": banco, monto, fecha, comprobante (ya subido al almacén) y comentario
export async function reportarPago(_antes: EstadoAccion, datos: FormData): Promise<EstadoAccion> {
  const yo = await obtenerUsuarioActual();
  if (!yo || yo.rol === "pendiente") return { error: SIN_PERMISO };
  const leer = (clave: string) => String(datos.get(clave) ?? "").trim();

  const clienteId = leer("client_id");
  if (!uuid.safeParse(clienteId).success) return { error: "Datos no válidos." };
  const ruta = leer("receipt_path") || null;
  const supabase = await crearClienteServidor();
  // Si algo falla, el comprobante que ya se subió se borra para no dejarlo suelto
  const fallar = async (error: string): Promise<EstadoAccion> => {
    if (ruta && ruta.startsWith(`${clienteId}/pagos/`)) await supabase.storage.from("clientes").remove([ruta]);
    return { error };
  };

  const elegido = leer("bank");
  if (!(BANCOS as readonly string[]).includes(elegido)) return fallar("Elige el banco (o «Efectivo»).");
  const banco = elegido === OTRO_BANCO ? leer("bank_otro") : elegido;
  if (!banco) return fallar("Escribe el nombre del banco.");
  if (banco.length > 60) return fallar("El nombre del banco es muy largo.");

  const monto = leerMonto(leer("amount"));
  if (monto === null || monto <= 0) return fallar("Escribe el monto del pago (solo números, por ejemplo 150.000).");
  if (monto > 10_000_000_000) return fallar("El monto es demasiado grande.");

  const fecha = leer("paid_on");
  if (!esFecha(fecha)) return fallar("Elige la fecha del pago.");
  if (fecha > hoyColombia()) return fallar("La fecha del pago no puede ser después de hoy.");

  if (ruta && (!ruta.startsWith(`${clienteId}/pagos/`) || ruta.includes(".."))) return fallar("Datos no válidos.");
  if (!ruta && banco !== EFECTIVO) return { error: "Sube la foto o el PDF del comprobante del pago." };

  const nota = leer("note");
  if (nota.length > 1000) return fallar("El comentario es muy largo (máximo 1000).");

  const { error } = await supabase.from("client_payments").insert({
    client_id: clienteId,
    amount: monto,
    bank: banco,
    paid_on: fecha,
    receipt_path: ruta,
    note: nota || null,
  });
  if (error) return fallar(error.code === "42501" ? SIN_PERMISO : "No se pudo reportar el pago. Intenta de nuevo.");

  refrescar();
  return { ok: `Pago de ${pesos(monto)} reportado. Ya se descontó de la cartera.` };
}

// Anular un pago reportado por error (solo quien lo reportó o un administrador)
export async function anularPago(id: string): Promise<EstadoAccion> {
  const yo = await obtenerUsuarioActual();
  if (!yo || yo.rol === "pendiente") return { error: SIN_PERMISO };
  if (!uuid.safeParse(id).success) return { error: "Datos no válidos." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("client_payments").delete().eq("id", id).select("receipt_path, amount");
  if (error) return { error: "No se pudo anular el pago." };
  if (!data?.length) return { error: "Solo quien reportó el pago o un administrador puede anularlo." };
  const ruta = data[0].receipt_path as string | null;
  if (ruta) await supabase.storage.from("clientes").remove([ruta]);

  refrescar();
  return { ok: `Pago de ${pesos(Number(data[0].amount))} anulado. Volvió a la cartera.` };
}
