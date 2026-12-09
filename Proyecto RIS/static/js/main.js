/**
 * ============================================================================
 * LÓGICA DE INTERFAZ — RIS (Reciclabe Intelligence System)
 * ============================================================================
 * Controla:
 * 1. Vinculación dinámica del botón del escáner en GitHub (ESCANER_URL).
 * 2. Menú lateral deslizable (sidebar) con transiciones accesibles.
 * 3. Ventanas emergentes (pop-ups/modales) con animación suave.
 * 4. Consumo de la API Python (/api/estado y /api/categorias).
 * 5. Animaciones de aparición progresiva al desplazarse por la página.
 */

// Reemplazar por el enlace del repositorio o escáner de GitHub
const ESCANER_URL = "";

/**
 * Catálogo de respaldo por si la página se abre sin el servidor Flask activo.
 * Cuando Flask está en ejecución, los datos se obtienen desde /api/categorias.
 */
const CATEGORIAS_RESPALDO = [
  {
    id: "aprovechables",
    nombre: "Residuos Aprovechables",
    subtitulo: "Plástico PET, cartón limpio, papel y vidrio",
    indicador: "verde-brillante",
    ejemplos: "Botellas plásticas, envases limpios, hojas de papel, cajas plegadas.",
    accion: "Entregar limpios y secos para maximizar su recuperación industrial.",
  },
  {
    id: "organicos",
    nombre: "Orgánicos Biodegradables",
    subtitulo: "Restos vegetales y materia compostable",
    indicador: "verde-bosque",
    ejemplos: "Cáscaras de fruta, restos de café, podas de jardín y residuos agrícolas.",
    accion: "Canalizar hacia compostaje o aprovechamiento biológico controlado.",
  },
  {
    id: "tecnologicos",
    nombre: "Componentes y Metales",
    subtitulo: "Aluminio, latas y residuos electrónicos ligeros",
    indicador: "dorado",
    ejemplos: "Latas de aluminio, cables en desuso, placas electrónicas pequeñas.",
    accion: "Separar en puntos especializados para evitar contaminación y recuperar metales.",
  },
  {
    id: "no-aprovechables",
    nombre: "No Aprovechables",
    subtitulo: "Materiales con contaminación o mezcla compleja",
    indicador: "gris-oscuro",
    ejemplos: "Servilletas usadas, empaques impregnados de grasa, residuos sanitarios.",
    accion: "Disponer de forma aislada para no contaminar el lote reciclable.",
  },
];

/**
 * Administra la apertura y cierre animado de modales (pop-ups).
 */
class ModalController {
  /**
   * Abre un modal por su identificador CSS aplicando transición de entrada.
   * @param {string} modalId - ID del elemento `.modal-overlay`.
   */
  static abrir(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;

    overlay.hidden = false;
    // Doble rAF para asegurar que el navegador aplique la transición CSS desde opacity 0
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.add("is-visible");
      });
    });
    document.body.style.overflow = "hidden";
  }

  /**
   * Cierra un modal por su identificador aplicando transición de salida.
   * @param {string} modalId - ID del elemento `.modal-overlay`.
   */
  static cerrar(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay || overlay.hidden) return;

    overlay.classList.remove("is-visible");
    const finalizarCierre = () => {
      overlay.hidden = true;
      document.body.style.overflow = "";
    };

    // Espera el fin de la transición de opacidad con respaldo por temporizador
    overlay.addEventListener("transitionend", finalizarCierre, { once: true });
    setTimeout(finalizarCierre, 280);
  }

  /**
   * Inicializa los listeners de cierre (botones, clic fuera y tecla Escape).
   */
  static inicializar() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        if (id) ModalController.cerrar(id);
      });
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
          ModalController.cerrar(overlay.id);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      document.querySelectorAll(".modal-overlay.is-visible").forEach((overlay) => {
        ModalController.cerrar(overlay.id);
      });
    });
  }
}

/**
 * Administra el menú lateral deslizable (sidebar).
 */
