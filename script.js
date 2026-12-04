const WHATSAPP = "https://wa.me/573222130526";

const prices = {
  framore: { 5: 23000, 8: 33000, 12: 45000 },
  doreva:  { 5: 27000, 8: 37000, 12: 52000 },
  berrel:  { 5: 25000, 8: 35000, 12: 48000 }
};

const galleries = {
  framore: [
    { src: "framore-1.jpg", caption: "Framore — Selección artesanal con baño dorado" },
    { src: "framore-2.jpg", caption: "Framore — Frutos frescos y chocolate oscuro" },
    { src: "framore-3.jpg", caption: "Framore — Presentación de lujo en caja" },
    { src: "framore-4.jpg", caption: "Framore — Detalle de acabado en cacao" }
  ],
  doreva: [
    { src: "doreva-1.jpg", caption: "Doreva — Reserva de cacao y destellos dorados" },
    { src: "doreva-2.jpg", caption: "Doreva — Acabado de alta gala" },
    { src: "doreva-3.jpg", caption: "Doreva — Selección exclusiva" },
    { src: "doreva-4.jpg", caption: "Doreva — Detalle interior" }
  ],
  berrel: [
    { src: "berrel-1.jpg", caption: "Berrel — Frutos en chocolate con decoraciones de autor" },
    { src: "berrel-2.jpg", caption: "Berrel — Lustre metálico" },
    { src: "berrel-3.jpg", caption: "Berrel — Presentación creativa" },
    { src: "berrel-4.jpg", caption: "Berrel — Detalle de texturas" }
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

/* Pantalla de bienvenida automática con transición entre imágenes */
function initIntroScreen() {
  const screen = document.getElementById("intro-screen");
  if (!screen) return;

  const slide1 = document.getElementById("intro-slide-1");
  const slide2 = document.getElementById("intro-slide-2");

  setTimeout(() => {
    if (slide1) slide1.classList.remove("is-active");
    if (slide2) slide2.classList.add("is-active");
  }, 1600);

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

/* Menú de navegación móvil */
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

/* Gestión de carruseles y botones individuales de cantidad */
const carouselStates = {};

function initCarouselsAndQuantityButtons() {
  document.querySelectorAll(".product-card").forEach((card) => {
    const line = card.dataset.line;
    const photos = galleries[line] || [];
    const priceEl = card.querySelector("[data-price]");
    const orderBtn = card.querySelector("[data-order]");
    const qtyGroup = card.querySelector(`[data-line-qty="${line}"]`);
    const qtyButtons = qtyGroup ? qtyGroup.querySelectorAll(".qty-btn") : [];

    let currentQty = 5;

    const updatePrice = () => {
      if (!priceEl) return;
      const linePrices = prices[line] || {};
      const amount = linePrices[currentQty] || 0;
      priceEl.textContent = formatCOP(amount);
    };

    qtyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        qtyButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentQty = Number(btn.dataset.qty) || 5;
        updatePrice();
      });
    });

    if (orderBtn) {
      orderBtn.addEventListener("click", () => {
        const linePrices = prices[line] || {};
        const amount = linePrices[currentQty] || 0;
        const url = buildWhatsAppURL(line, currentQty, amount);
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
          setSlide(line, idx);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function setSlide(targetLine, newIndex) {
      const linePhotos = carouselStates[targetLine]?.photos || [];
      const total = linePhotos.length;
      if (total === 0) return;
      const target = ((newIndex % total) + total) % total;
      carouselStates[targetLine].index = target;

      if (img) {
        img.classList.add("is-fading");
        setTimeout(() => {
          img.src = linePhotos[target].src;
          img.alt = linePhotos[target].caption;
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
        setSlide(line, carouselStates[line].index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setSlide(line, carouselStates[line].index + 1);
      });
    }

    if (img) {
      img.addEventListener("click", () => {
        openLightbox(line, carouselStates[line].index);
      });
    }
    
    updatePrice();
  });
}

/* Funcionalidad del visor de imágenes ampliado (Lightbox) */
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
      const activeCard = document.querySelector(`.product-card[data-line="${lightboxLine}"]`);
      const activeBtn = activeCard ? activeCard.querySelector(".qty-btn.active") : null;
      const qty = activeBtn ? Number(activeBtn.dataset.qty) || 5 : 5;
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

/* Activación de la animación en el botón de WhatsApp */
function initWhatsAppPulse() {
  const fab = document.querySelector(".whatsapp-float");
  if (!fab) return;
  fab.classList.add("is-pulsing");
}

/* Actualización automática del año en el pie de página */
function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", () => {
  initIntroScreen();
  initMobileNav();
  initCarouselsAndQuantityButtons();
  initLightbox();
  initWhatsAppPulse();
  initYear();
});
