import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05;
const env = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture;
const V2 = (x, y) => new T.Vector2(x, y), S = Math.sin, PI = Math.PI;
const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: .7, clearcoatRoughness: .15, ...o });
const VERDE = '#1fae55', BLANCO = '#fbf8f0', NARANJA = '#f0701a', ROJO = '#e0322f', ROSA = '#f0608e';
const malla = (g, m) => new T.Mesh(g, m);
function escena() {
  const s = new T.Scene(); s.environment = env; s.environmentIntensity = .75;
  const k = new T.DirectionalLight('#fff4e4', 2.3); k.position.set(-3, 5, 5); s.add(k);
  const b = new T.DirectionalLight('#cfeaff', .9); b.position.set(4, 1, -3); s.add(b); return s;
}
// medidas del frasco y la cápsula del modelo "Caja, blíster y frasco"
function capsula(e = 1) {
  const g = new T.Group(), r = 3.5, l = 4.5;
  const media = (rr, ll) => { const p = [V2(0, -ll - rr)]; for (let i = 1; i <= 16; i++) { const a = -PI / 2 + i / 16 * PI / 2; p.push(V2(Math.cos(a) * rr, -ll + S(a) * rr)); } p.push(V2(rr, 0)); return new T.LatheGeometry(p, 40); };
  const v = malla(media(r * 1.05, l), mat(VERDE)), b = malla(media(r, l), mat(BLANCO)); b.rotation.z = PI;
  const borde = malla(new T.TorusGeometry(r * 1.02, .14, 10, 40), mat(VERDE)); borde.rotation.x = PI / 2;
  g.add(v, b, borde); g.scale.setScalar(e); return g;
}
function corazon(prof, bisel, mt) {
  const h = new T.Shape(); h.moveTo(0, -10); h.bezierCurveTo(-3, -7, -11, -2, -11, 4); h.bezierCurveTo(-11, 9, -7.5, 11, -5, 11); h.bezierCurveTo(-2.4, 11, -.8, 9.2, 0, 7.2);
  h.bezierCurveTo(.8, 9.2, 2.4, 11, 5, 11); h.bezierCurveTo(7.5, 11, 11, 9, 11, 4); h.bezierCurveTo(11, -2, 3, -7, 0, -10);
  const g = new T.ExtrudeGeometry(h, { depth: prof, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel * .8, bevelSegments: 12, curveSegments: 32 }); g.center(); g.computeVertexNormals(); return malla(g, mt);
}
const ORTO = (w, h, cx = 0, cy = 0) => { const c = new T.OrthographicCamera(cx - w / 2, cx + w / 2, cy + h / 2, cy - h / 2, -300, 600); return c; };

const P = {};
P.medicamentos = () => { const s = escena(), g = new T.Group(), c = capsula(1.42); c.rotation.z = -PI / 4; g.add(c);
  const t = malla(new T.LatheGeometry([V2(0, -1.5), V2(3.6, -1.5), V2(4.3, -1), V2(4.5, 0), V2(4.3, 1), V2(3.6, 1.5), V2(0, 1.5)], 48), mat(BLANCO, { roughness: .5, clearcoat: .2 })); t.position.set(7.2, -7, 3); s.add(g, t);
  const cam = ORTO(27, 27); return { s, cam, f: p => { g.rotation.y = .62 * S(p * 2 * PI); g.position.set(-1.2, 1.6 + .7 * S(p * 2 * PI + 1), 0); c.rotation.x = .25 * S(p * 2 * PI + .8); t.rotation.set(1.05 + .16 * S(p * 2 * PI + 2), 0, .2 * S(p * 2 * PI + 2)); } }; };
