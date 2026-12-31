// animations.js — animaciones al hacer scroll hacia ABAJO y hacia ARRIBA. Sin librerías.
// Cada bloque se anima al entrar en pantalla y se reinicia al salir: al bajar entra desde abajo, al subir entra desde arriba.
//   data-reveal="fade-up | fade-left | fade-right | scale | image | image-x | text"
//   data-reveal-group="fade-up" data-stagger="80"   anima a los hijos en cascada (al subir, en orden inverso)
//   data-parallax="0.1"                              movimiento sutil en ambos sentidos
// Sin JavaScript o con "reducir movimiento", todo se ve desde el inicio.
export function initAnimations() {
  const root = document.documentElement;
  document.querySelectorAll("[data-reveal-group]").forEach((group) => {
    const step = Number(group.dataset.stagger || 80), hijos = [...group.children];
    hijos.forEach((el, i) => {
      if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", group.dataset.revealGroup || "fade-up");
      el.style.setProperty("--reveal-delay", `${Math.min(i, 8) * step}ms`);
      el.style.setProperty("--reveal-delay-up", `${Math.min(hijos.length - 1 - i, 8) * step}ms`);
    });
  });

  const items = [...document.querySelectorAll("[data-reveal]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-visible")); return; }

  const enPantalla = new Set();
  const mostrar = (el) => el.classList.add("is-visible");
  // Entrar y salir se miden aparte: con un solo límite, el bloque parpadea al quedarse justo en el borde.
  const entra = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mostrar(e.target); }), { rootMargin: "-6% 0px -10% 0px" });
  const sale = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { enPantalla.add(e.target); pedir(); return; }
    enPantalla.delete(e.target);
    e.target.classList.remove("is-visible");
    e.target.classList.toggle("from-top", e.boundingClientRect.top < 0);
  }), { rootMargin: "40px 0px" });
  items.forEach((el) => { sale.observe(el); entra.observe(el); });

  const par = [...document.querySelectorAll("[data-parallax]")];
  let pendiente = false;
  const cuadro = () => {
    pendiente = false;
    const alto = innerHeight, max = root.scrollHeight - alto;
    // En los extremos de la página un bloque puede no llegar nunca al límite de entrada (p. ej. el pie)
    if (scrollY <= 2 || scrollY >= max - 2) enPantalla.forEach(mostrar);
    par.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > alto + 100) return;
      el.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - alto / 2) * Number(el.dataset.parallax || 0.1)).toFixed(1)}px, 0)`;
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  addEventListener("load", pedir);
  document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-reveal]"); if (el) mostrar(el); });
  setTimeout(pedir, 150);
}
