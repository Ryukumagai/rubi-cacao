const WHATSAPP = "https://wa.me/573222130526";

const prices = {
  framore: { 5: 23000, 8: 33000, 10: 39000 },
  doreva:  { 5: 27000, 8: 37000, 10: 44000 },
  berrel:  { 5: 25000, 8: 35000, 10: 41000 }
};

const galleries = {
  framore: [
    { src: "1000175602.jpg", caption: "Framore — Selección artesanal con baño dorado" },
    { src: "framore-2.jpg", caption: "Framore — Frutos frescos y chocolate oscuro" },
    { src: "framore-3.jpg", caption: "Framore — Presentación de lujo en caja" },
    { src: "framore-4.jpg", caption: "Framore — Detalle de acabado en cacao" }
  ],
  doreva: [
    { src: "doreva-1.jpg", caption: "Doreva — Reserva de cacao y destellos dorados" }
  ],
  berrel: [
    { src: "berrel-1.jpg", caption: "Berrel — Frambuesas y moras con lustre púrpura y plata" }
  ]
};

function formatCOP(value) {
  return "$ " + Number(value).toLocaleString("es-CO");
}

function buildWhatsAppURL(line, qty, price) {
  const lineNames = {
    framore: "Framore",
    doreva: "Doreva",
    berrel: "Berrel"
  };
  const label = lineNames[line] || line;
  const text =
    "Hola Rubí Cacao, quiero cotizar la línea " +
    label +
    " en presentación de " +
    qty +
    " unidades (" +
    formatCOP(price) +
    ").";
  return WHATSAPP + "?text=" + encodeURIComponent(text);
}

/* Pantalla de bienvenida automática con transición entre las dos imágenes */
function initIntroScreen() {
  const screen = document.getElementById("intro-screen");
  if (!screen) return;

  const slide1 = document.getElementById("intro-slide-1");
  const slide2 = document.getElementById("intro-slide-2");

  // A los 1.6s hace el cruce suave con zoom de bienvenida-rubi-cacao01.png a bienvenida-rubi-cacao.jpg
  setTimeout(() => {
    if (slide1) slide1.classList.remove("is-active");
    if (slide2) slide2.classList.add("is-active");
  }, 1600);

  // A los 3.8s cierra la bienvenida y entra al catálogo
  const dismiss = () => {
    if (screen.classList.contains("is-leaving")) return;
    screen.classList.add("is-leaving");
    screen.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      screen.style.display = "none";
    }, 950);
  };

  setTimeout(dismiss, 3800);
}

/* Menú móvil */
function initMobileNav() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* Filtros de colección */
function initFilters() {
  const buttons = document.querySelectorAll(".filter");
  const cards = document.querySelectorAll(".product-card");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.line === filter;
        card.hidden = !match;
      });
    });
  });
}

/* Carruseles y selectores de precio */
const carouselStates = {};

function initCarouselsAndPricing() {
  document.querySelectorAll(".product-card").forEach((card) => {
    const line = card.dataset.line;
    const photos = galleries[line] || [];
    const select = card.querySelector("[data-line-select]");
    const priceEl = card.querySelector("[data-price]");
    const orderBtn = card.querySelector("[data-order]");

    const updatePrice = () => {
      if (!select || !priceEl) return;
      const qty = Number(select.value) || 5;
      const linePrices = prices[line] || {};
      const amount = linePrices[qty] || 0;
      priceEl.textContent = formatCOP(amount);
    };

    if (select) {
      select.addEventListener("change", updatePrice);
      updatePrice();
    }

    if (orderBtn && select) {
      orderBtn.addEventListener("click", () => {
        const qty = Number(select.value) || 5;
        const amount = (prices[line] && prices[line][qty]) || 0;
        const url = buildWhatsAppURL(line, qty, amount);
        window.open(url, "_blank", "noopener");
      });
    }

    const carousel = card.querySelector(".carousel");
    if (!carousel || !photos.length) return;

    const img = carousel.querySelector(".carousel-img");
    const prevBtn = carousel.querySelector(".carousel-btn.prev");
    const nextBtn = carousel.querySelector(".carousel-btn.next");
    const counter = carousel.querySelector(".carousel-counter");
    const dotsWrap = carousel.querySelector(".carousel-dots");

    carouselStates[line] = { index: 0, photos };

    const dots = [];
    if (dotsWrap && photos.length > 1) {
      dotsWrap.innerHTML = "";
      photos.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Ver foto " + (idx + 1));
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          setSlide(idx);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function setSlide(newIndex) {
      const total = photos.length;
      const target = ((newIndex % total) + total) % total;
      carouselStates[line].index = target;

      if (img) {
        img.classList.add("is-fading");
        setTimeout(() => {
          img.src = photos[target].src;
          img.alt = photos[target].caption;
          img.classList.remove("is-fading");
        }, 140);
      }

      if (counter) {
        counter.textContent = (target + 1) + " / " + total;
      }

      dots.forEach((d, idx) => d.classList.toggle("active", idx === target));
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setSlide(carouselStates[line].index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setSlide(carouselStates[line].index + 1);
      });
    }

    if (img) {
      img.addEventListener("click", () => {
        openLightbox(line, carouselStates[line].index);
      });
    }
  });
}

/* Lightbox */
let lightboxLine = null;
let lightboxIndex = 0;

function initLightbox() {
  const modal = document.getElementById("photo-lightbox");
  if (!modal) return;

  const img = modal.querySelector(".lightbox-img");
  const caption = modal.querySelector(".lightbox-caption");
  const counter = modal.querySelector(".lightbox-counter");
  const prevBtn = modal.querySelector(".lightbox-prev");
  const nextBtn = modal.querySelector(".lightbox-next");
  const quoteBtn = modal.querySelector(".lightbox-quote");

  function render() {
    const photos = galleries[lightboxLine] || [];
    if (!photos.length) return;
    lightboxIndex = ((lightboxIndex % photos.length) + photos.length) % photos.length;
    const item = photos[lightboxIndex];

    if (img) {
      img.src = item.src;
      img.alt = item.caption;
    }
    if (caption) caption.textContent = item.caption;
    if (counter) counter.textContent = (lightboxIndex + 1) + " / " + photos.length;
  }

  window.openLightbox = function (line, index) {
    lightboxLine = line;
    lightboxIndex = index || 0;
    render();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  modal.querySelectorAll("[data-lightbox-close]").forEach((el) => {
    el.addEventListener("click", close);
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      lightboxIndex -= 1;
      render();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      lightboxIndex += 1;
      render();
    });
  }

  if (quoteBtn) {
    quoteBtn.addEventListener("click", () => {
      const select = document.querySelector('[data-line-select="' + lightboxLine + '"]');
      const qty = select ? Number(select.value) || 5 : 5;
      const amount = (prices[lightboxLine] && prices[lightboxLine][qty]) || 0;
      const url = buildWhatsAppURL(lightboxLine, qty, amount);
      window.open(url, "_blank", "noopener");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") {
      lightboxIndex -= 1;
      render();
    }
    if (e.key === "ArrowRight") {
      lightboxIndex += 1;
      render();
    }
  });
}

/* Pulso del botón flotante de WhatsApp */
function initWhatsAppPulse() {
  const fab = document.querySelector(".whatsapp-float");
  if (!fab) return;
  fab.classList.add("is-pulsing");
}

/* Año en footer */
function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", () => {
  initIntroScreen();
  initMobileNav();
  initFilters();
  initCarouselsAndPricing();
  initLightbox();
  initWhatsAppPulse();
  initYear();
});
