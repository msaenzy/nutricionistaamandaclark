// main.js — punto de entrada. Inicia navegación y animaciones.
// Las imágenes van en el HTML (scripts/sync-assets.mjs las copia desde config/assets.js al publicar): así no queda una foto vieja en caché.
import { initNavigation } from "./navigation.js";
import { initAnimations } from "./animations.js";
import "./landing.js";

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

initNavigation();
initAnimations();

