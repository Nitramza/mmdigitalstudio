// Contenido de la agencia. Separado de la interfaz (ver ui-design.md §2).
// Los valores marcados como PENDIENTE deben reemplazarse con datos reales antes de publicar.
// No añadir clientes, cifras, testimonios ni precios sin confirmarlos con el cliente.

export const site = {
  name: "M&M Digital Studio",
  url: "https://mmdigitalstudio.com.mx",
  locale: "es-MX",
  tagline: "Diseño, desarrollo y SEO",
  skipLink: "Ir al contenido principal",
  nav: {
    label: "Navegación principal",
    cta: "Hablemos",
    openMenu: "Abrir menú de navegación",
    closeMenu: "Cerrar menú de navegación",
  },
  hero: {
    title: ["Sitios y sistemas", "que funcionan", "y se encuentran."],
    text: "Diseñamos y programamos sitios web y software a la medida para negocios, con el SEO técnico resuelto desde el inicio.",
    primaryCta: "Hablemos de tu proyecto",
    secondaryCta: "Ver servicios",
    indexLabel: "Qué hacemos",
  },
  sections: {
    services: {
      eyebrow: "Servicios",
      title: "Del diseño al código y al buscador.",
      intro: "Cuatro áreas que se pueden contratar por separado o combinar en un mismo proyecto.",
      tagsLabel: "Temas de",
    },
    process: {
      eyebrow: "Proceso",
      title: "Cuatro etapas, cada una con un entregable.",
      intro: "Al cerrar cada etapa revisas el avance y lo apruebas antes de pasar a la siguiente.",
    },
    about: {
      eyebrow: "Nosotros",
      title: "Diseño, código y SEO en un mismo equipo.",
      intro: "M&M Digital Studio es una agencia digital mexicana. Quien diseña tu sitio también lo programa y lo optimiza, así ninguna decisión se pierde entre proveedores.",
    },
    contact: {
      eyebrow: "Contacto",
      title: "Empecemos por lo que quieres lograr.",
      intro: "Escríbenos con una descripción breve de tu negocio y del proyecto. Te respondemos con preguntas puntuales o con una propuesta de alcance.",
      secondaryCta: "Ver cómo trabajamos",
    },
  },
  footer: {
    description: "Agencia digital de diseño web, desarrollo de software, SEO técnico y sistemas digitales.",
    navTitle: "Secciones",
    navLabel: "Secciones del sitio",
    contactTitle: "Contacto",
    backToTop: "Volver arriba",
  },
  contact: {
    // PENDIENTE: correo real de la agencia
    email: "pendiente@mmdigitalstudio.com.mx",
  },
} as const;

// `wide` ocupa dos columnas del Bento Grid. Mantener el patrón 2+1 / 1+2 para que no queden huecos.
export const services = [
  {
    id: "web",
    title: "Diseño web",
    text: "Sitios claros y rápidos, estructurados a partir de lo que buscan tus clientes y de lo que tu negocio necesita comunicar.",
    tags: ["UX/UI", "Responsive", "Next.js"],
    wide: true,
  },
  {
    id: "software",
    title: "Desarrollo de software",
    text: "Aplicaciones y sistemas a la medida, con una arquitectura que se pueda mantener y documentación al día.",
    tags: ["Sistemas", "Integraciones"],
    wide: false,
  },
  {
    id: "seo",
    title: "SEO técnico",
    text: "Indexación, velocidad, datos estructurados y medición para que Google entienda y muestre tu sitio.",
    tags: ["Search Console", "Schema.org"],
    wide: false,
  },
  {
    id: "digital",
    title: "Sistemas digitales",
    text: "Automatización de procesos, herramientas internas e integración entre los sistemas que ya usas.",
    tags: ["Automatización", "Datos"],
    wide: true,
  },
] as const;

export const process = [
  { title: "Descubrimiento", text: "Conocemos tu negocio, a tus clientes y el objetivo del proyecto. De aquí sale el alcance." },
  { title: "Diseño", text: "Estructura, contenido y propuesta visual, que revisas y apruebas antes de programar." },
  { title: "Desarrollo", text: "Programamos y probamos, y te mostramos avances parciales durante la construcción." },
  { title: "Lanzamiento y medición", text: "Publicamos, configuramos SEO técnico y analítica, y revisamos cómo se comporta el sitio." },
] as const;

export const differentiators = [
  "Código escrito para cada proyecto, sin plantillas prefabricadas.",
  "Sitios ligeros, seguros y fáciles de mantener.",
  "SEO técnico desde la planeación, no como ajuste al final.",
  "Seguimiento después del lanzamiento.",
] as const;

export const navItems = [
  { id: "inicio", label: "Inicio" },
  { id: "servicios", label: "Servicios" },
  { id: "proceso", label: "Proceso" },
  { id: "nosotros", label: "Nosotros" },
  { id: "contacto", label: "Contacto" },
] as const;
