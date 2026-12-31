// landing.js: flechas de los videos y formulario que abre WhatsApp.
const track = document.querySelector("[data-track]");
document.querySelectorAll("[data-move]").forEach((b) => b.addEventListener("click", () => {
  const paso = track.firstElementChild.getBoundingClientRect().width + 18;
  const fin = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
  const dir = Number(b.dataset.move);
  if (dir > 0 && fin) track.scrollTo({ left: 0, behavior: "smooth" });
  else track.scrollBy({ left: dir * paso, behavior: "smooth" });
}));

document.querySelector("[data-form]")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target), v = (k) => String(d.get(k) || "").trim();
  const msg = `Hola, Amanda. Soy ${v("nombre")} y me gustaría agendar una consulta nutricional (${v("modalidad")}).${v("mensaje") ? ` ${v("mensaje")}` : ""}`;
  const enlace = document.querySelector('[data-sheet-href="whatsapp"]').href.split("?")[0];
  const url = window.SITE_DATA?.whatsapp ? window.SITE_DATA.whatsapp(msg) : `${enlace}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener");
});
