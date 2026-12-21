/**
 * =====================================================================
 *  CONFIGURACIÓN DEL CATÁLOGO - YUYAY
 * =====================================================================
 *  Este archivo centraliza:
 *   1. Datos de la empresa y logo de temporada
 *   2. Colores oficiales de la marca (fáciles de cambiar en cualquier época)
 *   3. Categorías del catálogo (puedes aumentar las que necesites)
 *   4. Mejoras personalizables que el cliente puede solicitar (se cotizan aparte)
 *   5. Diseños / productos del catálogo
 * =====================================================================
 */

window.YUYAY_CONFIG = {
  // 0. ACCESO AL MODO ADMINISTRADOR (admin.html)
  // Cambia esta clave cuando quieras. Nota: es una protección visual de acceso local.
  admin: {
    pin: "yuyay2026",
  },

  // 1. DATOS DE LA EMPRESA
  brand: {
    name: "Yuyay",
    tagline: "Momentos que cobran vida",
    subtitle: "Tarjetas Electrónicas, Invitaciones y Catálogos Digitales",
    logo: "img/yuyay/logo-yuyay-navidad.jpg",
    description:
      "En Yuyay creamos tarjetas electrónicas personalizadas, invitaciones digitales para todo tipo de eventos y catálogos interactivos. Momentos que cobran vida.",
    phoneDisplay: "+591 61199751",
    whatsappNumber: "59161199751", // Solo dígitos, con código de país (sin + ni espacios)
    email: "contacto@yuyay.com", // Cambia por tu correo real
    location: "Bolivia", // Cambia por tu ciudad / país
    currency: "Bs.", // Cambia por "$", "USD", "S/", "ARS$", etc.
    social: {
      facebook: "#",
      instagram: "#",
      whatsapp: "https://wa.me/59161199751",
    },
  },

  // 2. COLORES DE LA EMPRESA (Basados en el logo navideño de Yuyay)
  theme: {
    primary: "#0E4D3A",       // Verde esmeralda principal
    primaryDark: "#093326",   // Verde pino oscuro (hover y bordes)
    accent: "#C99A2E",        // Dorado metálico
    holidayRed: "#B81D24",    // Rojo navideño sutil para etiquetas especiales
    headerBg: "#FFFFFF",      // Fondo blanco para que el logo resalte limpio
    topHeaderBg: "#0B241D",   // Barra superior verde oscuro
    navBg: "#0E2B22",         // Barra de navegación verde oscuro (como tu lista)
    navText: "#FFFFFF",       // Texto blanco en navegación
    footerBg: "#0B241D",      // Pie de página verde oscuro
    surface: "#F4F7F5",       // Fondo suave verdoso-claro para tarjetas
  },

  // 3. CATEGORÍAS DEL CATÁLOGO (Exactamente las de tu lista + Catálogos digitales)
  categories: [
    {
      id: "tarjetas-navidenas",
      name: "Tarjetas navideñas",
      shortName: "Tarjetas navideñas",
      description: "Tarjetas digitales de Navidad, Año Nuevo y felicitaciones familiares o corporativas.",
      icon: "fa-snowflake-o",
      image: "img/yuyay/cat-navidad.svg",
      featured: true,
    },
    {
      id: "bodas",
      name: "Bodas",
      shortName: "Bodas",
      description: "Invitaciones elegantes para bodas con mapa, galería de fotos, música y RSVP.",
      icon: "fa-heart-o",
      image: "img/yuyay/cat-bodas.svg",
      featured: true,
    },
    {
      id: "xv-anos",
      name: "XV años",
      shortName: "XV años",
      description: "Invitaciones modernas y temáticas para celebrar XV años inolvidables.",
      icon: "fa-star-o",
      image: "img/yuyay/cat-xv.svg",
      featured: true,
    },
    {
      id: "cumpleanos",
      name: "Cumpleaños",
      shortName: "Cumpleaños",
      description: "Invitaciones digitales para cumpleaños infantiles, juveniles y adultos.",
      icon: "fa-birthday-cake",
      image: "img/yuyay/cat-cumple.svg",
      featured: false,
    },
    {
      id: "bautizos",
      name: "Bautizos",
      shortName: "Bautizos",
      description: "Diseños delicados y personalizados para bautizos y celebraciones familiares.",
      icon: "fa-envelope-open-o",
      image: "img/yuyay/cat-bautizos.svg",
      featured: false,
    },
    {
      id: "graduaciones",
      name: "Graduaciones",
      shortName: "Graduaciones",
      description: "Invitaciones sobrias y elegantes para celebrar tu logro académico.",
      icon: "fa-graduation-cap",
      image: "img/yuyay/cat-graduaciones.svg",
      featured: false,
    },
    {
      id: "eventos-empresariales",
      name: "Eventos empresariales",
      shortName: "Eventos empresariales",
      description: "Invitaciones para galas, inauguraciones, conferencias y lanzamientos.",
      icon: "fa-briefcase",
      image: "img/yuyay/cat-empresariales.svg",
      featured: false,
    },
    {
      id: "catalogos-digitales",
      name: "Catálogos digitales",
      shortName: "Catálogos",
      description: "Catálogos web interactivos y PDF por categorías para tu negocio.",
      icon: "fa-book",
      image: "img/yuyay/cat-catalogos.svg",
      featured: false,
    },
  ],

  // 4. MEJORAS PERSONALIZABLES (El cliente las elige; el administrador las cotiza aparte)
  customUpgrades: [
    { id: "animacion", label: "Versión animada / video (MP4)" },
    { id: "musica", label: "Música de fondo personalizada" },
    { id: "rsvp", label: "Confirmación de asistencia (RSVP) por WhatsApp" },
    { id: "mapa", label: "Ubicación interactiva (Google Maps)" },
    { id: "galeria", label: "Galería de fotos integrada" },
    { id: "countdown", label: "Cuenta regresiva al evento" },
    { id: "edicion-foto", label: "Edición / retoque profesional de fotografía" },
    { id: "colores-marca", label: "Diseño 100% desde cero con colores propios" },
    { id: "redes", label: "Adaptación para historias y publicaciones de redes" },
    { id: "urgente", label: "Entrega exprés (mismo día / menos de 12 h)" },
  ],

  // 5. DISEÑOS / PRODUCTOS DEL CATÁLOGO
  products: [
    // --- Tarjetas navideñas ---
    {
      id: "nav-carta-verde-3d",
      name: "Tarjeta Navideña 3D — La Carta Verde",
      category: "tarjetas-navidenas",
      price: 55,
      oldPrice: 70,
      badge: "3D Interactivo",
      sale: "Nuevo",
      rating: 5,
      format: "Tarjeta Web 3D Interactiva + Enlace único",
      delivery: "24 horas",
      image: "img/yuyay/nav-familiar.svg",
      demoUrl: "demos/tarjeta-navidad-carta-verde.html",
      description:
        "Sobre y tarjeta navideña interactiva en 3D con nieve animada, sello dorado y apertura realista. Ideal para enviar por WhatsApp.",
      features: [
        "Animación 3D interactiva al tocar o arrastrar",
        "Personalización de remitente, destinatario y dedicatoria",
        "Compatible con celulares y computadoras sin instalar nada",
      ],
    },
    {
      id: "nav-invitacion-evento-3d",
      name: "Invitación Navideña 3D — Evento de Nochebuena",
      category: "tarjetas-navidenas",
      price: 65,
      oldPrice: 85,
      badge: "3D Interactivo",
      sale: "Evento",
      rating: 5,
      format: "Invitación Web 3D + Confirmación WhatsApp",
      delivery: "24 horas",
      image: "img/yuyay/nav-dorada.svg",
      demoUrl: "demos/invitacion-navidad-3d.html",
      description:
        "Invitación navideña en 3D para fiestas o cenas de Nochebuena con escena interactiva, detalles del evento y botón directo de confirmación.",
      features: [
        "Escena 3D interactiva con tarjeta abatible",
        "Incluye fecha, hora, lugar y código de vestimenta",
        "Botón integrado de confirmación (RSVP) por WhatsApp",
      ],
    },
    {
      id: "nav-clasica-dorada",
      name: "Tarjeta Navideña Clásica Dorada",
      category: "tarjetas-navidenas",
      price: 45,
      oldPrice: 60,
      badge: "Navidad",
      sale: "-25%",
      rating: 5,
      format: "Imagen HD + PDF + Enlace web",
      delivery: "24 horas",
      image: "img/yuyay/nav-dorada.svg",
      description:
        "Diseño elegante en verde esmeralda y dorado con mensaje personalizable para Navidad y Año Nuevo.",
      features: [
        "Personalización de texto, nombres y logotipo",
        "Formato vertical listo para WhatsApp",
        "Opción de solicitar mejoras y versión animada",
      ],
    },
    {
      id: "nav-corporativa-logo",
      name: "Tarjeta Navideña Corporativa",
      category: "tarjetas-navidenas",
      price: 80,
      oldPrice: 95,
      badge: "Destacado",
      sale: "",
      rating: 5,
      format: "Imagen HD + Versión Animada (MP4)",
      delivery: "24 a 48 horas",
      image: "img/yuyay/nav-corporativa.svg",
      description:
        "Ideal para empresas que desean saludar a sus clientes y colaboradores con una imagen navideña profesional.",
      features: [
        "Integración de logotipo y paleta corporativa",
        "Incluye versión fija y animada",
        "Enlace opcional a tu catálogo o web",
      ],
    },
    {
      id: "nav-familiar-foto",
      name: "Tarjeta Navideña Familiar con Foto",
      category: "tarjetas-navidenas",
      price: 55,
      oldPrice: 0,
      badge: "Nuevo",
      sale: "",
      rating: 5,
      format: "Imagen HD + PDF imprimible",
      delivery: "24 horas",
      image: "img/yuyay/nav-familiar.svg",
      description:
        "Combina tu fotografía familiar favorita con un marco festivo cálido y una dedicatoria especial.",
      features: [
        "Edición básica de luz y recorte de foto",
        "Lista para enviar por WhatsApp o imprimir",
        "Dedicatoria totalmente editable",
      ],
    },

    // --- Bodas ---
    {
      id: "esp-boda-elegante",
      name: "Invitación Digital de Boda Elegante",
      category: "bodas",
      price: 150,
      oldPrice: 180,
      badge: "Destacado",
      sale: "-17%",
      rating: 5,
      format: "Tarjeta Web Interactiva + Imagen HD",
      delivery: "48 a 72 horas",
      image: "img/yuyay/esp-boda.svg",
      description:
        "Invitación digital completa para bodas con diseño romántico, cronograma, mapa y confirmación por WhatsApp.",
      features: [
        "Confirmación de asistencia (RSVP) integrada",
        "Ubicación de ceremonia y recepción",
        "Personalizable con mejoras (música, galería, video)",
      ],
    },

    // --- XV años ---
    {
      id: "esp-xv-sonados",
      name: "Invitación Digital de XV Años",
      category: "xv-anos",
      price: 120,
      oldPrice: 145,
      badge: "Nuevo",
      sale: "-17%",
      rating: 5,
      format: "Tarjeta Web Interactiva + Imagen HD",
      delivery: "48 horas",
      image: "img/yuyay/esp-xv.svg",
      description:
        "Diseño personalizado según la temática, colores y estilo de la quinceañera, con mapa y confirmación rápida.",
      features: [
        "Colores y tipografía a elección",
        "Cuenta regresiva y código de vestimenta",
        "Cotización aparte para animaciones o galería",
      ],
    },

    // --- Cumpleaños ---
    {
      id: "esp-cumpleanos-general",
      name: "Invitación de Cumpleaños Personalizada",
      category: "cumpleanos",
      price: 65,
      oldPrice: 0,
      badge: "Nuevo",
      sale: "",
      rating: 5,
      format: "Imagen HD + Versión con botones",
      delivery: "24 horas",
      image: "img/yuyay/esp-cumple.svg",
      description:
        "Personalizable para cualquier edad y temática: infantil, juvenil o adultos.",
      features: [
        "Diseño adaptado a la temática elegida",
        "Inclusión de ubicación y horario",
        "Confirmación rápida vía WhatsApp",
      ],
    },

    // --- Bautizos ---
    {
      id: "esp-bautizo-baby",
      name: "Invitación Digital de Bautizo",
      category: "bautizos",
      price: 60,
      oldPrice: 75,
      badge: "",
      sale: "-20%",
      rating: 5,
      format: "Imagen HD + PDF",
      delivery: "24 horas",
      image: "img/yuyay/esp-bautizo.svg",
      description:
        "Tonos suaves y diseño delicado para anunciar un momento inolvidable en familia.",
      features: [
        "Colores personalizables",
        "Sección para iglesia y recepción",
        "Lista para enviar por WhatsApp",
      ],
    },

    // --- Graduaciones ---
    {
      id: "evt-graduacion-moderna",
      name: "Invitación Digital de Graduación",
      category: "graduaciones",
      price: 70,
      oldPrice: 0,
      badge: "Nuevo",
      sale: "",
      rating: 5,
      format: "Imagen HD + Enlace con ubicación",
      delivery: "24 horas",
      image: "img/yuyay/evt-graduacion.svg",
      description:
        "Celebra tu logro académico con una invitación sobria, elegante y fácil de compartir.",
      features: [
        "Botón directo al mapa del salón o auditorio",
        "Espacio para foto y frase conmemorativa",
        "Código de vestimenta y horario incluidos",
      ],
    },

    // --- Eventos empresariales ---
    {
      id: "evt-gala-empresarial",
      name: "Invitación para Gala y Evento Empresarial",
      category: "eventos-empresariales",
      price: 120,
      oldPrice: 150,
      badge: "Destacado",
      sale: "-20%",
      rating: 5,
      format: "Tarjeta Web Interactiva + Imagen HD",
      delivery: "48 horas",
      image: "img/yuyay/evt-gala.svg",
      description:
        "Invitación digital moderna para conferencias, cenas de gala, aniversarios institucionales e inauguraciones.",
      features: [
        "Ubicación interactiva en Google Maps",
        "Confirmación de asistencia (RSVP)",
        "Identidad visual adaptable a tu empresa",
      ],
    },
    {
      id: "evt-inauguracion",
      name: "Invitación de Inauguración / Lanzamiento",
      category: "eventos-empresariales",
      price: 90,
      oldPrice: 110,
      badge: "",
      sale: "-18%",
      rating: 4,
      format: "Imagen HD + Historia para Instagram/WhatsApp",
      delivery: "24 a 48 horas",
      image: "img/yuyay/evt-inauguracion.svg",
      description:
        "Ideal para aperturas de tiendas, lanzamientos de productos, ferias o charlas abiertas.",
      features: [
        "Adaptación en formato post e historia",
        "Botón de registro o confirmación",
        "Personalización con tu logotipo",
      ],
    },

    // --- Catálogos digitales ---
    {
      id: "cat-emprendedor-basico",
      name: "Catálogo Digital por Categorías",
      category: "catalogos-digitales",
      price: 250,
      oldPrice: 320,
      badge: "Destacado",
      sale: "-22%",
      rating: 5,
      format: "Catálogo Web Interactivo",
      delivery: "3 a 5 días",
      image: "img/yuyay/cat-web.svg",
      description:
        "Catálogo web adaptable a celular y computadora con categorías ampliables, buscador y pedido directo por WhatsApp.",
      features: [
        "Organizado por categorías ilimitadas",
        "Búsqueda rápida y filtros",
        "Colores y logotipo de tu empresa",
      ],
    },
    {
      id: "cat-pdf-interactivo",
      name: "Catálogo PDF Interactivo",
      category: "catalogos-digitales",
      price: 160,
      oldPrice: 0,
      badge: "Nuevo",
      sale: "",
      rating: 5,
      format: "PDF con enlaces clicables",
      delivery: "2 a 4 días",
      image: "img/yuyay/cat-pdf.svg",
      description:
        "Catálogo liviano para enviar por WhatsApp con índice interactivo y botones que llevan directo a tu contacto.",
      features: [
        "Índice clicable por categorías",
        "Diseño limpio y moderno",
        "Botones directos a WhatsApp y redes",
      ],
    },
  ],
};
