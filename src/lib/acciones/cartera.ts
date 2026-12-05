"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { EstadoAccion } from "@/lib/acciones/tipos";
import { obtenerUsuarioActual } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/server";

const SIN_PERMISO = "Solo el vendedor de este pedido o un administrador puede registrar su pago.";
const uuid = z.uuid();

function mensajeError(error: { code?: string; message?: string }, porDefecto: string) {
  if (error.code === "P0001" && error.message) return error.message;
  if (error.code === "42501") return SIN_PERMISO;
  if (error.code === "23514") return "La nota es muy larga (máximo 300).";
  return porDefecto;
}

function refrescar(id: string) {
  revalidatePath("/cartera");
  revalidatePath(`/pedidos/${id}`);
  revalidatePath("/clientes", "layout");
  revalidatePath("/");
}

async function puedeTrabajar() {
  const yo = await obtenerUsuarioActual();
  return Boolean(yo && yo.rol !== "pendiente");
}

// El cliente pagó: el pedido sale de la cartera (con una nota opcional: transferencia, efectivo…)
export async function registrarPago(id: string, nota: string): Promise<EstadoAccion> {
  if (!(await puedeTrabajar())) return { error: SIN_PERMISO };
  const texto = typeof nota === "string" ? nota.trim() : "";
  if (!uuid.safeParse(id).success) return { error: "Datos no válidos." };
  if (texto.length > 300) return { error: "La nota es muy larga (máximo 300)." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("orders")
    .update({ paid_at: new Date().toISOString(), payment_note: texto || null })
    .eq("id", id)
    .eq("status", "completado")
    .is("paid_at", null)
    .select("number");
  if (error) return { error: mensajeError(error, "No se pudo registrar el pago.") };
  if (!data?.length) return { error: `${SIN_PERMISO} (o el pago ya estaba registrado)` };

  refrescar(id);
  return { ok: `Pago del pedido #${data[0].number} registrado.` };
}

// Por si se registró por error: el pedido vuelve a la cartera
export async function quitarPago(id: string): Promise<EstadoAccion> {
  if (!(await puedeTrabajar())) return { error: SIN_PERMISO };
  if (!uuid.safeParse(id).success) return { error: "Datos no válidos." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("orders")
    .update({ paid_at: null, payment_note: null })
    .eq("id", id)
    .not("paid_at", "is", null)
    .select("number");
  if (error) return { error: mensajeError(error, "No se pudo quitar el pago.") };
  if (!data?.length) return { error: SIN_PERMISO };

  refrescar(id);
  return { ok: `El pedido #${data[0].number} volvió a la cartera.` };
}
