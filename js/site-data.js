// site-data.js — pone en la página los datos de contacto que el cliente edita en su panel (Google Sheet).
// El HTML ya trae los datos escritos: si el Sheet no responde, la web se ve igual con esos.
// Marcas en el HTML:
//   data-sheet="clave"        escribe el dato como texto
//   data-sheet-href="destino" arma el enlace: whatsapp | llamar | email | maps | instagram | <clave de tipo url>
//   data-sheet-src="maps"     iframe de Google Maps
//   data-sheet-if="clave"     oculta el bloque si el dato está vacío
//   data-sheet-ld             en el <script type="application/ld+json"> del negocio
// Diagnóstico: abre la web con ?debug=1 y aparece un recuadro con el estado de la conexión y la causa.
(function () {
  "use strict";
  const C = window.SITE_CONFIG;
  if (!C) { console.warn("[Panel web] Falta site-config.js antes de site-data.js"); return; }
  const DEBUG = /[?&]debug=1\b/.test(location.search);
  const KEY = "panel-web:" + C.id;           // por sitio: varios clientes comparten usuario.github.io
  let caja;
  function log(...a) {
    if (!DEBUG) return;
    console.log("[Panel web]", ...a);
    if (!caja) {
      caja = document.createElement("pre");
      caja.style.cssText = "position:fixed;z-index:99999;left:12px;right:12px;bottom:12px;max-height:45vh;overflow:auto;margin:0;padding:12px;background:#111;color:#eee;font:12px/1.5 monospace;white-space:pre-wrap;border-radius:8px";
      document.body.append(caja);
    }
    caja.textContent += a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ") + "\n";
  }
  let datos = { ...C.datos };

  const visible = (d) => {
    const m = String(d).match(/^593(9\d|\d)(\d{3})(\d{4})$/);
    return m ? `0${m[1]} ${m[2]} ${m[3]}` : d ? "+" + d : "";
  };
  const https = (u) => (/^https:\/\//i.test(u || "") ? u : "");
  const lugar = () => [datos.direccion, datos.ciudad, datos.pais].filter(Boolean).join(", ");
  const whatsapp = (texto) => (datos.telefono ? `https://wa.me/${datos.telefono}` + (texto ? "?text=" + encodeURIComponent(texto) : "") : "");

  function texto(clave, crudo) {
    const v = datos[clave] || "";
    if (crudo || !v) return v;
    if (C.tipos[clave] === "telefono") return visible(v);
    if (C.tipos[clave] === "usuario") return "@" + v;
    return v;
  }

  function enlace(destino, actual) {
    switch (destino) {
      case "whatsapp": {
        let t = "";
        try { t = new URL(actual, location.href).searchParams.get("text") || ""; } catch { /* sin mensaje */ }
        return whatsapp(t);
      }
      case "llamar": return datos.telefono ? "tel:+" + datos.telefono : "";
      case "email": return datos.email ? "mailto:" + datos.email + ((actual || "").match(/\?.*$/) || [""])[0] : "";
      case "maps": return https(datos.maps_url) || (lugar() ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(lugar()) : "");
      case "instagram": return datos.instagram ? `https://www.instagram.com/${encodeURIComponent(datos.instagram)}/` : "";
      default: return https(datos[destino]);
    }
  }

  const mostrar = (el, si) => { el.hidden = !si; el.style.display = si ? "" : "none"; };

  function jsonld() {
    document.querySelectorAll("script[data-sheet-ld]").forEach((s) => {
      try {
        const j = JSON.parse(s.textContent);
        const n = (j["@graph"] || [j]).find((x) => x.telephone || x.address || x.email || x.sameAs) || (j["@graph"] || [j])[0];
        if (datos.telefono) n.telephone = "+" + datos.telefono;
        if (datos.email) n.email = datos.email;
        if (datos.direccion || datos.ciudad) {
          n.address = { "@type": "PostalAddress", ...n.address };
          if (datos.direccion) n.address.streetAddress = datos.direccion;
          if (datos.ciudad) n.address.addressLocality = datos.ciudad;
          if (datos.pais) n.address.addressCountry = datos.pais === "Ecuador" ? "EC" : datos.pais;
        }
        if (datos.horario !== C.datos.horario || datos.horario_2 !== C.datos.horario_2) delete n.openingHoursSpecification; // cambió: mejor sin dato que con uno viejo
        const redes = Object.keys(C.tipos).filter((k) => k === "instagram" || (C.tipos[k] === "url" && k !== "maps_url")).map((k) => enlace(k)).filter(Boolean);
        if (redes.length) n.sameAs = redes;
        s.textContent = JSON.stringify(j);
      } catch (e) { console.warn("[Panel web] JSON-LD no válido", e); }
    });
  }

  function pintar() {
    document.querySelectorAll("[data-sheet]").forEach((el) => {
      const v = texto(el.dataset.sheet, el.dataset.sheetFmt === "raw");
      if (el.textContent !== v) el.textContent = v;
    });
    document.querySelectorAll("[data-sheet-href]").forEach((a) => {
      const u = enlace(a.dataset.sheetHref, a.getAttribute("href"));
      if (u && a.getAttribute("href") !== u) a.setAttribute("href", u);
      if (!a.hasAttribute("data-sheet-if")) mostrar(a, !!u);
    });
    document.querySelectorAll('[data-sheet-src="maps"]').forEach((f) => {
      const u = lugar() ? `https://www.google.com/maps?q=${encodeURIComponent(lugar())}&output=embed` : "";
      if (u && f.getAttribute("src") !== u) f.setAttribute("src", u);
      mostrar(f, !!u);
    });
    document.querySelectorAll("[data-sheet-if]").forEach((el) => mostrar(el, !!datos[el.dataset.sheetIf]));
    jsonld();
    document.dispatchEvent(new CustomEvent("sitedata", { detail: { ...datos } }));
  }

  /** Solo acepta claves conocidas; un dato obligatorio vacío no borra lo que ya muestra la web. */
  function aplicar(nuevo, origen) {
    const next = { ...datos };
    Object.keys(C.datos).forEach((k) => {
      if (typeof nuevo[k] !== "string") return;
      if (!nuevo[k] && C.requeridos.includes(k)) return;
      next[k] = nuevo[k];
    });
    datos = next;
    pintar();
    log("datos aplicados desde", origen, datos);
  }

  /** Plan B: carga la respuesta como <script>. Sirve cuando el navegador bloquea fetch. */
  function jsonp(url) {
    return new Promise((ok, mal) => {
      const cb = "__panel" + Date.now(), s = document.createElement("script");
      const fin = () => { clearTimeout(t); delete window[cb]; s.remove(); };
      const t = setTimeout(() => { fin(); mal(new Error("sin respuesta")); }, 12000);
      window[cb] = (j) => { fin(); ok(j); };
      s.onerror = () => { fin(); mal(new Error("no carga")); };
      s.src = url + "&callback=" + cb;
      document.head.append(s);
    });
  }

  function causa(e, cuerpo) {
    if (/^\s*</.test(cuerpo || "")) return 'Google devolvió una página en vez de datos: el acceso no es "Cualquier persona" o la URL /exec es de una implementación archivada.';
    if (e.name === "AbortError") return "Apps Script tardó más de 12 segundos.";
    return e.message || String(e);
  }

  async function sincronizar() {
    if (!C.api) { log("sin conexión: pega la URL /exec en site-config.js"); return; }
    const url = C.api + "?api=config&t=" + Date.now() + (DEBUG ? "&nocache=1" : "");
    let j, cuerpo;
    try {
      try {
        // credentials "omit": con varias cuentas de Google abiertas, enviar la sesión rompe la respuesta
        const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 12000);
        try { cuerpo = await (await fetch(url, { signal: ctrl.signal, credentials: "omit", cache: "no-store" })).text(); } finally { clearTimeout(t); }
        j = JSON.parse(cuerpo);
      } catch (e) {
        log("fetch falló:", causa(e, cuerpo), "→ probando plan B");
        try { j = await jsonp(url); } catch { throw new Error(causa(e, cuerpo)); }
      }
      log("Apps Script responde, versión", j.version || "?");
      if (!j.ok || !j.data) throw new Error(j.error || "respuesta sin datos");
      aplicar(j.data, "Google Sheet");
      try { localStorage.setItem(KEY, JSON.stringify(j.data)); } catch { /* sin almacenamiento */ }
    } catch (e) {
      console.warn("[Panel web] No se pudo leer el Google Sheet; la web usa sus datos guardados.", e.message);
      log("ERROR:", e.message);
    }
  }

  // Para formularios: window.open(SITE_DATA.whatsapp(mensaje), "_blank", "noopener")
  window.SITE_DATA = { get datos() { return { ...datos }; }, whatsapp, actualizar: sincronizar };

  let copia = null;
  try { copia = C.api ? JSON.parse(localStorage.getItem(KEY)) : null; } catch { /* sin almacenamiento */ }
  aplicar(copia || {}, copia ? "última copia" : "HTML");
  sincronizar();
})();