P.dermocosmetica = () => { const s = escena(), g = new T.Group(), v = mat(BLANCO), n = mat(NARANJA);
  const pote = malla(new T.LatheGeometry([V2(0, -8), V2(8.2, -8), V2(9.2, -7.6), V2(9.8, -6.6), V2(9.8, 2.2), V2(9.2, 3.2), V2(8, 3.4), V2(8, 5), V2(0, 5)], 72), v);
  const tapa = new T.Group(), tt = malla(new T.LatheGeometry([V2(0, 0), V2(9.6, 0), V2(10.1, .5), V2(10.1, 4.6), V2(9.5, 5.4), V2(0, 5.6)], 72), n); tapa.add(tt);
  for (let i = 0; i < 40; i++) { const e = malla(new T.CapsuleGeometry(.22, 3, 4, 8), n), a = i / 40 * 2 * PI; e.position.set(Math.cos(a) * 10.1, 2.5, S(a) * 10.1); tapa.add(e); }
  const h = corazon(1, .6, mat(ROSA)); h.scale.setScalar(.36); h.position.set(0, -2.4, 9.9); g.add(pote, tapa, h); s.add(g);
  const cam = ORTO(27, 27, 0, 0); g.rotation.order = 'XYZ'; return { s, cam, f: p => { const u = Math.max(0, S(p * 2 * PI)); g.rotation.set(.34, .5 * S(p * 2 * PI + PI / 2), 0); g.position.y = -.9; tapa.position.y = 3.8 + 2.3 * u * u; tapa.rotation.set(0, 1.2 * u * u, -.13 * u * u); } }; };
P.presion = () => { const s = escena(), h = corazon(3.2, 3, mat(ROJO, { roughness: .2, clearcoat: 1 })); const g = new T.Group(); g.add(h);
  const pts = [[-8.6, 1], [-4.6, 1], [-3, 4.6], [-.4, -4.4], [1.8, 3.6], [3.2, 1], [8.6, 1]].map(a => new T.Vector3(a[0], a[1], 4.9)), c = new T.CurvePath(); for (let i = 1; i < pts.length; i++) c.add(new T.LineCurve3(pts[i - 1], pts[i]));
  const w = mat('#ffffff', { roughness: .4 }); for (let i = 1; i < pts.length; i++) g.add(malla(new T.TubeGeometry(new T.LineCurve3(pts[i - 1], pts[i]), 1, .62, 14), w)); pts.forEach(q => { const e = malla(new T.SphereGeometry(.62, 16, 12), w); e.position.copy(q); g.add(e); });
  s.add(g); const cam = ORTO(32.5, 32.5, 0, .2), lat = (p, a) => Math.exp(-(((p - a) / .055) ** 2)); return { s, cam, f: p => { g.scale.setScalar(1 + .11 * lat(p, .18) + .07 * lat(p, .36)); g.rotation.set(.08, .42 * S(p * 2 * PI), 0); } }; };
P.carga = () => { const s = escena(), H = 66, d = 22, cu = 15.5;
  const perfil = []; const arco = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; perfil.push(V2(cx + Math.cos(a) * r, cy + S(a) * r)); } };
  perfil.push(V2(0, 0)); arco(d - 3, 3, 3, -PI / 2, 0); arco(d - 7, H - 7, 7, 0, PI / 2); perfil.push(V2(cu, H), V2(cu, H + 9)); arco(cu, H + 10, 1.2, -PI / 2, PI / 2);
  const vidrio = o => new T.MeshPhysicalMaterial({ color: '#c26a1c', roughness: .08, clearcoat: 1, transparent: true, depthWrite: false, ...o }), geo = new T.LatheGeometry(perfil, 80);
  const atras = malla(geo, vidrio({ side: T.BackSide, opacity: .34 })), frente = malla(geo, vidrio({ side: T.FrontSide, opacity: .3 })); atras.renderOrder = 0; frente.renderOrder = 5;
  const luz = malla(new T.CylinderGeometry(d + .3, d + .3, 44, 24, 1, true, -.95, .2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthWrite: false })); luz.position.y = 33; luz.renderOrder = 6;
  const g = new T.Group(); g.add(atras, frente, luz); s.add(g);
  const cs = []; for (let c = 0; c < 5; c++) for (let j = 0; j < 3; j++) { const q = capsula(1.55), a = c * 1.15 + .3, off = (j - 1) * 11.4; q.userData = { x: Math.cos(a + PI / 2) * off, z: S(a + PI / 2) * off, y: 6.6 + c * 10.6 + (j === 1 ? .6 : 0), q: new T.Quaternion().setFromEuler(new T.Euler(0, -a, PI / 2 + (j - 1) * .1)) }; cs.push(q); g.add(q); }
  const cam = ORTO(80, 120, 0, 52); cam.rotation.x = -.16; cam.position.set(0, 0, 0); const pie = new T.Quaternion().setFromEuler(new T.Euler(.3, 0, .15));
  return { s, cam, f: p => { let golpe = 0; const sale = Math.max(0, (p - .86) / .14); cs.forEach((c, i) => { const u = (p - i * .046) / .15, d = c.userData; c.visible = u > 0 && sale < 1; if (!c.visible) return; const e = Math.min(1, u), m = T.MathUtils.smoothstep(e, .55, 1);
        const y = e < .82 ? 118 + (d.y - 118) * (e / .82) ** 2 : d.y + 1.8 * S((e - .82) / .18 * PI); c.position.set(d.x * m, y, d.z * m); c.quaternion.slerpQuaternions(pie, d.q, m); c.scale.setScalar(1.55 * (1 - sale) ** .7 || .001); if (u > .82 && u < 1.2) golpe = S((u - .82) / .38 * PI); });
      g.scale.set(1 + .012 * golpe, 1 - .015 * golpe, 1 + .012 * golpe); } }; };

