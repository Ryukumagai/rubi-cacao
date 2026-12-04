document.addEventListener("DOMContentLoaded", () => {
  const slides = document.querySelectorAll("#pedidos-especiales .bg-slide");
  if (slides.length < 2) return;

  let currentIndex = 0;
  const intervalTime = 4500; // Cambia cada 4.5 segundos

  setInterval(() => {
    slides[currentIndex].classList.remove("active");
    currentIndex = (currentIndex + 1) % slides.length;
    slides[currentIndex].classList.add("active");
  }, intervalTime);
});
