/* =====================================================================
   Turno en el laboratorio – lógica del juego
   Vistas por hash: #inicio #crear #avatar #laboratorio #avance #ranking #admin
   ===================================================================== */
{
const app = document.getElementById('app');
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fechaLarga = iso => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
const fechaCorta = iso => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const barajar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (a, b) => b ? Math.round(100 * a / b) : null;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Índices del contenido ----------
const hashTxt = t => { let h = 5381; for (const c of t) h = (h * 33 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
const SES = Object.fromEntries(SESIONES.map(s => [s.n, s]));
const EST = Object.fromEntries(ESTACIONES.map(e => [e.id, e]));
const CORTO = { hema: 'Hemat.', micro: 'Micro.', quim: 'Quím./Gen.', trans: 'Banco', toma: 'Toma', ia: 'IA', inv: 'Invest.', cal: 'Calidad', pers: 'Personas' };
PREGUNTAS.forEach(p => { p.id = 's' + p.s + '-' + hashTxt(p.q); p.st = SES[p.s].st; });
const PREG = Object.fromEntries(PREGUNTAS.map(p => [p.id, p]));
const POR_EST = id => PREGUNTAS.filter(p => p.st === id);
const MESES = ['Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre'];

const ICONOS = {
  microscopio: '<path d="M6 21h13M9 21v-3h7M10 3h3l1 8h-5zM11.5 11v3M15 9.5a5 5 0 0 1 .5 8.5"/>',
  petri: '<ellipse cx="12" cy="11" rx="9" ry="5"/><path d="M3 11v2c0 2.8 4 5 9 5s9-2.2 9-5v-2"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="12" r="1.5"/><circle cx="15" cy="9" r=".9"/>',
  cubeta: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9"/>',
  bolsa: '<path d="M7 3h10a2 2 0 0 1 2 2v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V5a2 2 0 0 1 2-2zM12 19v3M12 14a2 2 0 0 0 2-2c0-1.3-2-3.5-2-3.5S10 10.7 10 12a2 2 0 0 0 2 2z"/>',
  jeringa: '<path d="M18 2l4 4M20 4l-3 3M17 7l-9 9-3-3 9-9zM5 16l-3 3M11 10l2 2M8.5 12.5l2 2"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>',
  lupa: '<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7.5 10h5M10 7.5v5"/>',
  escudo: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  personas: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 14.5c3 0 5.5 2 5.5 5"/>'
};
const icono = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n]}</svg>`;
const gradilla = (n, llenos, color, clase = '') => `<div class="gradilla ${clase}" style="--tapa:${color}">${Array.from({ length: n }, (_, i) => `<span class="tubo${i < llenos ? ' lleno' : ''}"><i></i></span>`).join('')}</div>`;

// ---------- Estado ----------
let yo = null;          // jugador con sesión
let juego = null;       // ronda en curso
let admin = false;

// ---------- Métricas ----------
const NIVELES = [[0, 'Aprendiz de turno'], [800, 'Analista en formación'], [2000, 'Analista'], [3500, 'Analista sénior'], [5000, 'Referente técnico'], [7000, 'Leyenda Labmédico']];

function resumen(pid) {
  const ps = Store.datos.attempts.filter(a => a.playerId === pid).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const est = {}; let reto = null, retoOk = false, maxRacha = 0, rapidas = 0, fiesta = null, corridas = 0, victorias = 0;
  const resp = {};
  for (const a of ps) {
    if (a.station === 'fiesta') { corridas++; if (a.maxRacha === 1) victorias++; if (!fiesta || a.score > fiesta.score) fiesta = a; }
    else maxRacha = Math.max(maxRacha, a.maxRacha || 0);
    if (a.station === 'fiesta') { /* se suma aparte */ }
    else if (a.station === 'reto') { if (!reto || a.score > reto.score) reto = a; if (a.correct / a.total >= .75) retoOk = true; }
    else { const e = est[a.station] ||= { score: 0, stars: 0, partidas: 0 }; e.score = Math.max(e.score, a.score); e.stars = Math.max(e.stars, a.stars); e.partidas++; }
    for (const r of a.answers || []) {
      const x = resp[r.q] ||= { ok: 0, n: 0, ultimoOk: false, s: r.s };
      x.n++; if (r.ok) x.ok++; x.ultimoOk = r.ok;
      if (r.ok && r.ms < 5000) rapidas++;
    }
  }
  const porEst = {}; let ok = 0, n = 0;
  for (const [q, x] of Object.entries(resp)) { const st = PREG[q]?.st || SES[x.s]?.st; if (!st) continue; const e = porEst[st] ||= { ok: 0, n: 0 }; e.ok += x.ok; e.n += x.n; ok += x.ok; n += x.n; }
  // sesión dominada: al menos 2 preguntas distintas acertadas (o todas si tiene menos)
  const sesiones = {};
  for (const s of SESIONES) {
    const qs = PREGUNTAS.filter(p => p.s === s.n), mj = Object.entries(resp).filter(([q, x]) => !PREG[q] && x.s === s.n && x.ok).length;
    const bien = qs.filter(p => resp[p.id]?.ok).length + mj;
    sesiones[s.n] = bien >= Math.min(2, qs.length) ? 2 : bien > 0 ? 1 : 0;
  }
  const estrellas = Object.values(est).reduce((t, e) => t + e.stars, 0);
  const puntos = Object.values(est).reduce((t, e) => t + e.score, 0) + (reto ? reto.score : 0) + (fiesta ? fiesta.score : 0);
  const dias = new Set(ps.map(a => a.fecha.slice(0, 10))).size;
  const nivelIdx = NIVELES.reduce((k, l, i) => puntos >= l[0] ? i : k, 0);
  return { ps, est, reto, retoOk, fiesta, corridas, victorias, resp, porEst, ok, n, sesiones, estrellas, puntos, dias, maxRacha, rapidas, nivelIdx,
    mesonesConTubo: Object.values(est).filter(e => e.stars > 0).length };
}

function insignias(r) {
  const dom = Object.values(r.sesiones).filter(v => v === 2).length;
  return [
    ['Primer turno', 'Juega tu primera ronda', r.ps.length > 0],
    ['Pulso firme', '5 respuestas correctas seguidas', r.maxRacha >= 5],
    ['Mesón validado', 'Llena los 3 tubos de un mesón', Object.values(r.est).some(e => e.stars === 3)],
    ['Recorrido completo', 'Al menos 1 tubo en los 9 mesones', r.mesonesConTubo === ESTACIONES.length],
    ['Aprobado por el Dr. C', 'Supera el reto final', r.retoOk],
    ['Constancia', 'Juega en 5 días distintos', r.dias >= 5],
    ['Manos rápidas', '10 aciertos en menos de 5 segundos', r.rapidas >= 10],
    ['Año completo', 'Domina 25 sesiones de la escuela', dom >= 25],
    ['A la carrera', 'Juega tu primera Ruta del Conocimiento', r.corridas > 0],
    ['Campeón de la Ruta', 'Gana una partida de la Ruta del Conocimiento', r.victorias > 0]
  ];
}
const sello = (ok, oro) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l5 4 6-1 2 6 6 3-2 6 3 5-5 4v6l-6 2-3 5-6-2-6 2-3-5-6-2v-6l-5-4 3-5-2-6 6-3 2-6 6 1z" fill="${ok ? (oro ? '#f2b632' : '#1aa7d9') : '#c4ced8'}"/><path d="M20 14h8M21 14v14a3 3 0 0 0 6 0V14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M21 22h6v6a3 3 0 0 1-6 0z" fill="#fff"/></svg>`;

// ---------- Utilidades de interfaz ----------
let toastT;
function toast(msg) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3600);
}
function pintarCabecera() {
  const nav = $('#nav'), menu = $('#menu');
  nav.hidden = !yo; menu.hidden = !yo;
  if (yo) $('#chip').innerHTML = avatarSVG(yo.avatar) + `<span>${esc(yo.nombre.split(' ')[0])}</span>`;
  const ruta = location.hash || '#corrida';
  nav.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === ruta) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#modo').textContent = Store.remoto ? 'Progreso guardado en la hoja compartida de la escuela.' : 'Modo local: el progreso se guarda solo en este navegador.';
}
function irA(h) { if (location.hash === h) render(); else location.hash = h; }

