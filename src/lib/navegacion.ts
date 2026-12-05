import {
  CalendarDays,
  ClipboardList,
  HandCoins,
  LayoutDashboard,
  ListTodo,
  Package,
  ReceiptText,
  Settings,
  ShieldCheck,
  Store,
  Truck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

// Una sección del menú (por ejemplo "Clientes" en /clientes)
export type Seccion = {
  slug: string; // la parte de la dirección: /clientes, /agenda...
  nombre: string;
  icono: LucideIcon;
  fase: number; // fase del plano en la que se construye
  descripcion: string;
  soloAdmin?: boolean;
  paginaPropia?: boolean; // ya tiene su propia página (no usa la de "Próximamente")
};

export type GrupoMenu = {
  titulo: string;
  icono: LucideIcon;
  secciones: Seccion[];
};

export const inicio = { nombre: "Inicio", href: "/", icono: LayoutDashboard };

// El menú lateral completo, agrupado como en la referencia del dueño
export const grupos: GrupoMenu[] = [
  {
    titulo: "Comercial",
    icono: Store,
    secciones: [
      {
        slug: "clientes",
        nombre: "Clientes",
        icono: Users,
        fase: 2,
        descripcion:
          "Crea y busca clientes por nombre o NIT, con su foto, RUT y Cámara de Comercio. En la ficha de cada cliente verás sus llamadas, reuniones y pedidos.",
        paginaPropia: true,
      },
      {
        slug: "prospectos",
        nombre: "Prospectos",
        icono: UserPlus,
        fase: 4,
        descripcion: "Clientes nuevos que todavía no compran: se crean con solo el nombre, también desde la agenda.",
        paginaPropia: true,
      },
      {
        slug: "agenda",
        nombre: "Agenda",
        icono: CalendarDays,
        fase: 4,
        descripcion:
          "Tus citas de lunes a sábado: crea, mueve o cancela citas con cada cliente, pásalas a Google Calendar y confírmalas por WhatsApp.",
        paginaPropia: true,
      },
      {
        slug: "pedidos",
        nombre: "Pedidos",
        icono: ClipboardList,
        fase: 3,
        descripcion:
          "Arma pedidos con productos del catálogo; el total se calcula solo. Cada pedido pasa de borrador a enviado y completado, y lo puedes mandar por WhatsApp o correo.",
        paginaPropia: true,
      },
      {
        slug: "tareas",
        nombre: "Tareas",
        icono: ListTodo,
        fase: 4,
        descripcion: "Pendientes del equipo con fecha límite, responsable, cliente y prioridad.",
        paginaPropia: true,
      },
    ],
  },
  {
    // Carpeta pedida por el dueño (4-dic-2026): justo debajo de Tareas
    titulo: "Cartera",
    icono: Wallet,
    secciones: [
      {
        slug: "cartera",
        nombre: "Por cobrar",
        icono: HandCoins,
        fase: 4,
        descripcion: "Lo que deben los clientes por pedidos entregados, con su fecha de vencimiento según el plazo.",
        paginaPropia: true,
      },
      {
        slug: "cartera/pagos",
        nombre: "Pagos reportados",
        icono: ReceiptText,
        fase: 4,
        descripcion: "Todos los pagos (abonos) que reportó el equipo, mes por mes, con banco y comprobante.",
        paginaPropia: true,
      },
    ],
  },
  {
    // Grupo pedido por el dueño (28-nov-2026): el catálogo y los despachos
    titulo: "Gestiones",
    icono: Warehouse,
    secciones: [
      {
        slug: "catalogo",
        nombre: "Catálogo",
        icono: Package,
        fase: 3,
        descripcion:
          "Tus plumillas, llantas y baterías con foto, código (SKU), precio y stock.",
        paginaPropia: true,
      },
      {
        slug: "despachos",
        nombre: "Despachos",
        icono: Truck,
        fase: 4,
        descripcion: "Pedidos enviados por despachar, despachados (transportadora y guía) y entregados.",
        paginaPropia: true,
      },
    ],
  },
  {
    titulo: "Administración",
    icono: ShieldCheck,
    secciones: [
      {
        slug: "usuarios",
        nombre: "Usuarios",
        icono: UserCog,
        fase: 1,
        descripcion:
          "Quién entra al CRM y con qué permisos: vendedor o administrador.",
        soloAdmin: true,
        paginaPropia: true,
      },
      {
        slug: "configuracion",
        nombre: "Configuración",
        icono: Settings,
        fase: 4,
        descripcion:
          "Cómo se comunica el CRM: WhatsApp, correo y Google Calendar.",
        soloAdmin: true,
        paginaPropia: true,
      },
    ],
  },
];

export const todasLasSecciones = grupos.flatMap((grupo) => grupo.secciones);

export function buscarSeccion(slug: string) {
  return todasLasSecciones.find((seccion) => seccion.slug === slug);
}

// Numeritos rojos del menú: slug de la sección → cuántas cosas pendientes tiene (por ejemplo { tareas: 2 })
export type AvisosMenu = Partial<Record<string, number>>;
