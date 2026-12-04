document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================
     1. PANTALLA DE BIENVENIDA (INTRO)
     ========================================== */
  const introScreen = document.getElementById("intro-screen");
  const btnEntrarIntro = document.getElementById("btn-entrar-intro");

  const ocultarIntro = () => {
    if (!introScreen) return;
    introScreen.classList.add("is-hidden");
    introScreen.setAttribute("aria-hidden", "true");
  };

  if (btnEntrarIntro) {
    btnEntrarIntro.addEventListener("click", ocultarIntro);
  }

  setTimeout(ocultarIntro, 4500);

  /* ==========================================
     2. CAMBIO DE FONDO EN PEDIDOS ESPECIALES
     ========================================== */
  const slides = document.querySelectorAll("#pedidos-especiales .bg-slide");
  const btnCambiarFondo = document.getElementById("btn-cambiar-fondo");
  let slideIndex = 0;

  const siguienteFondo = () => {
    if (slides.length < 2) return;
    slides[slideIndex].classList.remove("active");
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add("active");
  };

  if (slides.length >= 2) {
    setInterval(siguienteFondo, 4500);
  }

  if (btnCambiarFondo) {
    btnCambiarFondo.addEventListener("click", siguienteFondo);
  }

  /* ==========================================
     3. CATÁLOGO DE LÍNEAS (FRAMORE, DORÉVA, BERREL)
     ========================================== */
  const WHATSAPP_NUMERO = "573000000000";

  const lineasProducto = [
    {
      id: "framore",
      nombre: "Framore",
      etiqueta: "Línea Framore",
      imagen: "framore1.jpg",
      descripcion: "Frutos rojos seleccionados con cobertura artesanal en chocolate blanco y oscuro.",
      precios: {
        5: 38000,
        8: 56000,
        10: 68000
      }
    },
    {
      id: "doreva",
      nombre: "Doréva",
      etiqueta: "Línea Doréva",
      imagen: "doreva-1.jpg",
      descripcion: "Combinación de fresas y frambuesas cubiertas en chocolate con detalles dorados y perlados.",
      precios: {
        5: 40000,
        8: 59000,
        10: 72000
      }
    },
    {
      id: "berrel",
      nombre: "Berrel",
      etiqueta: "Línea Berrel",
      imagen: "berrel-1.jpg",
      descripcion: "Zarzamoras y frambuesas en chocolate blanco y oscuro con maní, perlas y polvos plateado y morado.",
      precios: {
        5: 42000,
        8: 62000,
        10: 76000
      }
    }
  ];

  const catalogoGrid = document.getElementById("catalogo-grid");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const productoSelect = document.getElementById("producto-select");

  const formatoCOP = (valor) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(valor);

  const renderCatalogo = (filtro = "todos") => {
    if (!catalogoGrid) return;
    catalogoGrid.innerHTML = "";

    const filtrados =
      filtro === "todos"
        ? lineasProducto
        : lineasProducto.filter((item) => item.id === filtro);

    filtrados.forEach((producto) => {
      const unidadesDefault = 10;
      const precioInicial = producto.precios[unidadesDefault];

      const card = document.createElement("article");
      card.className = "producto-card";
      card.dataset.selectedUnits = unidadesDefault;

      card.innerHTML = `
        <div>
          <div class="empaque-img-wrap" style="border-radius: 12px; margin-bottom: 14px;">
            <img src="${producto.imagen}" alt="${producto.nombre} Rubí Cacao" />
          </div>
          <div class="producto-top">
            <span class="producto-linea">${producto.etiqueta}</span>
            <span class="producto-precio">${formatoCOP(precioInicial)} COP</span>
          </div>
          <h3>${producto.nombre}</h3>
          <p>${producto.descripcion}</p>
        </div>

        <div>
          <div class="presentaciones-selector" role="group" aria-label="Presentaciones de ${producto.nombre}">
            ${[5, 8, 10]
              .map(
                (u) => `
              <button
                type="button"
                class="unit-btn ${u === unidadesDefault ? "is-selected" : ""}"
                data-units="${u}"
                data-price="${producto.precios[u]}"
              >
                ${u} und.
              </button>
            `
              )
              .join("")}
          </div>

          <button
            type="button"
            class="btn-primario btn-full pedir-linea-btn"
            style="margin-top: 12px;"
            data-nombre="${producto.nombre}"
          >
            Pedir ${producto.nombre} (${unidadesDefault} und.)
          </button>
        </div>
      `;

      card.querySelectorAll(".unit-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          card.querySelectorAll(".unit-btn").forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");

          const unidades = Number(btn.dataset.units);
          const precio = Number(btn.dataset.price);
          card.dataset.selectedUnits = unidades;

          const precioEl = card.querySelector(".producto-precio");
          const pedirBtn = card.querySelector(".pedir-linea-btn");

          if (precioEl) precioEl.textContent = `${formatoCOP(precio)} COP`;
          if (pedirBtn) pedirBtn.textContent = `Pedir ${producto.nombre} (${unidades} und.)`;
        });
      });

      const pedirBtn = card.querySelector(".pedir-linea-btn");
      if (pedirBtn && productoSelect) {
        pedirBtn.addEventListener("click", () => {
          const unidades = Number(card.dataset.selectedUnits || 10);
          const precio = producto.precios[unidades];
          const opcionTexto = `${producto.nombre} (${unidades} unidades) — ${formatoCOP(precio)} COP`;

          const coincide = Array.from(productoSelect.options).find(
            (opt) => opt.value.toLowerCase() === opcionTexto.toLowerCase()
          );

          if (coincide) {
            productoSelect.value = coincide.value;
          } else {
            productoSelect.add(new Option(opcionTexto, opcionTexto, true, true));
          }

          document.getElementById("contacto")?.scrollIntoView({ behavior: "smooth" });
        });
      }

      catalogoGrid.appendChild(card);
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCatalogo(btn.dataset.filter);
    });
  });

  renderCatalogo("todos");

  /* ==========================================
     4. ENVÍO DEL FORMULARIO POR WHATSAPP
     ========================================== */
  const whatsappForm = document.getElementById("whatsapp-form");

  if (whatsappForm) {
    whatsappForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nombre = document.getElementById("cliente-nombre")?.value.trim() || "";
      const producto = document.getElementById("producto-select")?.value || "";
      const empaque = document.getElementById("empaque-select")?.value || "";
      const notas = document.getElementById("notas-pedido")?.value.trim() || "Sin notas adicionales";

      const mensaje = [
        "Hola *Rubí Cacao*, quiero hacer un pedido:",
        `• *Nombre:* ${nombre}`,
        `• *Selección:* ${producto}`,
        `• *Presentación:* ${empaque}`,
        `• *Notas:* ${notas}`
      ].join("\n");

      const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
});