// ---------- Router ----------
function render() {
  if (window.Fiesta) Fiesta.detener();
  Musica.tema(null);
  detenerReloj();
  juego = null;
  const r = location.hash || '';
  pintarCabecera();
  window.scrollTo(0, 0);
  if (r === '#admin') return vistaAdmin();
  if (r === '#ranking') return vistaRanking();
  if (r === '#crear') return vistaEditor(true);
  if (!yo) return vistaBienvenida();
  if (r === '#avatar') return vistaEditor(false);
  if (r === '#avance') return vistaAvance();
  if (r === '#laboratorio') return vistaMapa();
  return Fiesta.vista(app);
}

// ---------- Bienvenida ----------
function vistaBienvenida() {
  const nombres = Store.datos.players.map(p => `<option value="${esc(p.nombre)}">`).join('');
  app.innerHTML = `<section class="band piso"><div class="wrap bienv">
    <figure class="afiche"><img src="assets/drc-cuerpo.jpg" alt="El súper Dr. C con bata de Labmédico y un tubo de muestra en la mano" width="720" height="720">
      <figcaption class="globo"><strong>Hola, soy el súper Dr. C</strong>Te reto a recorrer la Ruta del Conocimiento: dado, casillas, duelos y minijuegos con todo lo que vimos en la escuela este año.</figcaption></figure>
    <div class="panel">
      <h1>Ruta del Conocimiento</h1>
      <p class="lema">Escuela de Formación Labmédico 2026</p>
      <p>El juego de la Escuela de Formación en Laboratorio 2026. Juega solo o en grupo, gana sellos de calidad y entrena en los ${ESTACIONES.length} mesones.</p>
      <div class="tabs" role="tablist"><button role="tab" id="t-entrar" aria-selected="true" aria-controls="p-entrar">Entrar</button><button role="tab" id="t-nuevo" aria-selected="false" aria-controls="p-nuevo">Soy nuevo</button></div>
      <form id="p-entrar" role="tabpanel" aria-labelledby="t-entrar" novalidate>
        <div class="campo"><label for="f-nombre">Tu nombre</label><input id="f-nombre" list="l-nombres" autocomplete="name" required><datalist id="l-nombres">${nombres}</datalist></div>
        <div class="campo"><label for="f-pin">Tu clave</label><input id="f-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" required></div>
        <p class="error" id="f-error" role="alert"></p>
        <button class="btn btn-pri" type="submit">Entrar al juego</button>
      </form>
      <div id="p-nuevo" role="tabpanel" aria-labelledby="t-nuevo" hidden>
        <p>Crea tu jugador una sola vez: arma tu avatar o súbele tu foto, escoge tu sede y una clave de 4 a 6 números para entrar desde cualquier equipo.</p>
        <a class="btn btn-pri" href="#crear">Crear mi avatar</a>
      </div>
      ${Store.remoto ? '' : '<p class="aviso" style="margin-top:18px">Modo local: el progreso se guarda solo en este navegador.</p>'}
    </div></div></section>`;
  const tabs = [['#t-entrar', '#p-entrar'], ['#t-nuevo', '#p-nuevo']];
  tabs.forEach(([t, p]) => $(t).addEventListener('click', () => tabs.forEach(([t2, p2]) => { $(t2).setAttribute('aria-selected', t2 === t); $(p2).hidden = p2 !== p; })));
  $('#p-entrar').addEventListener('submit', async ev => {
    ev.preventDefault();
    const nombre = $('#f-nombre').value, pin = $('#f-pin').value, err = $('#f-error');
    if (!nombre.trim() || !pin) { err.textContent = 'Escribe tu nombre y tu clave.'; return; }
    err.textContent = 'Verificando…';
    try { yo = await Store.entrar(nombre, pin); err.textContent = ''; irA('#corrida'); }
    catch (e) { err.textContent = e.message; }
  });
}

