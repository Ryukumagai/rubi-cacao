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

/* Pantalla de bienvenida */
function initIntroScreen() {
  const screen = document.getElementById("intro-screen");
  if (!screen) return;

  const enterBtn = document.getElementById("intro-enter");
  const skipBtn = document.getElementById("intro-skip");

  let autoTimer = null;
  let hideTimer = null;

  const dismiss = () => {
    if (screen.classList.contains("is-leaving")) return;
    clearTimeout(autoTimer);
    clearTimeout(hideTimer);
    screen.classList.add("is-leaving");
    screen.setAttribute("aria-hidden", "true");
    hideTimer = setTimeout(() => {
      screen.style.display = "none";
    }, 1050);
  };

  if (enterBtn) enterBtn.addEventListener("click", dismiss);
  if (skipBtn) skipBtn.addEventListener("click", dismiss);

  autoTimer = setTimeout(dismiss, 4500);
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
      nextBtn