const caja = (x, y, z, r, m) => malla(new RoundedBoxGeometry(x, y, z, 8, r), m), torno = (p, m) => malla(new T.LatheGeometry(p.map(a => V2(...a)), 72), m), bola = (r, m) => malla(new T.SphereGeometry(r, 40, 28), m);
const pon = (m, x, y, z) => { m.position.set(x, y, z); return m; };
function cruz(t, prof, m) { const a = t / 3, h = new T.Shape(); [[-a / 2, -t / 2], [a / 2, -t / 2], [a / 2, -a / 2], [t / 2, -a / 2], [t / 2, a / 2], [a / 2, a / 2], [a / 2, t / 2], [-a / 2, t / 2], [-a / 2, a / 2], [-t / 2, a / 2], [-t / 2, -a / 2], [-a / 2, -a / 2]].forEach((q, i) => i ? h.lineTo(...q) : h.moveTo(...q));
  const g = new T.ExtrudeGeometry(h, { depth: prof, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 5 }); g.center(); return malla(g, m); }

P.perfumeria = () => { const s = escena(), g = new T.Group(), oro = mat('#e9b13c', { metalness: .2, roughness: .2 });
  g.add(pon(caja(14, 12.5, 7.5, 2.2, mat('#ee5f97', { roughness: .1, clearcoat: 1 })), 0, -4.5, 0), pon(caja(8.6, 5.4, .8, .35, mat(BLANCO)), 0, -4.8, 3.9), pon(malla(new T.CylinderGeometry(2.3, 2.6, 2, 40), oro), 0, 2.6, 0));
  const h = corazon(.6, .4, mat(ROSA)); h.scale.setScalar(.17); g.add(pon(h, 0, -4.8, 4.5));
  const cab = new T.Group(); cab.add(pon(malla(new T.CylinderGeometry(3, 3, 3.6, 48), oro), 0, 0, 0)); const pico = malla(new T.CylinderGeometry(.65, .65, 1.6, 20), mat(BLANCO)); pico.rotation.z = PI / 2; cab.add(pon(pico, -3.4, .3, 0)); g.add(cab);
  const gotas = [...Array(9)].map((_, i) => { const b = bola(.75, mat('#ffffff', { transparent: true, roughness: .5 })); b.userData = { a: (i % 3 - 1) * .34 + S(i * 5) * .12, d: Math.floor(i / 3) * .055 }; g.add(b); return b; }); s.add(g);
  return { s, cam: ORTO(27, 27, -1.2, -.6), f: p => { g.rotation.set(.2, .34 * S(p * 2 * PI), 0); const ap = Math.exp(-(((p - .2) / .06) ** 2)); cab.position.y = 5.1 - .9 * ap;
    gotas.forEach(b => { const u = (p - .2 - b.userData.d) / .38, e = 1 - (1 - Math.max(0, u)) ** 2; b.visible = u > 0 && u < 1; b.position.set(-4.4 - 7 * e, 5.2 + b.userData.a * 9 * e - 1 * e * e, 0); b.scale.setScalar(.5 + 1 * e); b.material.opacity = .95 * (1 - Math.max(0, u)) ** .8; }); } }; };
