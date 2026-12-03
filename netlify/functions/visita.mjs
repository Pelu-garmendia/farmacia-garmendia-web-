// netlify/functions/visita.mjs
//
// Contador de visitas propio, sin cookies y sin guardar la IP.
// Recibe un aviso muy chico desde js/contar.js, le suma la ubicación aproximada
// que Netlify deduce de la conexión (context.geo) y lo guarda en Supabase a través
// de la función registrar_visita, que usa la IP solo para armar una huella que
// cambia todos los días y la descarta.
//
// Nunca debe afectar al sitio: ante cualquier problema responde 204 y listo.
// Solo cuenta las visitas del sitio real (no de pruebas ni de vistas previas) y descarta robots.
//
// No necesita variables de entorno: usa la clave pública de Supabase, y la base solo
// permite llamar a registrar_visita (nadie puede leer ni escribir la tabla directamente).

const SUPABASE_URL = "https://qlzwatloykyugyptxbvb.supabase.co";
const ANON_KEY = "sb_publishable_KMW3N1ZQtAbVEwxuBA-Jgw_YrPBkL4m";
const SITIO = "farmagarmendia.netlify.app";

const PAGINAS = new Set(["/", "/tienda", "/farmaclick"]);
const TIPOS = new Set(["vista", "wsp", "mapa", "llamar"]);
const ROBOTS = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http|java\//i;

export function origenDe(ref) {
  if (!ref) return "directo";
  let host;
  try { host = new URL(ref).hostname.toLowerCase(); } catch { return "otro"; }
  if (host === SITIO) return "interno";
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return "google";
  if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(host)) return "whatsapp";
  if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(host)) return "facebook";
  return "otro";
}

export function dispositivoDe(ua) {
  if (/ipad|tablet|android(?!.*mobile)/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "celular";
  return "computadora";
}

export default async (req, context) => {
  const listo = new Response(null, { status: 204 });
  if (req.method !== "POST") return new Response(null, { status: 405 });
  try {
    if ((req.headers.get("origin") || "") !== "https://" + SITIO) return listo;
    const ua = req.headers.get("user-agent") || "";
    if (!ua || ROBOTS.test(ua)) return listo;
    const texto = await req.text();
    if (texto.length > 2000) return listo;
    const b = JSON.parse(texto);
    if (!TIPOS.has(b.t) || !PAGINAS.has(b.p)) return listo;

    const geo = (context && context.geo) || {};
    const cuerpo = {
      p_tipo: b.t,
      p_pagina: b.p,
      p_origen: b.t === "vista" ? origenDe(typeof b.r === "string" ? b.r : "") : "directo",
      p_ciudad: geo.city || null,
      p_provincia: (geo.subdivision && geo.subdivision.name) || null,
      p_pais: (geo.country && geo.country.name) || null,
      p_disp: dispositivoDe(ua),
      p_ip: (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "",
      p_ua: ua,
      p_detalle: typeof b.c === "string" && b.c ? b.c.slice(0, 120) : null,
    };
    await fetch(`${SUPABASE_URL}/rest/v1/rpc/registrar_visita`, {
      method: "POST",
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
  } catch (e) {
    // contar visitas nunca debe afectar al sitio
  }
  return listo;
};
