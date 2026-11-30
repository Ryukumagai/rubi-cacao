const WHATSAPP = 'https://wa.me/573222130526';

const prices = {
  framore: { 5: 23000, 8: 33000, 10: 39000 },
  doreva: { 5: 27000, 8: 38000, 10: 45000 },
  berrel: { 5: 25000, 8: 35000, 10: 42000 }
};

// Secuencia de fotos por línea
const productGalleries = {
  framore: [
    {
      src: '1000175602.jpg',
      alt: 'Colección Framore Rubí Cacao: caja negra con fresas, frambuesas y moras bañadas en chocolate'
    },
    {
      src: '1000175605.jpg',
      alt: 'Colección Framore Rubí Cacao: frambuesa roja bañada en chocolate oscuro fundido con detalles dorados'
    },
    {
      src: '1000175606.jpg',
      alt: 'Colección Framore Rubí Cacao: fresas, frambuesas y moras con chocolate blanco y oscuro y copos dorados'
    },
    {
      src: '1000175607.jpg',
      alt: 'Colección Framore Rubí Cacao: frutos con chocolate junto a pizarra y campana de cristal con borde dorado'
    }
  ]
};

const money = (n) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(n);

const openWhatsAppQuote = (lineLabel) => {
  const key = lineLabel.toLowerCase();
  const select = document.querySelector(`[data-line-select="${key}"]`);
  const size = select ? select.value : '5';
  const price = prices[key]?.[size] ?? 0;
  const message = `Hola Rubí Cacao, quiero cotizar la línea ${lineLabel.toUpperCase()}, presentación de ${size} unidades (precio de referencia ${money(price)}). Mi empresa es: ____. Cantidad de cajas: ____. Ocasión: ____. Fecha requerida: ____. ¿Me comparten disponibilidad, opciones de empaque y valor para mi pedido?`;
  window.open(`${WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
};

document.querySelectorAll('[data-line-select]').forEach((select) => {
  select.addEventListener('change', () => {
    const line = select.dataset.lineSelect;
    const priceEl = document.querySelector(`[data-price="${line}"]`);
    if (priceEl && prices[line]?.[select.value]) {
      priceEl.textContent = money(prices[line][select.value]);
    }
  });
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((b) => {
      b.classList.toggle('active', b === button);
    });
    const filter = button.dataset.filter;
    document.querySelectorAll('.product-card').forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.line !== filter;
    });
  });
});

document.querySelectorAll('[data-order]').forEach((button) => {
  button.addEventListener('click', () => {
    openWhatsAppQuote(button.dataset.order);
  });
});

// Visor ampliado (lightbox)
const lightbox = document.querySelector('#photo-lightbox');
const lightboxImg = lightbox?.querySelector('.lightbox-img');
const lightboxCaption = lightbox?.querySelector('.lightbox-caption');
const lightboxCounter = lightbox?.querySelector('.lightbox-counter');
const lightboxPrev = lightbox?.querySelector('.lightbox-prev');
const lightboxNext = lightbox?.querySelector('.lightbox-next');
const lightboxQuote = lightbox?.querySelector('.lightbox-quote');

let activeLightboxLine = null;
let activeLightboxIndex = 0;

const renderLightbox = () => {
  if (!activeLightboxLine || !lightboxImg) return;
  const photos = productGalleries[activeLightboxLine] || [];
  if (!photos.length) return;
  activeLightboxIndex = (activeLightboxIndex + photos.length) % photos.length;
  const item = photos[activeLightboxIndex];
  lightboxImg.src = item.src;
  lightboxImg.alt = item.alt;
  if (lightboxCaption) lightboxCaption.textContent = item.alt;
  if (lightboxCounter) lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${photos.length}`;
  const hideNav = photos.length <= 1;
  if (lightboxPrev) lightboxPrev.hidden = hideNav;
  if (lightboxNext) lightboxNext.hidden = hideNav;
};

const openLightbox = (line, index) => {
  const photos = productGalleries[line] || [];
  if (!photos.length || !lightbox) return;
  activeLightboxLine = line;
  activeLightboxIndex = index;
  renderLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
};

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = '';
  activeLightboxLine = null;
};

lightbox?.querySelectorAll('[data-lightbox-close]').forEach((el) => {
  el.addEventListener('click', closeLightbox);
});

