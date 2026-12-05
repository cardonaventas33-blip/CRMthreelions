import type { Metadata } from "next";
import Image from "next/image";
import { EMPRESA } from "@/lib/empresa";
import { FormularioLogin } from "./formulario-login";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaLogin() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          {/* El logo completo ya trae el nombre de la empresa */}
          <Image
            src={EMPRESA.logoCompleto}
            alt={`Logo de ${EMPRESA.nombre}`}
            width={240}
            height={193}
            priority
            className="h-auto w-60"
          />
          <p className="mt-2 text-sm text-ink-soft">CRM comercial</p>
        </div>

        <div className="mt-8 rounded-2xl border border-line p-6 sm:p-8">
          <h1 className="text-xl font-bold">Entrar al CRM</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Usa el correo y la contraseña que te dio el administrador.
          </p>
          <FormularioLogin />
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">
          ¿Olvidaste tu contraseña? Pídele al administrador una nueva.
        </p>
      </div>
    </main>
  );
}