class SidebarController {
  constructor() {
    this.sidebar = document.getElementById("sidebar");
    this.backdrop = document.getElementById("sidebar-backdrop");
    this.openBtn = document.getElementById("btn-open-sidebar");
    this.closeBtn = document.getElementById("btn-close-sidebar");
  }

  /** Conecta todos los eventos del menú lateral. */
  inicializar() {
    if (!this.sidebar || !this.backdrop || !this.openBtn) return;

    this.openBtn.addEventListener("click", () => this.abrir());
    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", () => this.cerrar());
    }
    this.backdrop.addEventListener("click", () => this.cerrar());

    document.querySelectorAll("[data-close-sidebar]").forEach((enlace) => {
      enlace.addEventListener("click", () => this.cerrar());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.sidebar.classList.contains("is-open")) {
        this.cerrar();
      }
    });
  }

  /** Despliega el menú lateral con animación suave. */
  abrir() {
    this.backdrop.hidden = false;
    requestAnimationFrame(() => {
      this.backdrop.classList.add("is-visible");
      this.sidebar.classList.add("is-open");
    });
    this.sidebar.setAttribute("aria-hidden", "false");
    this.openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  /** Oculta el menú lateral restaurando el desplazamiento de la página. */
  cerrar() {
    this.sidebar.classList.remove("is-open");
    this.backdrop.classList.remove("is-visible");
    this.sidebar.setAttribute("aria-hidden", "true");
    this.openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";

    setTimeout(() => {
      if (!this.sidebar.classList.contains("is-open")) {
        this.backdrop.hidden = true;
      }
    }, 360);
  }
}

/**
 * Configura todos los botones y enlaces del escáner usando `ESCANER_URL`.
 * Si `ESCANER_URL` está vacío, intercepta el clic para mostrar un aviso claro.
 */
function configurarBotonEscaner() {
  const urlLimpia = ESCANER_URL.trim();
  const enlacesEscaner = document.querySelectorAll('[data-escaner-link="true"]');
  const textoEstado = document.getElementById("scanner-link-status");

  enlacesEscaner.forEach((enlace) => {
    if (urlLimpia) {
      enlace.setAttribute("href", urlLimpia);
      enlace.setAttribute("target", "_blank");
      enlace.setAttribute("rel", "noopener noreferrer");
    } else {
      enlace.setAttribute("href", "#escaner");
      enlace.addEventListener("click", (event) => {
        event.preventDefault();
        ModalController.abrir("modal-escaner");
      });
    }
  });

  if (textoEstado) {
    textoEstado.innerHTML = urlLimpia
      ? `Enlace activo: conectado al repositorio del escáner en GitHub.`
      : `Estado del enlace: pendiente de configurar en <code>ESCANER_URL</code>.`;
  }
}

/**
 * Muestra la información detallada de una categoría dentro del modal reutilizable.
 * @param {Object} categoria - Objeto de categoría proveniente de Python o respaldo.
 */
function abrirModalCategoria(categoria) {
  const tagEl = document.getElementById("modal-detalle-tag");
  const titleEl = document.getElementById("modal-detalle-title");
  const bodyEl = document.getElementById("modal-detalle-body");
  const extraEl = document.getElementById("modal-detalle-extra");

  if (!tagEl || !titleEl || !bodyEl || !extraEl) return;

  tagEl.textContent = "Clasificación inteligente RIS";
  titleEl.textContent = categoria.nombre;
  bodyEl.textContent = categoria.subtitulo;

  extraEl.hidden = false;
  extraEl.innerHTML = `
    <p><strong>Ejemplos frecuentes:</strong> ${categoria.ejemplos}</p>
    <p><strong>Acción recomendada:</strong> ${categoria.accion}</p>
  `;

  ModalController.abrir("modal-detalle");
}

/**
 * Configura el botón de propósito del proyecto para abrir el modal informativo.
 */
