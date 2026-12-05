import Link from "next/link";
import { CircleCheck, Wallet } from "lucide-react";
import { pesos } from "@/lib/clientes/opciones";

// Aviso al hacer o ver un pedido: cuánto debe el cliente y cuánto está vencido
export function AvisoCartera({ clienteId, saldo, vencido }: { clienteId: string; saldo: number; vencido: number }) {
  const enlace = `/clientes/${clienteId}?pestana=cartera`;
  if (saldo <= 0) {
    return (
      <p className="flex flex-wrap items-center gap-2 rounded-xl bg-ok-soft px-4 py-3 text-sm">
        <CircleCheck className="size-4 shrink-0 text-ok" aria-hidden />
        Cartera al día: este cliente no debe nada.
      </p>
    );
  }
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm ${
        vencido > 0 ? "bg-danger-soft text-danger" : "bg-warn-soft text-warn"
      }`}
    >
      <p className="flex items-center gap-2">
        <Wallet className="size-4 shrink-0" aria-hidden />
        <span>
          Este cliente debe <strong className="tabular-nums">{pesos(saldo)}</strong>
          {vencido > 0 && (
            <>
              , y <strong className="tabular-nums">{pesos(vencido)}</strong> ya está vencido
            </>
          )}
          .
        </span>
      </p>
      <Link href={enlace} className="inline-flex min-h-9 items-center font-semibold underline">
        Ver su cartera
      </Link>
    </div>
  );
}
