// Contenido de la agencia. Separado de la interfaz (ver ui-design.md §2).
// Los valores marcados como PENDIENTE deben reemplazarse con datos reales antes de publicar.
// No añadir clientes, cifras, testimonios ni precios sin confirmarlos con el cliente.

export const site = {
  name: "M&M Digital Studio",
  url: "https://mmdigitalstudio.com.mx",
  locale: "es-MX",
  tagline: "Diseño, desarrollo y SEO",
  skipLink: "Saltar al contenido",
  nav: {
    label: "Navegación principal",
    cta: "Hablemos",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
  },
  hero: {
    title: ["Presencia digital", "que sostiene", "tu crecimiento."],
    text: "Diseñamos, desarrollamos y posicionamos sitios y sistemas para negocios que quieren crecer con criterio, medición y resultados claros.",
    primaryCta: "Cuéntanos tu proyecto",
    secondaryCta: "Ver servicios",
    indexLabel: "Qué hacemos",
  },
  sections: {
    services: {
      eyebrow: "Servicios",
      title: "Todo lo que tu negocio necesita para vivir en línea.",
      intro: "Un mismo equipo para diseñar, construir y posicionar. Menos intermediarios, decisiones más rápidas y un resultado coherente.",
    },
    process: {
      eyebrow: "Proceso",
      title: "Un método claro, sin sorpresas.",
      intro: "Cada etapa termina con algo que puedes revisar y aprobar antes de avanzar a la siguiente.",
    },
    about: {
      eyebrow: "Nosotros",
      title: "Diseño con criterio y tecnología que se puede medir.",
      intro: "Somos una agencia digital que combina diseño, desarrollo y SEO. Cada proyecto se planea con objetivos concretos y se revisa con datos reales.",
    },
    contact: {
      eyebrow: "Contacto",
      title: "¿Tienes un proyecto en mente?",
      intro: "Cuéntanos qué quieres lograr y te respondemos con una propuesta clara.",
      secondaryCta: "Revisar servicios",
    },
  },
  footer: {
    description: "Agencia digital de diseño web, desarrollo de software y SEO técnico.",
    navTitle: "Sitio",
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
    text: "Sitios claros, rápidos y pensados para convertir visitas en conversaciones comerciales.",
    tags: ["UX/UI", "Responsive", "Next.js"],
    wide: true,
  },
  {
    id: "software",
    title: "Desarrollo de software",
    text: "Aplicaciones y sistemas a la medida, con arquitectura mantenible y documentación clara.",
    tags: ["Sistemas", "Integraciones"],
    wide: false,
  },
  {
    id: "seo",
    title: "SEO técnico",
    text: "Indexación, velocidad, datos estructurados y medición para que te encuentren en Google.",
    tags: ["Search Console", "Schema.org"],
    wide: false,
  },
  {
    id: "digital",
    title: "Sistemas digitales",
    text: "Procesos automatizados y herramientas internas que devuelven tiempo a tu equipo.",
    tags: ["Automatización", "Datos"],
    wide: true,
  },
] as const;

export const process = [
  { title: "Descubrimiento", text: "Entendemos tu negocio, tus clientes y qué debe lograr el proyecto." },
  { title: "Diseño", text: "Propuesta visual y de experiencia, validada contigo antes de construir." },
  { title: "Desarrollo", text: "Construcción con código propio, pruebas y entregas parciales frecuentes." },
  { title: "Lanzamiento y medición", text: "Publicamos, configuramos SEO y analítica, y damos seguimiento a los resultados." },
] as const;

export const differentiators = [
  "Código propio, sin plantillas genéricas.",
  "Sitios estáticos rápidos, seguros y fáciles de mantener.",
  "SEO técnico desde el primer día, no como parche al final.",
  "Acompañamiento después del lanzamiento.",
] as const;

export const navItems = [
  { id: "inicio", label: "Inicio" },
  { id: "servicios", label: "Servicios" },
  { id: "proceso", label: "Proceso" },
  { id: "nosotros", label: "Nosotros" },
  { id: "contacto", label: "Contacto" },
] as const;