// ---------- Editor de avatar ----------
const SIN_FOTO = ['piel', 'pelo', 'colorPelo', 'ojos', 'boca', 'barba', 'gafas'];   // opciones que no aplican con foto
function vistaEditor(registro) {
  if (!registro && !yo) return irA('');
  let av = registro ? avatarAleatorio() : { ...avatarSeguro(yo.avatar) };
  const grupos = Object.entries(AV_OPC).map(([k, g]) => `<fieldset class="grupo" data-g="${k}" style="border:0"><h3><legend>${g.titulo}</legend></h3><div class="opts" data-k="${k}">${g.valores.map(v => {
    const [val, txt] = Array.isArray(v) ? v : [v, ''];
    return g.tipo === 'color' ? `<button type="button" class="muestra" style="background:${val}" data-v="${val}" aria-label="${g.titulo} ${AV_OPC[k].valores.indexOf(v) + 1}"></button>` : `<button type="button" data-v="${val}">${txt}</button>`;
  }).join('')}</div></fieldset>`).join('');
  const opt = (arr, sel) => arr.map(x => `<option${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
  app.innerHTML = `<section class="band piso"><div class="wrap">
    <div class="cab-mapa"><div><h1>${registro ? 'Crea tu jugador' : 'Edita tu avatar'}</h1><p>${registro ? 'Así te verán tus compañeros en el tablero y en el ranking. Puedes cambiarlo cuando quieras.' : 'Los cambios se ven de una vez en el tablero y en el ranking.'}</p></div>
    <button class="btn btn-sec" type="button" id="b-azar">Probar uno al azar</button></div>
    <form class="editor" id="f-av" novalidate>
      <div class="vista"><div id="prev"></div><div class="nombre" id="prev-nombre">${registro ? 'Tu nombre' : esc(yo.nombre)}</div>
        <p class="error" id="av-error" role="alert"></p>
        <button class="btn btn-pri" type="submit" style="width:100%">${registro ? 'Crear jugador y entrar' : 'Guardar avatar'}</button>
        ${registro ? '<p class="nota" style="margin-top:10px">¿Ya tienes jugador? <a href="#inicio">Entra aquí</a>.</p>' : '<p><a class="enlace" href="#corrida">Volver sin guardar</a></p>'}</div>
      <div>
        <div class="grupo"><h3>Tus datos</h3><div class="datos">
          ${registro ? `<div class="campo"><label for="r-nombre">Nombre y apellido</label><input id="r-nombre" autocomplete="name" maxlength="40" required></div>
          <div class="campo"><label for="r-pin">Clave (4 a 6 números)</label><input id="r-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" required></div>` : ''}
          <div class="campo"><label for="r-sede">Sede</label><select id="r-sede">${opt(CONFIG.SEDES, yo?.sede)}</select></div>
          <div class="campo"><label for="r-area">Área</label><select id="r-area">${opt(CONFIG.AREAS, yo?.area)}</select></div>
        </div></div>
        <div class="grupo" id="g-foto"><h3>Tu foto (opcional)</h3>
          <p class="nota" style="margin-top:0">Pon tu cara en el avatar. Sirve una selfie con buena luz. Solo la ven tus compañeros que tienen el código del equipo.</p>
          <div id="foto-acc" class="acciones" style="justify-content:flex-start;margin-top:0">
            <label class="btn btn-sec" for="foto-in">Subir o tomar foto</label><input id="foto-in" type="file" accept="image/*" class="oculto">
            <button type="button" class="btn btn-sec" id="foto-quitar" hidden>Quitar foto</button></div>
          <div id="recorte" hidden><canvas id="rc" width="260" height="260" aria-label="Arrastra para ubicar tu cara dentro del círculo"></canvas>
            <div class="campo" style="max-width:260px"><label for="rc-zoom">Acercar</label><input id="rc-zoom" type="range" min="1" max="3" step="0.01" value="1"></div>
            <p class="nota">Arrastra la foto para centrar tu cara en el círculo.</p>
            <div class="acciones" style="justify-content:flex-start"><button type="button" class="btn btn-pri" id="rc-usar">Usar esta foto</button><button type="button" class="enlace" id="rc-cancelar">Cancelar</button></div></div>
        </div>
        ${grupos}
      </div></form></div></section>`;
  const pintar = () => {
    $('#prev').innerHTML = avatarSVG(av, 'Vista previa de tu avatar');
    app.querySelectorAll('.opts').forEach(o => o.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === av[o.dataset.k])));
    SIN_FOTO.forEach(k => { const g = app.querySelector(`[data-g="${k}"]`); if (g) g.hidden = !!av.foto; });
    $('#foto-quitar').hidden = !av.foto;
  };
  pintar();
  app.querySelectorAll('.opts').forEach(o => o.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; av[o.dataset.k] = b.dataset.v; pintar(); }));
  $('#b-azar').addEventListener('click', () => { av = { ...avatarAleatorio(), ...(av.foto ? { foto: av.foto } : {}) }; pintar(); });
  $('#foto-quitar').addEventListener('click', () => { delete av.foto; pintar(); });
  if (registro) $('#r-nombre').addEventListener('input', e => { $('#prev-nombre').textContent = e.target.value || 'Tu nombre'; });

  // --- recorte de la foto: arrastrar y acercar dentro de un círculo ---
  const cv = $('#rc'), cx = cv.getContext('2d');
  let img = null, zoom = 1, ox = 0, oy = 0, arr = null;
  const dibujar = () => {
    const W = cv.width, base = Math.max(W / img.width, W / img.height) * zoom, w = img.width * base, h = img.height * base;
    ox = Math.min(0, Math.max(W - w, ox)); oy = Math.min(0, Math.max(W - h, oy));
    cx.clearRect(0, 0, W, W); cx.drawImage(img, ox, oy, w, h);
    cx.save(); cx.fillStyle = 'rgba(11,58,110,.6)'; cx.beginPath(); cx.rect(0, 0, W, W); cx.arc(W / 2, W / 2, W / 2 - 6, 0, Math.PI * 2, true); cx.fill('evenodd');
    cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(W / 2, W / 2, W / 2 - 6, 0, Math.PI * 2); cx.stroke(); cx.restore();
  };
  $('#foto-in').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    if (!f.type.startsWith('image/')) { $('#av-error').textContent = 'Ese archivo no es una imagen. Escoge una foto JPG o PNG.'; return; }
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { img = im; zoom = 1; $('#rc-zoom').value = 1; const W = cv.width, b = Math.max(W / im.width, W / im.height); ox = (W - im.width * b) / 2; oy = (W - im.height * b) / 2; $('#recorte').hidden = false; dibujar(); URL.revokeObjectURL(url); };
    im.onerror = () => { $('#av-error').textContent = 'No se pudo abrir la foto. Prueba con otra en formato JPG o PNG.'; };
    im.src = url; e.target.value = '';
  });
  $('#rc-zoom').addEventListener('input', e => {
    if (!img) return; const W = cv.width, viejo = zoom; zoom = +e.target.value;
    ox = W / 2 - (W / 2 - ox) * zoom / viejo; oy = W / 2 - (W / 2 - oy) * zoom / viejo; dibujar();
  });
  cv.addEventListener('pointerdown', e => { if (!img) return; arr = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!arr) return; const k = cv.width / cv.clientWidth; ox += (e.clientX - arr[0]) * k; oy += (e.clientY - arr[1]) * k; arr = [e.clientX, e.clientY]; dibujar(); });
  cv.addEventListener('pointerup', () => { arr = null; });
  cv.addEventListener('keydown', e => { const m = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (m && img) { e.preventDefault(); ox += m[0]; oy += m[1]; dibujar(); } });
  cv.tabIndex = 0;
  $('#rc-cancelar').addEventListener('click', () => { img = null; $('#recorte').hidden = true; });
  $('#rc-usar').addEventListener('click', () => {
    const S = 168, out = document.createElement('canvas'); out.width = out.height = S;
    const o = out.getContext('2d'), W = cv.width, base = Math.max(W / img.width, W / img.height) * zoom, k = S / W;
    o.fillStyle = '#fff'; o.fillRect(0, 0, S, S); o.drawImage(img, ox * k, oy * k, img.width * base * k, img.height * base * k);
    let q = .82, data = out.toDataURL('image/jpeg', q);
    while (data.length > 30000 && q > .4) { q -= .1; data = out.toDataURL('image/jpeg', q); }
    av.foto = data; img = null; $('#recorte').hidden = true; pintar();
  });

  $('#f-av').addEventListener('submit', async ev => {
    ev.preventDefault();
    const err = $('#av-error'), sede = $('#r-sede').value, area = $('#r-area').value;
    try {
      if (registro) {
        const nombre = $('#r-nombre').value.trim(), pin = $('#r-pin').value;
        if (nombre.split(/\s+/).length < 2) throw new Error('Escribe tu nombre y al menos un apellido.');
        if (!/^\d{4,6}$/.test(pin)) throw new Error('La clave debe tener de 4 a 6 números.');
        err.textContent = 'Creando tu jugador…';
        yo = await Store.registrar({ nombre, pin, sede, area, avatar: av });
        toast('Jugador creado. ¡Bienvenido a la Ruta del Conocimiento!');
      } else {
        err.textContent = 'Guardando…';
        yo = await Store.actualizarJugador({ avatar: av, sede, area });
        toast('Avatar guardado');
      }
      irA('#corrida');
    } catch (e) { err.textContent = e.message; }
  });
}

// ---------- Mapa del laboratorio ----------
function vistaMapa() {
  Musica.tema('menu');
  const r = resumen(yo.id);
  const abierto = r.mesonesConTubo >= CONFIG.RETO_MESONES_REQUERIDOS;
  const msg = abierto ? DRC.reto : DRC.bienvenida[r.ps.length % DRC.bienvenida.length];
  const mesones = ESTACIONES.map(e => {
    const x = r.est[e.id], ses = new Set(POR_EST(e.id).map(p => p.s)).size;
    return `<button class="meson" style="--a:${e.id};--tapa:${e.tapa}" data-st="${e.id}" aria-label="${esc(e.nombre)}: ${x ? x.stars + ' de 3 tubos' : 'sin jugar'}">
      <span class="ico">${icono(e.icono)}</span><h3>${esc(e.nombre)}</h3>
      <span class="meta">${ses} ${ses === 1 ? 'sesión' : 'sesiones'}, ${POR_EST(e.id).length} preguntas</span>
      <span class="pie">${gradilla(3, 0, e.tapa).replace('class="gradilla ', `data-llenar="${x ? x.stars : 0}" class="gradilla `)}<span class="pts">${x ? 'Mejor: ' + x.score + ' pts' : 'Sin jugar'}</span></span></button>`;
  }).join('');
  app.innerHTML = `<section class="band piso"><div class="wrap">
    <div class="cab-mapa"><div><h1>Entrenamiento por mesones</h1>
      <p>Practica antes de la Ruta. Escoge un mesón. Cada uno trae ${CONFIG.PREGUNTAS_POR_RONDA} preguntas de las sesiones de su área; cada tubo lleno es una estrella.</p></div>
      <div class="cifras" style="margin:0"><div><b>${r.puntos}</b>puntos</div><div><b>${r.estrellas}/${ESTACIONES.length * 3}</b>tubos llenos</div><div><b>${esc(NIVELES[r.nivelIdx][1])}</b>tu nivel</div></div></div>
    <div class="planta">${mesones}
      <div class="oficina"><img src="assets/drc-cara.jpg" alt="Dr. C" width="120" height="120">
        <div><h2>Oficina del Dr. C</h2><p>${esc(msg)}</p>
        ${abierto ? `<button class="btn btn-oro" id="b-reto">Aceptar el reto del Dr. C</button>${r.retoOk ? '<p class="nota" style="margin:.6em 0 0">Ya lo superaste. Puedes volver a jugarlo para subir tu puntaje.</p>' : ''}`
                  : `<button class="btn btn-oro" disabled>Reto bloqueado</button><p class="nota" style="margin:.6em 0 0">Llena al menos un tubo en ${CONFIG.RETO_MESONES_REQUERIDOS} mesones para abrirlo. Llevas ${r.mesonesConTubo}.</p>`}
        </div></div></div>
    <p class="nota" style="margin-top:22px">Las preguntas salen del cronograma 2026 de la Escuela de Formación en Laboratorio.</p>
  </div></section>`;
  app.querySelectorAll('.meson').forEach(b => b.addEventListener('click', () => iniciar(b.dataset.st)));
  $('#b-reto')?.addEventListener('click', () => iniciar('reto'));
  // único momento animado: los tubos se llenan al llegar al laboratorio
  const llenar = () => app.querySelectorAll('[data-llenar]').forEach(g => g.querySelectorAll('.tubo').forEach((t, i) => t.classList.toggle('lleno', i < +g.dataset.llenar)));
  reducido ? llenar() : requestAnimationFrame(() => setTimeout(llenar, 60));
}

// ---------- Ronda ----------
function elegir(pool, n) {
  const r = resumen(yo.id).resp;
  const peso = p => (!r[p.id] ? 0 : !r[p.id].ultimoOk ? 1 : 2) + Math.random() * 1.5;
  return pool.map(p => [peso(p), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
function iniciar(st) {
  Musica.tema('meson');
  let preguntas;
  if (st === 'reto') {
    const grupos = barajar(ESTACIONES).map(e => elegir(POR_EST(e.id), 3));
    preguntas = [];
    for (let k = 0; preguntas.length < CONFIG.RETO_PREGUNTAS && k < 3; k++) for (const g of grupos) if (g[k] && preguntas.length < CONFIG.RETO_PREGUNTAS) preguntas.push(g[k]);
  } else preguntas = elegir(POR_EST(st), CONFIG.PREGUNTAS_POR_RONDA);
  juego = {
    st, reto: st === 'reto', i: 0, puntos: 0, racha: 0, maxRacha: 0, pista: false, respuestas: [], inicio: Date.now(),
    seg: st === 'reto' ? CONFIG.RETO_SEGUNDOS : CONFIG.SEGUNDOS_POR_PREGUNTA,
    preguntas: barajar(preguntas).map(p => ({ ...p, ops: p.o === VF ? p.o.map((t, i) => ({ t, ok: i === p.a })) : barajar(p.o.map((t, i) => ({ t, ok: i === p.a }))) }))
  };
  window.scrollTo(0, 0);
  pintarPregunta();
}

let reloj = null;
function detenerReloj() { if (reloj) { clearInterval(reloj); reloj = null; } }

function pintarPregunta() {
  const g = juego, p = g.preguntas[g.i], e = g.reto ? { nombre: 'Reto del Dr. C', tapa: '#f2b632' } : EST[g.st], s = SES[p.s];
  const vf = p.o === VF;
  app.innerHTML = `<section class="band piso" style="min-height:calc(100vh - 140px)"><div class="ronda">
    <div class="ronda-cab"><div class="titulo"><span class="cap" style="--tapa:${e.tapa}"></span><h2>${esc(e.nombre)}</h2></div>
      <div class="marcador" aria-live="polite">${g.puntos} pts</div></div>
    <div class="ronda-cab"><div class="avance-tubos" aria-label="Pregunta ${g.i + 1} de ${g.preguntas.length}">${g.preguntas.map((_, k) => `<span class="${k < g.i ? (g.respuestas[k].ok ? 'ok' : 'mal') : k === g.i ? 'act' : ''}"></span>`).join('')}</div>
      <span class="nota">Pregunta ${g.i + 1} de ${g.preguntas.length}${g.racha >= 2 ? `, racha de ${g.racha}` : ''}</span></div>
    <div class="tiempo" id="tiempo" role="timer" aria-label="Tiempo restante"><i></i></div>
    <div class="tarjeta-q">
      <p class="sesion">Sesión del ${fechaLarga(s.f)}: ${esc(s.t)}</p>
      <h2 id="enunciado">${esc(p.q)}</h2>
      <div class="opciones${vf ? ' vf' : ''}" role="group" aria-labelledby="enunciado">${p.ops.map((o, k) => `<button class="op" data-k="${k}"><b>${vf ? o.t[0] : 'ABCD'[k]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>
      <div id="extra"></div>
      <div class="acciones" id="acciones">
        <button class="enlace" id="b-salir" type="button">Salir del mesón</button>
        ${!g.reto && !vf && !g.pista ? '<button class="btn btn-sec" id="b-pista" type="button">Pista del Dr. C: quita dos opciones</button>' : ''}
      </div>
    </div></div></section>`;
  app.querySelectorAll('.op').forEach(b => b.addEventListener('click', () => responder(+b.dataset.k)));
  $('#b-salir').addEventListener('click', () => { if (g.i === 0 || confirmarSalida()) irA('#laboratorio'); });
  $('#b-pista')?.addEventListener('click', usarPista);
  g.t0 = Date.now(); g.respondida = false; g.usoPistaAqui = false;
  const barra = $('#tiempo i'), cont = $('#tiempo');
  detenerReloj();
  reloj = setInterval(() => {
    const quedan = 1 - (Date.now() - g.t0) / (g.seg * 1000);
    barra.style.transform = `scaleX(${Math.max(0, quedan)})`;
    cont.classList.toggle('poco', quedan < .3);
    if (quedan <= 0) responder(null);
  }, 100);
  app.querySelector('.op').focus({ preventScroll: true });
}
function confirmarSalida() {
  // el marco no permite confirm(): usamos una segunda pulsación
  const b = $('#b-salir');
  if (b.dataset.seguro) return true;
  b.dataset.seguro = '1'; b.textContent = 'Pulsa otra vez para salir sin guardar'; return false;
}
function usarPista() {
  const g = juego, p = g.preguntas[g.i];
  g.pista = true; g.usoPistaAqui = true;
  const malas = barajar(p.ops.map((o, k) => [o, k]).filter(([o]) => !o.ok)).slice(0, 2);
  malas.forEach(([, k]) => { const b = app.querySelector(`.op[data-k="${k}"]`); b.disabled = true; b.classList.add('tachada'); });
  $('#b-pista').remove();
  $('#extra').innerHTML = `<div class="pista-drc"><img src="assets/drc-cara.jpg" alt="">${esc(DRC.pista)}</div>`;
}
function responder(k) {
  const g = juego; if (!g || g.respondida) return;
  g.respondida = true; detenerReloj();
  const p = g.preguntas[g.i], ms = Date.now() - g.t0, ok = k !== null && p.ops[k].ok;
  let gan = 0;
  if (ok) {
    g.racha++; g.maxRacha = Math.max(g.maxRacha, g.racha);
    const bono = g.usoPistaAqui ? 0 : Math.round(50 * Math.max(0, 1 - ms / (g.seg * 1000)));
    gan = 100 + bono + (g.racha >= 3 ? 25 : 0);
  } else g.racha = 0;
  g.puntos += gan;
  g.respuestas.push({ q: p.id, ok, ms });
  Musica.sfx(ok ? 'acierto' : 'error');
  app.querySelectorAll('.op').forEach((b, j) => { b.disabled = true; if (p.ops[j].ok) b.classList.add('correcta'); else if (j === k) b.classList.add('erronea'); });
  const s = SES[p.s], ult = g.i === g.preguntas.length - 1;
  const titulo = ok ? `Correcto, +${gan} puntos${g.racha >= 3 ? ' (bono por racha)' : ''}` : k === null ? 'Se acabó el tiempo' : 'Incorrecto';
  $('#extra').innerHTML = `<div class="retro ${ok ? 'bien' : 'malo'}" role="status"><strong>${titulo}</strong><p style="margin:.3em 0 0">${esc(p.e)}</p>
    ${ok ? '' : `<p class="nota" style="margin:.4em 0 0">Para repasar: sesión n.º ${s.n} del ${fechaLarga(s.f)}.</p>`}</div>`;
  $('.marcador').textContent = g.puntos + ' pts';
  $('#acciones').innerHTML = `<span class="nota">Enter para continuar</span><button class="btn btn-pri" id="b-sig">${ult ? 'Ver resultado' : 'Siguiente pregunta'}</button>`;
  $('#b-sig').addEventListener('click', siguiente);
  $('#b-sig').focus({ preventScroll: true });
}
function siguiente() {
  const g = juego; if (!g) return;
  if (g.i < g.preguntas.length - 1) { g.i++; pintarPregunta(); window.scrollTo(0, 0); } else terminar();
}

// atajos de teclado: 1–4 o A–D para responder, Enter para seguir
document.addEventListener('keydown', e => {
  if (!juego || e.target.matches('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!juego.respondida) {
    const m = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3, v: 0, f: 1 }[e.key.toLowerCase()];
    const p = juego.preguntas[juego.i];
    if (m !== undefined && m < p.ops.length && (p.o === VF ? 'vf12'.includes(e.key.toLowerCase()) : !'vf'.includes(e.key.toLowerCase()))) {
      const b = app.querySelector(`.op[data-k="${m}"]`); if (b && !b.disabled) { e.preventDefault(); responder(m); }
    }
  } else if (e.key === 'Enter' && document.activeElement?.id !== 'b-sig') { e.preventDefault(); siguiente(); }
});

async function terminar() {
  const g = juego; detenerReloj();
  Musica.tema('fanfarria');
  const correct = g.respuestas.filter(r => r.ok).length, total = g.respuestas.length, f = correct / total;
  const stars = g.reto ? (f >= .75 ? 3 : 0) : f >= .9 ? 3 : f >= .75 ? 2 : f >= .55 ? 1 : 0;
  const attempt = { playerId: yo.id, station: g.st, fecha: new Date().toISOString(), score: g.puntos, correct, total, stars,
    maxRacha: g.maxRacha, duracion: Math.round((Date.now() - g.inicio) / 1000), answers: g.respuestas };
  const antes = resumen(yo.id);
  const e = g.reto ? { nombre: 'Reto del Dr. C', tapa: '#f2b632' } : EST[g.st];
  const frase = g.reto ? (stars ? 'Superaste mi reto. Tienes criterio de laboratorio de referencia.' : 'Necesitas 9 de 12 para superar mi reto. Repasa los mesones y vuelve.') : DRC['fin' + stars];
  const mejora = !g.reto && g.puntos > (antes.est[g.st]?.score || 0) && antes.est[g.st];
  const repaso = g.preguntas.map((p, k) => { const r = g.respuestas[k], s = SES[p.s];
    return `<li><span class="${r.ok ? 'ok' : 'no'}">${r.ok ? 'Correcta' : 'Incorrecta'}.</span> ${esc(p.q)}${r.ok ? '' : `<br><span class="nota">Respuesta: ${esc(p.o[p.a])}. Repasa la sesión del ${fechaLarga(s.f)}.</span>`}</li>`; }).join('');
  app.innerHTML = `<section class="band piso"><div class="wrap"><div class="resultado">
    <div class="veredicto"><h2>${esc(e.nombre)}</h2>
      <div class="grande">${g.puntos}</div><div>puntos${mejora ? ', tu nuevo récord en este mesón' : ''}</div>
      ${gradilla(3, 0, e.tapa).replace('class="gradilla ', `data-llenar="${stars}" class="gradilla `)}
      <p><b>${correct} de ${total}</b> correctas${g.maxRacha >= 3 ? `, mejor racha de ${g.maxRacha}` : ''}</p>
      <div class="dice"><img src="assets/drc-cara.jpg" alt="Dr. C"><span>${esc(frase)}</span></div>
      <p class="nota" id="guardado" style="margin-top:14px">Guardando tu partida…</p>
      <div class="acciones" style="justify-content:center"><button class="btn btn-pri" id="b-rep">${g.reto ? 'Repetir el reto' : 'Repetir mesón'}</button><a class="btn btn-sec" href="#laboratorio">Volver al laboratorio</a></div>
    </div>
    <div class="repaso"><h2>Repaso de la ronda</h2><ol>${repaso}</ol></div>
  </div></div></section>`;
  const st = g.st; juego = null;
  $('#b-rep').addEventListener('click', () => iniciar(st));
  requestAnimationFrame(() => setTimeout(() => app.querySelectorAll('[data-llenar] .tubo').forEach((t, i) => t.classList.toggle('lleno', i < stars)), reducido ? 0 : 200));
  const ok = await Store.guardarPartida(attempt);
  const nota = $('#guardado'); if (nota) nota.textContent = ok ? 'Partida guardada.' : 'Sin conexión: la partida quedó en este equipo y se enviará la próxima vez que entres.';
  const nuevas = insignias(resumen(yo.id)).filter((x, i) => x[2] && !insignias(antes)[i][2]);
  if (nuevas.length) toast('Nueva insignia: ' + nuevas.map(x => x[0]).join(', '));
}

// ---------- Mi avance ----------
function vistaAvance() {
  const r = resumen(yo.id), niv = NIVELES[r.nivelIdx], sig = NIVELES[r.nivelIdx + 1];
  const avanceNivel = sig ? Math.round(100 * (r.puntos - niv[0]) / (sig[0] - niv[0])) : 100;
  const dom = Object.values(r.sesiones).filter(v => v === 2).length;
  const meses = MESES.map(m => {
    const ss = SESIONES.filter(s => new Date(s.f + 'T12:00:00').toLocaleDateString('es-CO', { month: 'long' }).toLowerCase() === m.toLowerCase());
    return `<div class="mes"><div class="gradilla chica">${ss.map(s => { const v = r.sesiones[s.n];
      return `<span class="tubo${v === 2 ? ' lleno' : v === 1 ? ' medio' : ''}" style="--tapa:${EST[s.st].tapa}" title="Sesión ${s.n}, ${fechaLarga(s.f)}: ${esc(s.t)}"><i></i></span>`; }).join('')}</div><small>${m.slice(0, 3)}</small></div>`;
  }).join('');
  const barras = ESTACIONES.map(e => { const x = r.porEst[e.id], v = x ? pct(x.ok, x.n) : null;
    return `<div class="fila-barra" style="--tapa:${e.tapa}"><span>${esc(e.nombre)}</span><span class="riel"><i style="width:${v ?? 0}%"></i></span><span class="num">${v === null ? '–' : v + '%'}</span></div>`; }).join('');
  const ins = insignias(r).map(([t, d, ok], i) => `<div class="insignia${ok ? '' : ' no'}">${sello(ok, i === 4)}<span><b>${t}</b>${d}</span></div>`).join('');
  const hist = [...r.ps].reverse().slice(0, 12).map(a => `<tr><td>${fechaCorta(a.fecha)}</td><td>${esc((a.station === 'reto' ? 'Reto del Dr. C' : a.station === 'fiesta' ? 'Ruta del Conocimiento' : EST[a.station]?.nombre))}</td><td class="n">${a.correct}/${a.total}</td><td class="n">${a.score}</td></tr>`).join('');
  app.innerHTML = `<section class="band piso"><div class="wrap">
    <div class="perfil">${avatarSVG(yo.avatar, 'Tu avatar')}<div>
      <h1>${esc(yo.nombre)}</h1><div class="nivel">${esc(niv[1])}</div>
      <div class="barra-nivel" aria-label="Avance al siguiente nivel"><i style="width:${avanceNivel}%"></i></div>
      <p class="nota" style="margin-top:6px">${sig ? `Te faltan ${sig[0] - r.puntos} puntos para ${esc(sig[1])}.` : 'Llegaste al nivel máximo.'}</p>
      <div class="cifras"><div><b>${r.puntos}</b>puntos</div><div><b>${r.estrellas}/${ESTACIONES.length * 3}</b>tubos llenos</div><div><b>${r.ps.length}</b>partidas</div><div><b>${r.n ? pct(r.ok, r.n) + '%' : '–'}</b>de acierto</div></div>
    </div></div>
    <h2 style="margin-top:36px">Tu año en la escuela</h2>
    <p class="nota">Cada tubo es una sesión del cronograma 2026. Dominaste ${dom} de ${SESIONES.length}.</p>
    <div class="anio">${meses}</div>
    <div class="leyenda" style="color:#cfe2f4"><span>${gradilla(1, 1, '#9fb0c2', 'chica')} Dominada: 2 preguntas distintas acertadas</span><span><span class="gradilla chica" style="--tapa:#9fb0c2"><span class="tubo medio"><i></i></span></span> En progreso</span><span>${gradilla(1, 0, '#9fb0c2', 'chica')} Sin respuestas correctas</span></div>
  </div></section>
  <section class="band papel"><div class="wrap">
    <div class="dos"><div class="caja"><h2>Acierto por mesón</h2>${barras}</div><div class="caja"><h2>Insignias</h2><div class="insignias">${ins}</div></div></div>
    <div class="caja" style="margin-top:24px"><h2>Últimas partidas</h2>${hist ? `<div class="scroll"><table><thead><tr><th>Fecha</th><th>Mesón</th><th class="n">Correctas</th><th class="n">Puntos</th></tr></thead><tbody>${hist}</tbody></table></div>` : '<p class="vacio">Aún no has jugado. <a href="#laboratorio">Ve al laboratorio</a> y escoge tu primer mesón.</p>'}</div>
  </div></section>`;
}

// ---------- Ranking ----------
let filtroSede = 'Todas';
function vistaRanking() {
  const filas = Store.datos.players.map(p => ({ p, r: resumen(p.id) })).filter(x => x.r.ps.length && (filtroSede === 'Todas' || x.p.sede === filtroSede))
    .sort((a, b) => b.r.puntos - a.r.puntos || b.r.estrellas - a.r.estrellas);
  const sinJugar = Store.datos.players.filter(p => !Store.datos.attempts.some(a => a.playerId === p.id)).length;
  app.innerHTML = `<section class="band piso"><div class="wrap">
    <h1>Ranking de la escuela</h1>
    <p style="color:#cfe2f4;max-width:60ch">Suma tu mejor partida de la Ruta, tu mejor puntaje en cada mesón y el reto del Dr. C. Repetir solo cuenta si mejoras.</p>
    <div class="filtros">${['Todas', ...CONFIG.SEDES].map(s => `<button aria-pressed="${s === filtroSede}" data-s="${esc(s)}">${s === 'Todas' ? 'Todas las sedes' : esc(s)}</button>`).join('')}</div>
    <div class="caja">${filas.length ? `<div class="scroll"><table><thead><tr><th>Puesto</th><th>Colaborador</th><th>Área</th><th class="n">Tubos</th><th class="n">Puntos</th></tr></thead><tbody>
      ${filas.map((x, i) => `<tr class="${x.p.id === yo?.id ? 'yo' : ''}"><td class="puesto">${i + 1}</td><td><span class="quien">${avatarSVG(x.p.avatar)}${esc(x.p.nombre)}${x.r.retoOk ? ' <span title="Superó el reto del Dr. C">' + sello(true, true).replace('<svg ', '<svg style="width:22px;height:22px;vertical-align:middle" ') + '</span>' : ''}</span></td><td>${esc(x.p.area || '')}</td><td class="n">${x.r.estrellas}</td><td class="n"><b>${x.r.puntos}</b></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="vacio">Nadie ha jugado todavía en esta sede. La primera partida pone a alguien en el puesto 1.</p>'}
      ${sinJugar ? `<p class="nota" style="margin-top:12px">${sinJugar} ${sinJugar === 1 ? 'colaborador registrado aún no ha' : 'colaboradores registrados aún no han'} jugado.</p>` : ''}</div>
  </div></section>`;
  app.querySelectorAll('.filtros button').forEach(b => b.addEventListener('click', () => { filtroSede = b.dataset.s; vistaRanking(); }));
}

// ---------- Panel de la escuela ----------
function vistaAdmin() {
  if (!admin) {
    app.innerHTML = `<section class="band piso"><div class="wrap" style="max-width:480px"><form class="panel" id="f-adm" novalidate>
      <h1 style="font-size:32px">Panel de la escuela</h1><p>Métricas de avance de todos los colaboradores. Escribe la clave de coordinación.</p>
      <div class="campo"><label for="adm-pin">Clave de coordinación</label><input id="adm-pin" type="password" autocomplete="off"></div>
      <p class="error" id="adm-err" role="alert"></p><button class="btn btn-pri">Abrir panel</button></form></div></section>`;
    $('#f-adm').addEventListener('submit', ev => { ev.preventDefault(); if ($('#adm-pin').value === CONFIG.ADMIN_PIN) { admin = true; vistaAdmin(); } else $('#adm-err').textContent = 'La clave no coincide.'; });
    return;
  }
  const D = Store.datos, hace7 = Date.now() - 7 * 864e5;
  const filas = D.players.map(p => ({ p, r: resumen(p.id) })).sort((a, b) => b.r.puntos - a.r.puntos);
  const tot = filas.reduce((t, x) => ({ ok: t.ok + x.r.ok, n: t.n + x.r.n }), { ok: 0, n: 0 });
  const activos = new Set(D.attempts.filter(a => new Date(a.fecha) > hace7).map(a => a.playerId)).size;
  const celda = v => v === null ? '<td class="c" style="color:#9aa7b4">–</td>' : `<td class="c" style="background:${v >= 75 ? '#dff3e6' : v >= 50 ? '#fff1cc' : '#fbdde0'}">${v}%</td>`;
  // agregados por pregunta y por sesión
  const porQ = {};
  for (const a of D.attempts) for (const x of a.answers || []) { const q = porQ[x.q] ||= { ok: 0, n: 0 }; q.n++; if (x.ok) q.ok++; }
  const dificiles = Object.entries(porQ).filter(([id, x]) => PREG[id] && x.n >= 3).map(([id, x]) => ({ p: PREG[id], ...x, v: pct(x.ok, x.n) })).sort((a, b) => a.v - b.v).slice(0, 10);
  const sesAg = {};
  for (const a of D.attempts) for (const x of a.answers || []) { const sn = PREG[x.q]?.s ?? x.s; if (!sn) continue; const g = sesAg[sn] ||= { ok: 0, n: 0 }; g.n++; if (x.ok) g.ok++; }
  const porSes = SESIONES.map(s => { const g = sesAg[s.n] || { ok: 0, n: 0 }; return { s, ok: g.ok, n: g.n, v: pct(g.ok, g.n) }; });
  app.innerHTML = `<section class="band papel" style="color:var(--tinta)"><div class="wrap">
    <div class="cab-mapa"><div><h1 style="color:var(--piso)">Panel de la Escuela de Formación</h1><p style="color:var(--tinta-2)">Avance y desempeño en el juego. ${Store.remoto ? 'Datos de la hoja compartida.' : 'Modo local: solo se ven las partidas jugadas en este navegador.'}</p></div>
      <div class="acciones" style="margin:0"><button class="btn btn-sec" id="b-act">Actualizar datos</button><button class="btn btn-sec" id="b-csv1">Descargar partidas (CSV)</button><button class="btn btn-pri" id="b-csv2">Descargar resumen (CSV)</button></div></div>
    <div class="kpis"><div class="kpi" style="border:1px solid var(--borde)"><b>${D.players.length}</b><span>colaboradores registrados</span></div><div class="kpi" style="border:1px solid var(--borde)"><b>${activos}</b><span>jugaron en los últimos 7 días</span></div><div class="kpi" style="border:1px solid var(--borde)"><b>${D.attempts.length}</b><span>partidas jugadas</span></div><div class="kpi" style="border:1px solid var(--borde)"><b>${tot.n ? pct(tot.ok, tot.n) + '%' : '–'}</b><span>de acierto global (${tot.n} respuestas)</span></div></div>
    <div class="caja"><h2>Acierto por colaborador y mesón</h2>${filas.length ? `<div class="scroll"><table class="calor"><thead><tr><th>Colaborador</th>${ESTACIONES.map(e => `<th class="n" title="${esc(e.nombre)}">${CORTO[e.id]}</th>`).join('')}<th class="n">Reto</th><th class="n">Partidas</th><th class="n">Acierto</th><th class="n">Sesiones dominadas</th><th>Última partida</th></tr></thead><tbody>
      ${filas.map(({ p, r }) => `<tr><td><span class="quien">${avatarSVG(p.avatar)}<span>${esc(p.nombre)}<br><span class="nota">${esc(p.sede || '')}, ${esc(p.area || '')}</span></span></span></td>${ESTACIONES.map(e => celda(r.porEst[e.id] ? pct(r.porEst[e.id].ok, r.porEst[e.id].n) : null)).join('')}
        <td class="c">${r.retoOk ? 'Superado' : r.reto ? 'Intentado' : '–'}</td><td class="n">${r.ps.length}</td><td class="n">${r.n ? pct(r.ok, r.n) + '%' : '–'}</td><td class="n">${Object.values(r.sesiones).filter(v => v === 2).length}/${SESIONES.length}</td><td>${r.ps.length ? fechaCorta(r.ps[r.ps.length - 1].fecha) : 'Sin jugar'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Aún no hay colaboradores registrados. Compartan el enlace del juego para empezar.</p>'}
      <p class="nota" style="margin-top:10px">Verde: 75 % o más. Amarillo: 50 a 74 %. Rojo: menos de 50 %.</p></div>
    <div class="dos"><div class="caja"><h2>Preguntas que más cuestan</h2>${dificiles.length ? `<table><thead><tr><th>Pregunta</th><th class="n">Acierto</th></tr></thead><tbody>${dificiles.map(d => `<tr><td>${esc(d.p.q)}<br><span class="nota">Sesión ${d.p.s}, ${d.n} respuestas</span></td><td class="n"><b>${d.v}%</b></td></tr>`).join('')}</tbody></table>` : '<p class="vacio">Aparecen cuando una pregunta tenga al menos 3 respuestas.</p>'}</div>
      <div class="caja"><h2>Acierto por sesión del cronograma</h2>${porSes.map(x => `<div class="fila-barra" style="--tapa:${EST[x.s.st].tapa}" title="${esc(x.s.t)}"><span>${x.s.n}. ${esc(x.s.t.length > 34 ? x.s.t.slice(0, 32) + '…' : x.s.t)}</span><span class="riel"><i style="width:${x.v ?? 0}%"></i></span><span class="num">${x.v === null ? '–' : x.v + '%'}</span></div>`).join('')}</div></div>
    <p class="nota" style="margin-top:20px">Las preguntas del banco son una propuesta basada en literatura de referencia; ajústenlas con cada conferencista en js/data.js.</p>
  </div></section>`;
  $('#b-act').addEventListener('click', async () => { try { await Store.cargar(); vistaAdmin(); toast('Datos actualizados'); } catch (e) { toast('No se pudo actualizar: ' + e.message); } });
  const csv = (nombre, filasCsv) => {
    const txt = '﻿' + filasCsv.map(f => f.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const nom = id => D.players.find(p => p.id === id);
  $('#b-csv1').addEventListener('click', () => csv('partidas-juego-labmedico.csv', [['Fecha', 'Colaborador', 'Sede', 'Área', 'Mesón', 'Correctas', 'Total', 'Puntos', 'Tubos', 'Duración (s)'],
    ...D.attempts.map(a => { const p = nom(a.playerId) || {}; return [a.fecha, p.nombre, p.sede, p.area, (a.station === 'reto' ? 'Reto del Dr. C' : a.station === 'fiesta' ? 'Ruta del Conocimiento' : EST[a.station]?.nombre), a.correct, a.total, a.score, a.stars, a.duracion]; })]));
  $('#b-csv2').addEventListener('click', () => csv('resumen-colaboradores-labmedico.csv', [['Colaborador', 'Sede', 'Área', 'Puntos', 'Tubos', 'Partidas', 'Acierto %', 'Sesiones dominadas', 'Reto superado', ...ESTACIONES.map(e => 'Acierto ' + e.nombre)],
    ...filas.map(({ p, r }) => [p.nombre, p.sede, p.area, r.puntos, r.estrellas, r.ps.length, r.n ? pct(r.ok, r.n) : '', Object.values(r.sesiones).filter(v => v === 2).length, r.retoOk ? 'Sí' : 'No', ...ESTACIONES.map(e => r.porEst[e.id] ? pct(r.porEst[e.id].ok, r.porEst[e.id].n) : '')])]));
}

// ---------- Menú del jugador ----------
$('#chip').addEventListener('click', () => { const m = $('#menu-pop'); const ab = m.classList.toggle('abierto'); $('#chip').setAttribute('aria-expanded', ab); });
document.addEventListener('click', e => { if (!e.target.closest('.menu')) { $('#menu-pop').classList.remove('abierto'); $('#chip').setAttribute('aria-expanded', 'false'); } });
$('#b-cerrar').addEventListener('click', () => { Store.salir(); yo = null; $('#menu-pop').classList.remove('abierto'); irA('#inicio'); });
$('#menu-pop').addEventListener('click', e => { if (e.target.closest('a')) $('#menu-pop').classList.remove('abierto'); });
window.addEventListener('hashchange', render);

// ---------- Arranque ----------
// ---------- Código del equipo ----------
function vistaEquipo(error) {
  app.innerHTML = `<section class="band piso"><div class="wrap bienv">
    <figure class="afiche"><img src="assets/drc-cuerpo.jpg" alt="El súper Dr. C con bata de Labmédico y un tubo de muestra en la mano" width="720" height="720">
      <figcaption class="globo"><strong>Hola, soy el súper Dr. C</strong>Este juego es solo para el equipo de Labmédico.</figcaption></figure>
    <form class="panel" id="f-eq" novalidate><h1>Ruta del Conocimiento</h1><p class="lema">Escuela de Formación Labmédico 2026</p>
      <p>Escribe el código del equipo. Te lo da la coordinación de la escuela y solo lo pides una vez en este equipo.</p>
      <div class="campo"><label for="eq">Código del equipo</label><input id="eq" autocomplete="off" autocapitalize="characters" placeholder="LAB-XXXXX" required></div>
      <p class="error" role="alert">${esc(error || "")}</p><button class="btn btn-pri">Continuar</button></form></div></section>`;
  $("#f-eq").addEventListener("submit", ev => { ev.preventDefault(); const v = $("#eq").value.trim(); if (!v) return; Store.fijarEquipo(v); arrancar(); });
}

// ---------- Arranque ----------
window.LM = { esc, barajar, reducido, EST, SES, ESTACIONES, icono, fechaLarga, toast, irA, resumen, yo: () => yo };
async function arrancar() {
  if (!Store.tieneEquipo()) return vistaEquipo();
  app.innerHTML = '<p class="cargando piso band">Abriendo el laboratorio…</p>';
  try {
    await Store.cargar();
    await Store.enviarCola();
    yo = Store.sesion();
    render();
  } catch (e) {
    if (e.codigo === "EQUIPO") { Store.olvidarEquipo(); return vistaEquipo(e.message); }
    app.innerHTML = `<section class="band piso"><div class="wrap" style="max-width:560px"><div class="panel"><h2>No se pudo abrir el laboratorio</h2>
      <p>No hubo conexión con la hoja de la escuela (${esc(e.message)}). Revisa tu internet y vuelve a intentar.</p><button class="btn btn-pri" id="b-re">Intentar de nuevo</button></div></div></section>`;
    $("#b-re").addEventListener("click", arrancar);
  }
}
Musica.montarBoton($("#b-musica"));
arrancar();
}