P.glucosa = () => { const s = escena(), g = new T.Group(), pf = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * PI, r = 7.2 * S(a) * (S(a / 2) ** 1.25); pf.push([Math.max(0, r), 9.6 * Math.cos(a)]); }
  const d = torno(pf.reverse(), mat('#d92332', { roughness: .1, clearcoat: 1 })); g.add(d); const c = caja(6, 6, 6, 1, mat('#fffdf8', { roughness: .75, clearcoat: 0 })); s.add(g, c);
  return { s, cam: ORTO(27, 27), f: p => { const b = S(p * 2 * PI), a = Math.max(0, -b); g.position.set(-2.4, 1.6 + 1.2 * b, 0); g.scale.set(1 + .07 * a, 1 - .08 * a, 1 + .07 * a); c.position.set(7.4, -7.6, 4); c.rotation.set(.5, .7 + .25 * S(p * 2 * PI + 1), 0); } }; };
P.carga_virtual = () => { const s = escena(), g = new T.Group(); g.add(caja(12.6, 22, 2.4, 1.15, mat('#17303a')), pon(caja(10.8, 18.6, .5, .25, mat('#4db8f5', { roughness: .15, emissive: '#2a8fd0', emissiveIntensity: .25 })), 0, .5, 1.15), pon(caja(3, .6, .3, .14, mat('#ffffff')), 0, -9.9, 1.25));
  const bs = [0, 1, 2, 3].map(i => { const b = caja(1.7, 1, .9, .3, mat('#ffffff')); b.position.set(-3.3 + i * 2.2, 0, 1.7); g.add(b); return b; });
  const m = new T.Group(), oro = mat('#f5b82e', { metalness: .2, roughness: .2 }), dis = malla(new T.CylinderGeometry(4.6, 4.6, 1.2, 64), oro), ar = malla(new T.TorusGeometry(4.3, .5, 14, 64), oro); dis.rotation.x = PI / 2; m.add(dis, pon(ar, 0, 0, .5));
  const w = mat('#8a4b06', { roughness: .5 }), ese = new T.CatmullRomCurve3([[1.5, 1.5], [.2, 2.1], [-1.4, 1.3], [0, 0], [1.4, -1.3], [-.2, -2.1], [-1.5, -1.5]].map(a => new T.Vector3(a[0], a[1], .8))); m.add(malla(new T.TubeGeometry(ese, 50, .42, 12), w), pon(malla(new T.CapsuleGeometry(.34, 5, 6, 12), w), 0, 0, .8)); s.add(g, m);
  return { s, cam: ORTO(28, 28, .8, 0), f: p => { g.rotation.set(.06, -.3 + .25 * S(p * 2 * PI), .05); g.position.x = -1.6; const cae = Math.max(0, (p - .88) / .12); bs.forEach((b, i) => { const u = T.MathUtils.smoothstep(p, .08 + i * .12, .2 + i * .12) * (1 - cae), h = 1 + (2.2 + i * 2.6) * u; b.scale.y = h; b.position.y = -4.2 + h / 2; }); m.position.set(6.6, -5.6 + .5 * S(p * 2 * PI), 6); m.rotation.y = .55 * S(p * 2 * PI + 1.2); } }; };
P.masoterapia = () => { const s = escena(), g = new T.Group(), pd = (rx, ry, y, c) => { const b = bola(1, mat(c, { roughness: .42, clearcoat: .35 })); b.scale.set(rx, ry, rx * .8); b.position.y = y; g.add(b); return b; };
  const a = pd(10.4, 3.3, -8.2, '#566873'), b = pd(7.8, 2.9, -2.5, '#7f929c'), c = pd(5.3, 2.3, 2.4, '#a9b8bf'), fl = new T.Group();
  for (const [k, r, t] of [[8, 3.1, .35], [6, 2, .95]]) for (let i = 0; i < k; i++) { const e = new T.Group(), q = bola(1, mat(k > 6 ? '#f27aa5' : '#ffb3cc', { roughness: .4 })); q.scale.set(1.05, .42, 2); q.position.z = r * .72; q.rotation.x = -t; e.add(q); e.rotation.y = i / k * 2 * PI; fl.add(e); }
  fl.add(pon(bola(1, mat('#ffd34d')), 0, 1, 0)); g.add(fl); s.add(g);
  return { s, cam: ORTO(27, 27, 0, -1.4), f: p => { const w = S(p * 2 * PI), v = S(p * 2 * PI - .7); g.rotation.x = .3; b.position.x = .5 * w; b.rotation.z = -.03 * w; c.position.x = .95 * v; c.rotation.z = -.05 * v; fl.position.set(1.15 * v, 5.7 + .3 * w, 0); fl.rotation.set(.12, p * 2 * PI / 8 * 2, -.08 * v); } }; };
