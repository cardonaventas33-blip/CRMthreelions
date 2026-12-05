import Link from "next/link";

const PESTANAS = [
  { href: "/cartera", nombre: "Por cobrar" },
  { href: "/cartera/pagos", nombre: "Pagos reportados" },
] as const;

// Pestañas de la carpeta Cartera: en el celular se cambia de página sin abrir el menú
export function PestanasCartera({ activa }: { activa: (typeof PESTANAS)[number]["href"] }) {
  return (
    <nav aria-label="Páginas de cartera" className="mt-6 flex flex-wrap gap-x-1 shadow-[inset_0_-1px_0_var(--color-line)]">
      {PESTANAS.map((p) => (
        <Link
          key={p.href}
          href={p.href}
          aria-current={activa === p.href ? "page" : undefined}
          className={`inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-semibold whitespace-nowrap sm:px-4 ${
            activa === p.href ? "border-brand text-brand" : "border-transparent text-ink-soft hover:text-ink"
          }`}
        >
          {p.nombre}
        </Link>
      ))}
    </nav>
  );
}
