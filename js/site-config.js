// Conexión con el Google Sheet del cliente. Pega en "api" la URL de Apps Script que termina en /exec.
// "datos" son los mismos que están escritos en el HTML (respaldo si el Sheet no responde).
window.SITE_CONFIG = {
  "api": "",
  "id": "amanda-clark",
  "datos": {
    "telefono": "593984941750",
    "direccion": "",
    "ciudad": "Quito",
    "pais": "Ecuador",
    "horario": "",
    "instagram": "nutricionistaamandaclark",
    "facebook": "https://www.facebook.com/nutricionistaclark",
    "tiktok": "https://www.tiktok.com/@amandaareliclarkc",
    "linkedin": "https://www.linkedin.com/in/nutricionistaamandaclark/"
  },
  "tipos": {
    "telefono": "telefono",
    "direccion": "texto",
    "ciudad": "texto",
    "pais": "texto",
    "horario": "texto",
    "instagram": "usuario",
    "facebook": "url",
    "tiktok": "url",
    "linkedin": "url"
  },
  "requeridos": [
    "telefono"
  ]
};