P.atencion = () => { const s = escena(), g = new T.Group(), v = mat(BLANCO, { side: T.DoubleSide });
  g.add(torno([[0, -9.6], [5.6, -9.6], [6.2, -9], [5.7, -8.2], [4.6, -7.4], [6.6, -6], [8.6, -3], [9.4, .6], [9.9, 2], [9.7, 2.8], [8.8, 2.8], [8.3, 1], [7.4, -2.4], [5, -5], [0, -5.8]], v)); const cr = cruz(6.4, .7, mat(VERDE)); cr.rotation.x = .2; g.add(pon(cr, 0, -2.4, 8.7));
  const mz = new T.Group(); mz.add(torno([[0, 0], [1.7, .2], [2.5, 1.3], [2.5, 2.6], [1.5, 5], [1.15, 9], [1.3, 13], [1.9, 14.6], [1.7, 16], [0, 16.6]], mat(NARANJA))); g.add(mz); s.add(g);
  return { s, cam: ORTO(29, 29, .4, 1), f: p => { const a = p * 2 * PI; g.rotation.set(.3, .16 * S(a), 0); mz.position.set(2.6 * Math.cos(a), -4.6, 2.2 * S(a)); mz.rotation.set(.1 * S(a), 0, -.42 + .14 * Math.cos(a)); } }; };
P.turno = () => { const s = escena(), g = new T.Group(), pf = [], R0 = 8.4, k = .66; // pin: esfera que termina en punta
  for (let i = 0; i <= 40; i++) { const a = PI / 2 - i / 40 * (PI / 2 + k); pf.push([Math.max(0, Math.cos(a) * R0), S(a) * R0]); }
  const [x1, y1] = pf[pf.length - 1]; for (let i = 1; i <= 24; i++) { const u = i / 24; pf.push([x1 * (1 - u) ** 1.12 + .5 * S(u * PI / 2) * (1 - u ** 6), y1 + (-15.6 - y1) * u]); }
  const cu = torno(pf.reverse(), mat(VERDE, { roughness: .2, clearcoat: 1 })); cu.scale.z = .8; g.add(cu);
  const dis = malla(new T.CylinderGeometry(5.6, 5.6, 1.6, 64), mat(BLANCO)); dis.rotation.x = PI / 2; g.add(pon(dis, 0, .3, 5.6), pon(cruz(6.6, .7, mat(VERDE)), 0, .3, 6.7)); s.add(g);
  return { s, cam: ORTO(30, 30, 0, -2.6), f: p => { const b = Math.abs(S(p * 2 * PI)), a = Math.max(0, 1 - b * 5); g.position.y = 2.6 * b; g.rotation.set(.1, .5 * S(p * 2 * PI), 0); g.scale.set(1 + .05 * a, 1 - .06 * a, 1); g.position.y -= .9 * a; } }; };

window.tira = (nombre, n, w, h, sombra) => { // devuelve una tira horizontal de n cuadros
  const { s, cam, f } = P[nombre](), out = document.createElement('canvas'); out.width = w * n; out.height = h; const x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; R.setSize(w * 2, h * 2);
  for (let i = 0; i < n; i++) { f(i / n); R.render(s, cam); x.save(); x.translate(i * w + w / 2, h * sombra[0]); x.scale(1, sombra[2]); const r = w * sombra[1], g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(60,25,5,.38)'); g.addColorStop(1, 'rgba(60,25,5,0)'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); x.drawImage(R.domElement, i * w, 0, w, h); }
  return out.toDataURL('image/png').slice(22); };
window.listo = true;