lightboxPrev?.addEventListener('click', () => {
  activeLightboxIndex -= 1;
  renderLightbox();
});

lightboxNext?.addEventListener('click', () => {
  activeLightboxIndex += 1;
  renderLightbox();
});

lightboxQuote?.addEventListener('click', () => {
  if (activeLightboxLine) {
    openWhatsAppQuote(activeLightboxLine);
  }
});

document.addEventListener('keydown', (event) => {
  if (!lightbox || lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') {
    activeLightboxIndex -= 1;
    renderLightbox();
  }
  if (event.key === 'ArrowRight') {
    activeLightboxIndex += 1;
    renderLightbox();
  }
});

// Secuencia de imágenes por tarjeta de producto (auto, botones, puntos y swipe)
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('[data-carousel]').forEach((container) => {
  const line = container.dataset.carousel;
  const photos = productGalleries[line] || [];
  const img = container.querySelector('.carousel-img');
  const prevBtn = container.querySelector('.carousel-btn.prev');
  const nextBtn = container.querySelector('.carousel-btn.next');
  const dotsWrap = container.querySelector('.carousel-dots');
  const counterEl = container.querySelector('.carousel-counter');

  if (!img || photos.length === 0) return;

  let current = 0;
  let autoTimer = null;
  let touchStartX = null;

  const updateCounter = () => {
    if (counterEl) {
      counterEl.hidden = photos.length <= 1;
      counterEl.textContent = `${current + 1} / ${photos.length}`;
    }
  };

  const renderDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    if (photos.length <= 1) {
      dotsWrap.hidden = true;
      return;
    }
    dotsWrap.hidden = false;

    photos.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `carousel-dot${idx === current ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Ver foto ${idx + 1} de ${line}`);
      dot.addEventListener('click', (event) => {
        event.stopPropagation();
        goTo(idx);
        restartAuto();
      });
      dotsWrap.appendChild(dot);
    });
  };

  const goTo = (index) => {
    current = (index + photos.length) % photos.length;
    const item = photos[current];
    img.classList.add('is-fading');
    window.setTimeout(() => {
      img.src = item.src;
      img.alt = item.alt;
      img.classList.remove('is-fading');
    }, 150);
    updateCounter();
    renderDots();
  };

  const startAuto = () => {
    window.clearInterval(autoTimer);
    if (!prefersReducedMotion && photos.length > 1) {
      autoTimer = window.setInterval(() => goTo(current + 1), 3800);
    }
  };

  const restartAuto = () => {
    window.clearInterval(autoTimer);
    startAuto();
  };

  if (photos.length <= 1) {
    if (prevBtn) prevBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
  } else {
    prevBtn?.addEventListener('click', (event) => {
      event.stopPropagation();
      goTo(current - 1);
      restartAuto();
    });
    nextBtn?.addEventListener('click', (event) => {
      event.stopPropagation();
      goTo(current + 1);
      restartAuto();
    });
  }

  img.addEventListener('click', () => {
    window.clearInterval(autoTimer);
    openLightbox(line, current);
  });

  container.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0]?.clientX ?? null;
    window.clearInterval(autoTimer);
  }, { passive: true });

  container.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX;
    const deltaX = touchEndX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) > 40 && photos.length > 1) {
      if (deltaX < 0) goTo(current + 1);
      else goTo(current - 1);
    }
    startAuto();
  }, { passive: true });

  container.addEventListener('mouseenter', () => window.clearInterval(autoTimer));
  container.addEventListener('mouseleave', startAuto);

  updateCounter();
  renderDots();
  startAuto();
});

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

toggle?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  toggle.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.main-nav a').forEach((a) => {
  a.addEventListener('click', () => {
    nav?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Pantalla de bienvenida con cierre automático o manual
const intro = document.querySelector('#intro-screen');
let introTimer;

const closeIntro = () => {
  if (!intro || intro.classList.contains('is-leaving')) return;
  window.clearTimeout(introTimer);
  intro.classList.add('is-leaving');
  window.setTimeout(() => intro.remove(), 1200);
};

introTimer = window.setTimeout(closeIntro, 4500);
document.querySelector('#intro-skip')?.addEventListener('click', closeIntro);
document.querySelector('#intro-enter')?.addEventListener('click', closeIntro);