function configurarModalProposito() {
  const btnInfo = document.getElementById("btn-open-info-modal");
  if (!btnInfo) return;

  btnInfo.addEventListener("click", () => {
    const tagEl = document.getElementById("modal-detalle-tag");
    const titleEl = document.getElementById("modal-detalle-title");
    const bodyEl = document.getElementById("modal-detalle-body");
    const extraEl = document.getElementById("modal-detalle-extra");

    if (tagEl) tagEl.textContent = "Identidad y propósito";
    if (titleEl) titleEl.textContent = "Propósito de Reciclabe Intelligence System";
    if (bodyEl) {
      bodyEl.textContent =
        "RIS combina diseño claro e inteligencia aplicada para reducir errores en la separación de residuos. El escáner alojado en GitHub permite identificar materiales en segundos y guiar su disposición correcta.";
    }
    if (extraEl) {
      extraEl.hidden = false;
      extraEl.innerHTML = `
        <p><strong>Identidad visual:</strong> Hoja verde, circuito dorado, nodos de conexión y arco evolutivo verde-amarillo-gris.</p>
        <p><strong>Arquitectura:</strong> Interfaz web minimalista respaldada por servidor ligero en Python (Flask).</p>
      `;
    }

    ModalController.abrir("modal-detalle");
  });
}

/**
 * Renderiza las tarjetas de categorías en la sección correspondiente.
 * @param {Array<Object>} categorias - Lista de categorías a dibujar.
 */
function renderizarCategorias(categorias) {
  const contenedor = document.getElementById("categories-grid");
  if (!contenedor) return;

  contenedor.innerHTML = "";
  categorias.forEach((categoria) => {
    const tarjeta = document.createElement("button");
    tarjeta.type = "button";
    tarjeta.className = "category-card reveal is-revealed";
    tarjeta.innerHTML = `
      <span class="category-badge">
        <span class="category-dot" data-color="${categoria.indicador}"></span>
        <span>Categoría RIS</span>
      </span>
      <h3>${categoria.nombre}</h3>
      <p>${categoria.subtitulo}</p>
      <span class="category-more">Ver ficha técnica</span>
    `;
    tarjeta.addEventListener("click", () => abrirModalCategoria(categoria));
    contenedor.appendChild(tarjeta);
  });
}

/**
 * Consulta los endpoints del servidor Python (Flask) para verificar estado
 * y cargar las categorías dinámicamente.
 */
async function sincronizarConBackend() {
  const pill = document.getElementById("backend-status-pill");
  const statusText = document.getElementById("backend-status-text");

  try {
    const [resEstado, resCategorias] = await Promise.all([
      fetch("/api/estado"),
      fetch("/api/categorias"),
    ]);

    if (resEstado.ok && pill && statusText) {
      const datosEstado = await resEstado.json();
      pill.classList.add("is-online");
      statusText.textContent =
        datosEstado.estado === "activo"
          ? "Servidor Python (Flask) activo"
          : "Servidor en espera";
    }

    if (resCategorias.ok) {
      const datosCategorias = await resCategorias.json();
      renderizarCategorias(datosCategorias.categorias || CATEGORIAS_RESPALDO);
      return;
    }
  } catch {
    if (statusText) {
      statusText.textContent = "Modo estático (sin servidor Flask)";
    }
  }

  renderizarCategorias(CATEGORIAS_RESPALDO);
}

/**
 * Inicializa las animaciones de aparición progresiva y sombra del encabezado.
 */
function inicializarEfectosScroll() {
  const topbar = document.getElementById("topbar");
  const actualizarSombra = () => {
    if (!topbar) return;
    topbar.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", actualizarSombra, { passive: true });
  actualizarSombra();

  const elementos = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("is-revealed");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elementos.forEach((el) => observador.observe(el));
}

/**
 * Punto de entrada principal al cargar el DOM.
 */
document.addEventListener("DOMContentLoaded", () => {
  ModalController.inicializar();

  const sidebar = new SidebarController();
  sidebar.inicializar();

  configurarBotonEscaner();
  configurarModalProposito();
  inicializarEfectosScroll();
  sincronizarConBackend();
});
