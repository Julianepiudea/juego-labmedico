/* =====================================================================
   Ruta del Conocimiento: juego de tablero por rondas.
   Se lanza el dado, se avanza por el laboratorio, cada casilla hace algo,
   el Dr. C vende sellos de calidad y cada ronda cierra con un minijuego.
   Usa los ayudantes que app.js publica en window.LM.
   ===================================================================== */
const Fiesta = (() => {
  const K_GUARDADA = 'labmedico-corrida';
  const COSTO_SELLO = 20, INICIAL = 10;
  let E = null;              // estado de la partida en curso
  let raiz = null;           // contenedor de la vista
  let vivo = false;          // false cuando el jugador sale de la vista

  const esc = v => LM.esc(v);
  const barajar = a => LM.barajar(a);
  const espera = ms => new Promise(r => setTimeout(r, LM.reducido ? Math.min(ms, 80) : ms));
  const $ = s => raiz && raiz.querySelector(s);

  // ---------- Tablero: 26 casillas alrededor del laboratorio ----------
  const TIPOS = ['mas', 'preg:hema', 'mas', 'evento', 'preg:micro', 'menos', 'mas', 'preg:quim', 'duelo', 'mas', 'preg:trans', 'evento', 'menos',
                 'preg:toma', 'mas', 'preg:ia', 'evento', 'mas', 'preg:inv', 'menos', 'duelo', 'preg:cal', 'mas', 'evento', 'preg:pers', 'mas'];
  const POS = (() => {
    const p = [];
    for (let i = 0; i <= 8; i++) p.push([110 + 97.5 * i, 84]);
    for (let j = 1; j <= 4; j++) p.push([890, 84 + 95 * j]);
    for (let i = 0; i <= 8; i++) p.push([890 - 97.5 * i, 559]);
    for (let j = 1; j <= 4; j++) p.push([110, 559 - 95 * j]);
    return p;
  })();
  const N = POS.length;
  const LUGARES_SELLO = [4, 9, 14, 18, 23];
  const OFFS = [[-15, -12], [15, -12], [-15, 14], [15, 14]];

  const EVENTOS = [
    { t: 'Auditoría superada', d: 'El Dr. C felicita al equipo: todos ganan 3 reactivos.', f: () => E.jug.forEach(j => j.reactivos += 3) },
    { t: 'Lote nuevo de reactivos', d: 'Ganas 8 reactivos.', f: j => j.reactivos += 8 },
    { t: 'Analizador en mantenimiento', d: 'Pierdes 5 reactivos.', f: j => j.reactivos = Math.max(0, j.reactivos - 5) },
    { t: 'Muestra coagulada', d: 'Hay que repetir la toma: retrocedes 3 casillas.', f: async j => mover(j, -3, false) },
    { t: 'Turno de la noche', d: 'Avanzas 4 casillas.', f: async j => mover(j, 4, true) },
    { t: 'Rotación de puestos', d: 'Cambias de casilla con quien va de primero.', f: j => { const l = lider(); if (l !== j) { [j.pos, l.pos] = [l.pos, j.pos]; pintarFichas(); } } },
    { t: 'Capacitación exprés', d: 'Responde una pregunta: si aciertas ganas 10 reactivos.', f: async j => { const p = sacar(); const ok = await responder(j, p, 20); if (ok) j.reactivos += 10; } },
    { t: 'Donación solidaria', d: 'Quien va de primero te regala 4 reactivos.', f: j => { const l = lider(); if (l !== j) { const n = Math.min(4, l.reactivos); l.reactivos -= n; j.reactivos += n; } } }
  ];

  // ---------- Estado ----------
  const lider = () => [...E.jug].sort((a, b) => b.sellos - a.sellos || b.reactivos - a.reactivos)[0];
  const ultima = () => E.ronda === E.rondas;
  function guardar() { try { if (E && E.fase !== 'fin') localStorage.setItem(K_GUARDADA, JSON.stringify(E)); } catch { } }
  function borrarGuardada() { try { localStorage.removeItem(K_GUARDADA); } catch { } }
  function leerGuardada() { try { const g = JSON.parse(localStorage.getItem(K_GUARDADA)); return g && g.dueño === LM.yo()?.id ? g : null; } catch { return null; } }

  function jugadorDesde(p, extra = {}) {
    return { id: p.id || 'cpu-' + Math.random().toString(36).slice(2, 7), pid: p.id || null, nombre: p.nombre, avatar: p.avatar, cpu: false, pinHash: null,
      pos: 0, reactivos: INICIAL, sellos: 0, aciertos: 0, preguntas: 0, mjGanados: 0, mjPuntos: 0, items: [], ...extra };
  }
  function habilidad(pid) {
    if (!pid) return .55 + Math.random() * .15;
    const r = LM.resumen(pid);
    return r.n >= 5 ? Math.min(.92, Math.max(.35, r.ok / r.n)) : .55 + Math.random() * .15;
  }
  const NOMBRES_CPU = ['Pipeta', 'Centrífuga', 'Micropipeta', 'Vórtex', 'Cubeta'];
  function rivalesAutomaticos(n, excluir) {
    const otros = barajar(Store.datos.players.filter(p => !excluir.includes(p.id)));
    const out = [];
    for (let k = 0; k < n; k++) {
      const p = otros[k];
      out.push(p ? jugadorDesde(p, { id: 'cpu-' + p.id, cpu: true, skill: habilidad(p.id), pid: null, nombreCorto: p.nombre.split(' ')[0] })
                 : jugadorDesde({ nombre: NOMBRES_CPU[k], avatar: avatarAleatorio() }, { cpu: true, skill: .5 + Math.random() * .2 }));
    }
    return out;
  }

  // ---------- Preguntas ----------
  function sacar(st) {
    const pool = (st ? PREGUNTAS.filter(p => p.st === st) : PREGUNTAS).filter(p => !E.usadas.includes(p.id));
    const p = (pool.length ? pool : PREGUNTAS)[Math.floor(Math.random() * (pool.length || PREGUNTAS.length))];
    E.usadas.push(p.id); return p;
  }

  // ---------- Vista: lobby ----------
  function vista(el) {
    raiz = el; vivo = true;
    if (E && E.fase !== 'fin') return pintarJuego();
    Musica.tema('menu');
    const g = leerGuardada();
    const yo = LM.yo();
    let invitados = [];
    const nombres = Store.datos.players.filter(p => p.id !== yo.id).map(p => `<option value="${esc(p.nombre)}">`).join('');
    el.innerHTML = `<section class="band piso"><div class="wrap lobby">
      <div class="lobby-intro">
        <h1>Ruta del Conocimiento</h1><p class="lema">Escuela de Formación Labmédico 2026</p>
        <p>Lanza el dado y recorre el laboratorio. Las casillas dan reactivos, hacen preguntas de la escuela o traen sorpresas del Dr. C. Junta 20 reactivos y cómprale un sello de calidad cuando pases por su casilla. Cada ronda termina con un minijuego de laboratorio. Gana quien tenga más sellos.</p>
        ${tableroSVG(true)}
      </div>
      <form class="panel lobby-form" id="f-lobby" novalidate>
        ${g ? `<div class="aviso" style="margin-bottom:16px">Tienes una partida sin terminar (ronda ${g.ronda} de ${g.rondas}).<div class="acciones" style="margin-top:8px"><button type="button" class="btn btn-pri" id="b-seguir">Continuar partida</button><button type="button" class="enlace" id="b-descartar">Descartarla</button></div></div>` : ''}
        <h2>Nueva partida</h2>
        <fieldset class="lobby-modo"><legend>¿Cómo van a jugar?</legend>
          <label><input type="radio" name="modo" value="solo" checked> <span><b>Solo</b><br><small>Tú contra 3 compañeros que maneja el juego</small></span></label>
          <label><input type="radio" name="modo" value="grupo"> <span><b>En grupo, en este dispositivo</b><br><small>De 2 a 4 personas por turnos; ideal para proyectar</small></span></label>
        </fieldset>
        <div id="grupo" hidden>
          <ul class="lobby-jug" id="lista-jug"></ul>
          <div class="lobby-add">
            <div class="campo"><label for="g-nombre">Compañero</label><input id="g-nombre" list="g-nombres" autocomplete="off"><datalist id="g-nombres">${nombres}</datalist></div>
            <div class="campo"><label for="g-pin">Su clave</label><input id="g-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div>
            <button type="button" class="btn btn-sec" id="b-add">Sumar a la partida</button>
          </div>
          <p class="error" id="g-err" role="alert"></p>
          <label class="lobby-check"><input type="checkbox" id="g-cpu" checked> Completar con compañeros automáticos hasta 4</label>
        </div>
        <fieldset class="lobby-modo"><legend>Duración</legend>
          <label><input type="radio" name="rondas" value="5"> <span><b>Rápida</b><br><small>5 rondas, unos 12 minutos</small></span></label>
          <label><input type="radio" name="rondas" value="8" checked> <span><b>Normal</b><br><small>8 rondas, unos 20 minutos</small></span></label>
        </fieldset>
        <button class="btn btn-oro" style="width:100%;margin-top:8px">Empezar la partida</button>
      </form></div></section>`;
    const lista = () => { $('#lista-jug').innerHTML = [yo, ...invitados.map(x => x.player)].map((p, i) => `<li>${avatarSVG(p.avatar)}<span>${esc(p.nombre)}</span>${i ? `<button type="button" class="enlace" data-q="${i - 1}">Quitar</button>` : '<small>tú</small>'}</li>`).join('');
      raiz.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { invitados.splice(+b.dataset.q, 1); lista(); })); };
    lista();
    raiz.querySelectorAll('input[name=modo]').forEach(r => r.addEventListener('change', () => { $('#grupo').hidden = r.value !== 'grupo' || !r.checked; if (r.value === 'solo' && r.checked) $('#grupo').hidden = true; }));
    $('#b-add').addEventListener('click', async () => {
      const err = $('#g-err'), nombre = $('#g-nombre').value, pin = $('#g-pin').value;
      if (invitados.length >= 3) { err.textContent = 'La partida admite 4 jugadores.'; return; }
      if (!nombre.trim() || !pin) { err.textContent = 'Escribe el nombre y la clave del compañero.'; return; }
      err.textContent = 'Verificando…';
      try {
        const v = await Store.verificar(nombre, pin);
        if (v.player.id === yo.id || invitados.some(x => x.player.id === v.player.id)) throw new Error('Esa persona ya está en la partida.');
        invitados.push(v); err.textContent = ''; $('#g-nombre').value = ''; $('#g-pin').value = ''; lista();
      } catch (e) { err.textContent = e.message; }
    });
    $('#b-seguir')?.addEventListener('click', () => { E = g; pintarJuego(); bucle(); });
    $('#b-descartar')?.addEventListener('click', () => { borrarGuardada(); vista(el); });
    $('#f-lobby').addEventListener('submit', ev => {
      ev.preventDefault();
      const modo = raiz.querySelector('input[name=modo]:checked').value, rondas = +raiz.querySelector('input[name=rondas]:checked').value;
      let jug = [jugadorDesde(yo, { pinHash: null })];
      if (modo === 'grupo') {
        jug.push(...invitados.map(v => jugadorDesde(v.player, { pinHash: v.pinHash })));
        if ($('#g-cpu').checked) jug.push(...rivalesAutomaticos(4 - jug.length, jug.map(j => j.id)));
        if (jug.length < 2) { $('#g-err').textContent = 'Suma al menos un compañero o activa los compañeros automáticos.'; return; }
      } else jug.push(...rivalesAutomaticos(3, [yo.id]));
      iniciar(barajar(jug), rondas);
    });
  }

  function iniciar(jug, rondas) {
    E = { dueño: LM.yo().id, jug, ronda: 1, rondas, turno: 0, sello: LUGARES_SELLO[Math.floor(Math.random() * LUGARES_SELLO.length)], fase: 'dado',
      usadas: [], ultimoMj: null, log: [], inicio: Date.now() };
    log('Empieza la partida. El orden de turnos se sorteó.');
    guardar(); pintarJuego(); bucle();
  }

  // ---------- Dibujo del tablero ----------
  function casillaSVG(i) {
    const [x, y] = POS[i], t = TIPOS[i];
    if (t.startsWith('preg:')) { const e = LM.EST[t.slice(5)];
      return `<g><circle cx="${x}" cy="${y}" r="30" fill="${e.tapa}" stroke="#fff" stroke-width="4"/><g transform="translate(${x - 14} ${y - 14}) scale(1.17)" color="#fff">${LM.icono(e.icono).replace('<svg ', '<svg width="24" height="24" ')}</g><title>Pregunta de ${esc(e.nombre)}</title></g>`; }
    const est = { mas: ['#1aa7d9', '+3', 'Ganas reactivos'], menos: ['#c8323c', '−3', 'Pierdes reactivos'], evento: ['#f2b632', '!', 'Evento del Dr. C'], duelo: ['#5d3fd3', 'VS', 'Duelo con un rival'] }[t];
    return `<g><circle cx="${x}" cy="${y}" r="30" fill="${est[0]}" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 8}" text-anchor="middle" class="cas-txt" fill="${t === 'evento' ? '#2b1d00' : '#fff'}">${est[1]}</text><title>${est[2]}</title></g>`;
  }
  function tableroSVG(mini) {
    const ruta = POS.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ') + ' Z';
    const banco = (x, y, cols) => `<g><rect x="${x}" y="${y}" width="250" height="64" rx="10" fill="#e9eff5" stroke="#9fb3c8" stroke-width="2"/>${cols.map((c, k) => `<circle cx="${x + 26 + k * 28}" cy="${y + 22}" r="8" fill="${c}" stroke="#fff" stroke-width="2"/>`).join('')}<rect x="${x + 16}" y="${y + 40}" width="218" height="10" rx="5" fill="#c4d1de"/></g>`;
    const caps = LM.ESTACIONES.map(e => e.tapa);
    return `<svg class="tablero${mini ? ' mini' : ''}" viewBox="0 0 1000 643" role="img" aria-label="Tablero de la Ruta del Conocimiento: ${N} casillas alrededor del laboratorio">
      <defs><pattern id="baldosa" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#0d4378"/><path d="M48 0H0V48" fill="none" stroke="rgba(255,255,255,.07)"/></pattern>
      <clipPath id="clipdrc"><circle cx="500" cy="321" r="64"/></clipPath></defs>
      <rect width="1000" height="643" rx="26" fill="url(#baldosa)"/>
      <path d="${ruta}" fill="none" stroke="#082c54" stroke-width="40" stroke-linejoin="round"/>
      <path d="${ruta}" fill="none" stroke="#d6e4f2" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round" opacity=".5"/>
      ${banco(200, 168, caps.slice(0, 8))}${banco(550, 168, caps.slice(1, 9))}${banco(200, 412, caps.slice(2, 9))}${banco(550, 412, caps.slice(0, 7))}
      <circle cx="500" cy="321" r="76" fill="#081f3d" stroke="#f2b632" stroke-width="5"/>
      <image href="assets/drc-cara.jpg" x="436" y="257" width="128" height="128" clip-path="url(#clipdrc)"/>
      <text x="500" y="428" text-anchor="middle" class="ofi-txt">Oficina del Dr. C</text>
      ${POS.map((_, i) => casillaSVG(i)).join('')}
      <text x="${POS[0][0]}" y="${POS[0][1] - 40}" text-anchor="middle" class="ofi-txt">Recepción</text>
      <g id="g-sello">${mini ? '' : selloSVG()}</g>
      <g id="g-fichas"></g>
    </svg>`;
  }
  function selloSVG() {
    const [x, y] = POS[E.sello];
    return `<g class="sello" transform="translate(${x} ${y - 52})"><circle r="25" fill="#081f3d" stroke="#f2b632" stroke-width="4"/><clipPath id="clipsello"><circle r="21"/></clipPath><image href="assets/drc-cara.jpg" x="-21" y="-21" width="42" height="42" clip-path="url(#clipsello)"/><path d="M-7 23 L0 34 L7 23" fill="#f2b632"/><title>El Dr. C vende sellos aquí</title></g>`;
  }
  function pintarFichas() {
    const g = $('#g-fichas'); if (!g) return;
    const ocup = {};
    g.innerHTML = E.jug.map((j, k) => {
      const n = ocup[j.pos] = (ocup[j.pos] || 0) + 1, [ox, oy] = OFFS[(n - 1) % 4], [x, y] = POS[j.pos];
      return `<g class="ficha${k === E.turno ? ' activa' : ''}" style="transform:translate(${x + ox}px,${y + oy}px)"><circle r="23" fill="${k === E.turno ? '#f2b632' : '#fff'}"/>${avatarSVG(j.avatar).replace('<svg ', '<svg x="-21" y="-23" width="42" height="46" ')}</g>`;
    }).join('');
  }
  const icoReact = '<svg viewBox="0 0 16 22" aria-hidden="true" class="ico-r"><rect x="3" y="0" width="10" height="4" rx="1" fill="#1aa7d9"/><path d="M4 4h8v13a4 4 0 0 1-8 0z" fill="#fff" stroke="#9fb0c2"/><path d="M4 11h8v6a4 4 0 0 1-8 0z" fill="#1aa7d9"/></svg>';
  const icoSello = '<svg viewBox="0 0 22 22" aria-hidden="true" class="ico-s"><circle cx="11" cy="11" r="10" fill="#f2b632"/><path d="M6.5 11.5l3 3 6-6.5" stroke="#2b1d00" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  function pintarHUD() {
    const h = $('#hud-jug'); if (!h) return;
    h.innerHTML = E.jug.map((j, k) => `<li class="${k === E.turno ? 'activo' : ''}">${avatarSVG(j.avatar)}<div><b>${esc(j.nombre)}</b>${j.cpu ? '<small>automático</small>' : ''}</div>
      <span class="hud-num" title="Sellos de calidad">${icoSello}${j.sellos}</span><span class="hud-num" title="Reactivos">${icoReact}${j.reactivos}</span></li>`).join('');
    $('#hud-ronda').textContent = `Ronda ${Math.min(E.ronda, E.rondas)} de ${E.rondas}${ultima() ? ': última ronda, las casillas valen doble' : ''}`;
    $('#hud-log').innerHTML = E.log.slice(-4).map(t => `<li>${esc(t)}</li>`).join('');
  }
  function pintarJuego() {
    Musica.tema('tablero');
    raiz.innerHTML = `<section class="band piso corrida-band"><div class="wrap corrida">
      <div class="tab-caja">${tableroSVG(false)}
        <ul class="leyenda-cas"><li><i style="background:#1aa7d9"></i>Ganas 3</li><li><i style="background:#c8323c"></i>Pierdes 3</li><li><i style="background:conic-gradient(#7b4fb0 0 33%,#2f9e5b 0 66%,#e0a91c 0)"></i>Pregunta del mesón (+5)</li><li><i style="background:#f2b632"></i>Evento del Dr. C</li><li><i style="background:#5d3fd3"></i>Duelo</li></ul></div>
      <aside class="hud"><p class="hud-ronda" id="hud-ronda"></p><ul class="hud-jug" id="hud-jug"></ul>
        <div class="accion" id="accion" aria-live="polite"></div><ul class="hud-log" id="hud-log" aria-label="Lo último que pasó"></ul>
        <button class="enlace" id="b-pausa" type="button">Pausar y volver después</button></aside>
    </div></section>`;
    pintarFichas(); pintarHUD();
    $('#b-pausa').addEventListener('click', () => { guardar(); vivo = false; E = null; LM.toast('Partida guardada. La encuentras al volver a la Ruta del Conocimiento.'); LM.irA('#laboratorio'); });
  }
  function log(t) { E.log.push(t); if (E.log.length > 30) E.log.shift(); pintarHUD(); }
  const accion = html => { const a = $('#accion'); if (a) a.innerHTML = html; return a; };

  // ---------- Ventanas ----------
  function ventana(html, clase = '') {
    const f = document.createElement('div'); f.className = 'modal-fondo';
    f.innerHTML = `<div class="modal ${clase}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(f);
    setTimeout(() => f.querySelector('button')?.focus(), 40);
    return { el: f.firstChild, cerrar: () => f.remove() };
  }
  function elegir(html, botones, clase) {
    return new Promise(res => {
      const v = ventana(html + `<div class="acciones">${botones.map((b, i) => `<button class="btn ${b.c || 'btn-sec'}" data-i="${i}">${esc(b.t)}</button>`).join('')}</div>`, clase);
      v.el.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { v.cerrar(); res(botones[+b.dataset.i].v); }));
    });
  }
  const mini = j => `<span class="mini-av">${avatarSVG(j.avatar)}</span>`;

  // ---------- Dado y movimiento ----------
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const cara = n => `<div class="dado" aria-label="Dado: ${n}">${Array.from({ length: 9 }, (_, i) => `<span${PIPS[n].includes(i) ? ' class="p"' : ''}></span>`).join('')}</div>`;
  async function tirarDado(j) {
    const n = 1 + Math.floor(Math.random() * 6);
    const a = accion(`<p class="acc-t">${mini(j)} ${esc(j.nombre)} lanza el dado</p><div id="dado-box">${cara(1)}</div>`);
    if (!LM.reducido) for (let k = 0; k < 9; k++) { a.querySelector('#dado-box').innerHTML = cara(1 + Math.floor(Math.random() * 6)); Musica.sfx('dado'); await espera(70); }
    a.querySelector('#dado-box').innerHTML = cara(n);
    await espera(350);
    return n;
  }
  async function mover(j, pasos, revisaSello) {
    const dir = Math.sign(pasos);
    for (let k = 0; k < Math.abs(pasos); k++) {
      if (!vivo) return;
      j.pos = (j.pos + dir + N) % N;
      pintarFichas(); Musica.sfx('paso'); await espera(230);
      if (revisaSello && dir > 0 && j.pos === E.sello) await ofrecerSello(j);
    }
  }
  async function ofrecerSello(j) {
    if (j.reactivos < COSTO_SELLO) { log(`${j.nombre} pasó por el Dr. C, pero le faltan ${COSTO_SELLO - j.reactivos} reactivos para un sello.`); return; }
    const compra = j.cpu ? true : await elegir(`<div class="modal-drc"><img src="assets/drc-cara.jpg" alt="Dr. C"><div><h2>¿Un sello de calidad?</h2><p>${esc(j.nombre)}, tienes ${j.reactivos} reactivos. Te vendo un sello por ${COSTO_SELLO}.</p></div></div>`,
      [{ t: 'Comprar el sello', v: true, c: 'btn-oro' }, { t: 'Ahora no', v: false }]);
    if (!compra) return;
    j.reactivos -= COSTO_SELLO; j.sellos++; Musica.sfx('sello');
    const otros = LUGARES_SELLO.filter(p => p !== E.sello);
    E.sello = otros[Math.floor(Math.random() * otros.length)];
    $('#g-sello').innerHTML = selloSVG();
    log(`${j.nombre} compró un sello de calidad. El Dr. C se cambió de casilla.`);
    LM.toast(`${j.nombre} ganó un sello de calidad`);
  }

  // ---------- Preguntas en el tablero ----------
  function responder(j, p, seg) {
    if (j.cpu) {
      const ok = Math.random() < j.skill;
      j.preguntas++; if (ok) j.aciertos++;
      log(`${j.nombre} respondió una pregunta de ${LM.EST[p.st].nombre}: ${ok ? 'correcta' : 'incorrecta'}.`);
      return espera(500).then(() => ok);
    }
    return new Promise(res => {
      const ops = p.o === VF ? p.o.map((t, i) => ({ t, ok: i === p.a })) : barajar(p.o.map((t, i) => ({ t, ok: i === p.a })));
      const s = LM.SES[p.s], e = LM.EST[p.st];
      const v = ventana(`<div class="mq-cab">${mini(j)}<span><b>${esc(j.nombre)}</b>, pregunta de ${esc(e.nombre)}</span></div>
        <div class="tiempo claro"><i></i></div><p class="nota">Sesión del ${LM.fechaLarga(s.f)}</p><h2 class="mq-q">${esc(p.q)}</h2>
        <div class="opciones${p.o === VF ? ' vf' : ''}">${ops.map((o, k) => `<button class="op" data-k="${k}"><b>${p.o === VF ? o.t[0] : 'ABCD'[k]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div class="mq-retro"></div>`, 'modal-q');
      const t0 = Date.now(), barra = v.el.querySelector('.tiempo i');
      let listo = false;
      const fin = k => {
        if (listo) return; listo = true; clearInterval(reloj);
        const ok = k !== null && ops[k].ok, ms = Date.now() - t0;
        j.items.push({ q: p.id, ok, ms }); j.preguntas++; if (ok) j.aciertos++;
        Musica.sfx(ok ? 'acierto' : 'error');
        v.el.querySelectorAll('.op').forEach((b, i) => { b.disabled = true; if (ops[i].ok) b.classList.add('correcta'); else if (i === k) b.classList.add('erronea'); });
        v.el.querySelector('.mq-retro').innerHTML = `<div class="retro ${ok ? 'bien' : 'malo'}"><strong>${ok ? 'Correcto' : k === null ? 'Se acabó el tiempo' : 'Incorrecto'}</strong><p style="margin:.3em 0 0">${esc(p.e)}</p></div><div class="acciones"><span></span><button class="btn btn-pri" id="mq-ok">Continuar</button></div>`;
        const b = v.el.querySelector('#mq-ok'); b.focus(); b.addEventListener('click', () => { v.cerrar(); log(`${j.nombre} ${ok ? 'acertó' : 'falló'} una pregunta de ${e.nombre}.`); res(ok); });
      };
      const reloj = setInterval(() => { const q = 1 - (Date.now() - t0) / (seg * 1000); barra.style.transform = `scaleX(${Math.max(0, q)})`; if (q <= 0) fin(null); }, 100);
      v.el.querySelectorAll('.op').forEach(b => b.addEventListener('click', () => fin(+b.dataset.k)));
    });
  }

  // ---------- Casillas ----------
  async function resolverCasilla(j) {
    const t = TIPOS[j.pos], x2 = ultima() ? 2 : 1;
    if (t === 'mas') { j.reactivos += 3 * x2; log(`${j.nombre} cayó en casilla azul: +${3 * x2} reactivos.`); }
    else if (t === 'menos') { const n = Math.min(j.reactivos, 3 * x2); j.reactivos -= n; log(`${j.nombre} cayó en casilla roja: −${n} reactivos.`); }
    else if (t.startsWith('preg:')) { const ok = await responder(j, sacar(t.slice(5)), 25); if (ok) j.reactivos += 5 * x2; }
    else if (t === 'evento') {
      const ev = EVENTOS[Math.floor(Math.random() * EVENTOS.length)];
      if (j.cpu) { log(`Evento del Dr. C para ${j.nombre}: ${ev.t}. ${ev.d}`); await espera(700); }
      else await elegir(`<div class="modal-drc"><img src="assets/drc-cara.jpg" alt="Dr. C"><div><h2>${esc(ev.t)}</h2><p>${esc(ev.d)}</p></div></div>`, [{ t: 'Entendido', v: 1, c: 'btn-pri' }]);
      await ev.f(j);
      if (!j.cpu) log(`${j.nombre}: ${ev.t}.`);
    }
    else if (t === 'duelo') await duelo(j);
    pintarHUD();
  }
  async function duelo(j) {
    const rivales = E.jug.filter(x => x !== j);
    const rival = j.cpu ? lider() === j ? rivales[0] : lider()
      : await elegir(`<h2>Duelo</h2><p>Escoge a quién retas. Si aciertas la pregunta le quitas 5 reactivos; si fallas, le das 3.</p>`, rivales.map(r => ({ t: `${r.nombre} (${r.reactivos})`, v: r })));
    log(`${j.nombre} reta a duelo a ${rival.nombre}.`);
    const ok = await responder(j, sacar(), 15);
    if (ok) { const n = Math.min(5, rival.reactivos); rival.reactivos -= n; j.reactivos += n; log(`${j.nombre} gana el duelo y se lleva ${n} reactivos.`); }
    else { const n = Math.min(3, j.reactivos); j.reactivos -= n; rival.reactivos += n; log(`${j.nombre} pierde el duelo y entrega ${n} reactivos.`); }
  }

  // ---------- Bucle de turnos ----------
  async function bucle() {
    while (vivo && E && E.fase !== 'fin') {
      const j = E.jug[E.turno];
      pintarFichas(); pintarHUD();
      if (j.cpu) { accion(`<p class="acc-t">${mini(j)} Turno de ${esc(j.nombre)}</p>`); await espera(600); }
      else await new Promise(res => {
        const a = accion(`<p class="acc-t">${mini(j)} Turno de ${esc(j.nombre)}</p>${E.jug.filter(x => !x.cpu).length > 1 ? '<p class="nota">Pásale el dispositivo.</p>' : ''}<button class="btn btn-oro btn-dado" id="b-dado">Lanzar el dado</button>`);
        a.querySelector('#b-dado').addEventListener('click', res, { once: true }); a.querySelector('#b-dado').focus({ preventScroll: true });
      });
      if (!vivo) return;
      const n = await tirarDado(j);
      log(`${j.nombre} sacó ${n}.`);
      await mover(j, n, true);
      if (!vivo) return;
      await resolverCasilla(j);
      E.turno++;
      if (E.turno >= E.jug.length) {
        E.turno = 0;
        await rondaMinijuego();
        if (!vivo) return;
        E.ronda++;
        if (E.ronda > E.rondas) { await final(); return; }
        if (ultima()) await elegir(`<div class="modal-drc"><img src="assets/drc-cara.jpg" alt="Dr. C"><div><h2>Última ronda</h2><p>En esta ronda las casillas valen el doble. ¡Todo puede cambiar!</p></div></div>`, [{ t: 'A jugar', v: 1, c: 'btn-oro' }]);
      }
      guardar();
    }
  }

  // ---------- Minijuegos ----------
  async function rondaMinijuego() {
    const opciones = MINIJUEGOS.filter(m => m.id !== E.ultimoMj), mj = opciones[Math.floor(Math.random() * opciones.length)];
    E.ultimoMj = mj.id;
    const v = ventana(`<h2>Minijuego de la ronda</h2><p class="ruleta" aria-live="polite">…</p>`);
    const r = v.el.querySelector('.ruleta');
    if (!LM.reducido) for (let k = 0; k < 12; k++) { r.textContent = MINIJUEGOS[k % MINIJUEGOS.length].nombre; await espera(90); }
    r.textContent = mj.nombre; await espera(700); v.cerrar();
    Musica.tema('minijuego');
    const res = [];
    for (const j of E.jug) {
      if (!vivo) return;
      if (j.cpu) res.push({ j, p: Math.max(0, Math.round(mj.max * (0.25 + 0.7 * j.skill) * (0.75 + Math.random() * 0.4))) });
      else { const out = await jugarMinijuego(mj, j); j.items.push(...out.items); res.push({ j, p: out.puntos }); }
    }
    res.sort((a, b) => b.p - a.p);
    const premios = [10, 5, 2, 0];
    let lugar = 0;
    res.forEach((x, i) => { if (i && x.p < res[i - 1].p) lugar = i; x.lugar = lugar; x.premio = x.p > 0 ? premios[lugar] : 0; x.j.reactivos += x.premio; x.j.mjPuntos += x.p; if (lugar === 0 && x.p > 0) x.j.mjGanados++; });
    Musica.tema('tablero'); Musica.sfx('premio');
    await elegir(`<h2>${esc(mj.nombre)}: resultados</h2><ol class="res-mj">${res.map(x => `<li>${mini(x.j)}<span>${esc(x.j.nombre)}</span><b>${x.p} pts</b><span class="premio">+${x.premio} ${icoReact}</span></li>`).join('')}</ol>`, [{ t: 'Seguir la partida', v: 1, c: 'btn-pri' }]);
    log(`${res[0].j.nombre} ganó el minijuego ${mj.nombre}.`);
    pintarHUD(); guardar();
  }

  function jugarMinijuego(mj, j) {
    return new Promise(res => {
      const capa = document.createElement('div'); capa.className = 'mj-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true');
      const e = LM.EST[mj.st];
      capa.innerHTML = `<div class="mj-caja" style="--tapa:${e.tapa}"><div class="mj-cab"><span class="cap"></span><h2>${esc(mj.nombre)}</h2><span class="mj-quien">${mini(j)}${esc(j.nombre)}</span><span class="marcador" id="mj-pts">0 pts</span></div>
        <div class="tiempo claro"><i></i></div><div class="mj-cuerpo"><div class="mj-intro"><p>${esc(mj.instr)}</p>${E.jug.filter(x => !x.cpu).length > 1 ? `<p><b>Turno de ${esc(j.nombre)}.</b> Pásale el dispositivo.</p>` : ''}<button class="btn btn-oro" id="mj-go">Estoy listo</button></div></div></div>`;
      document.body.append(capa);
      const cuerpo = capa.querySelector('.mj-cuerpo'), barra = capa.querySelector('.tiempo i'), pts = capa.querySelector('#mj-pts');
      capa.querySelector('#mj-go').focus();
      capa.querySelector('#mj-go').addEventListener('click', async () => {
        for (const n of [3, 2, 1]) { cuerpo.innerHTML = `<p class="cuenta">${n}</p>`; await espera(450); }
        let puntos = 0, activo = true, t0 = Date.now(), hook = null, reloj;
        const items = [];
        const restante = () => Math.max(0, Math.round(mj.seg - (Date.now() - t0) / 1000));
        const api = {
          sumar(n) { if (n) Musica.sfx(n > 0 ? 'clic' : 'error'); puntos = Math.max(0, puntos + n); pts.textContent = puntos + ' pts'; },
          item(id, s, ok) { items.push({ q: 'mg-' + id, s, ok, ms: 0 }); },
          vivo: () => activo, restante,
          fin(msg) {
            if (!activo) return; activo = false; clearInterval(reloj); hook?.alAcabar?.(); Musica.sfx('premio');
            const cap = document.createElement('div'); cap.className = 'mj-final';
            cap.innerHTML = `<p class="cuenta">${esc(msg || '¡Tiempo!')}</p><p>${esc(j.nombre)} hizo <b>${puntos} puntos</b>.</p><button class="btn btn-pri">Continuar</button>`;
            cuerpo.append(cap); const b = cap.querySelector('button'); b.focus();
            b.addEventListener('click', () => { capa.remove(); res({ puntos, items }); });
          }
        };
        cuerpo.innerHTML = '';
        hook = mj.jugar(cuerpo, api);
        reloj = setInterval(() => { const q = 1 - (Date.now() - t0) / (mj.seg * 1000); barra.style.transform = `scaleX(${Math.max(0, q)})`; if (q <= 0) api.fin(); }, 100);
      }, { once: true });
    });
  }

  // ---------- Final ----------
  async function final() {
    E.fase = 'fin';
    Musica.tema('fanfarria');
    const bonos = [];
    const maxMj = Math.max(...E.jug.map(j => j.mjGanados)), maxAc = Math.max(...E.jug.map(j => j.aciertos));
    if (maxMj > 0) E.jug.filter(j => j.mjGanados === maxMj).forEach(j => { j.sellos++; bonos.push(`${j.nombre}: sello por ganar más minijuegos (${maxMj}).`); });
    if (maxAc > 0) E.jug.filter(j => j.aciertos === maxAc).forEach(j => { j.sellos++; bonos.push(`${j.nombre}: sello por más preguntas acertadas en el tablero (${maxAc}).`); });
    const orden = [...E.jug].sort((a, b) => b.sellos - a.sellos || b.reactivos - a.reactivos);
    let puesto = 0; orden.forEach((j, i) => { if (i && (j.sellos < orden[i - 1].sellos || j.reactivos < orden[i - 1].reactivos)) puesto = i; j.puesto = puesto + 1; });
    borrarGuardada();
    const seg = Math.round((Date.now() - E.inicio) / 1000);
    const guardados = [];
    for (const j of E.jug.filter(x => !x.cpu && x.pid)) {
      const correctas = j.items.filter(x => x.ok).length;
      const attempt = { playerId: j.pid, station: 'fiesta', fecha: new Date().toISOString(), score: correctas * 50 + j.sellos * 100 + (j.puesto === 1 ? 200 : 0),
        correct: correctas, total: j.items.length, stars: j.sellos, maxRacha: j.puesto, duracion: seg, answers: j.items };
      guardados.push(Store.guardarPartida(attempt, j.pinHash || undefined).then(ok => ({ j, ok, score: attempt.score })));
    }
    const podio = orden.slice(0, 3);
    raiz.innerHTML = `<section class="band piso"><div class="wrap final-corrida">
      <h1>${esc(orden[0].nombre)} gana la Ruta del Conocimiento</h1>
      <div class="podio">${[podio[1], podio[0], podio[2]].filter(Boolean).map(j => `<div class="podio-p p${j.puesto}">${avatarSVG(j.avatar, j.nombre)}<b>${esc(j.nombre)}</b><span>${j.sellos} ${j.sellos === 1 ? 'sello' : 'sellos'}, ${j.reactivos} reactivos</span><div class="podio-base">${j.puesto}</div></div>`).join('')}</div>
      <div class="dos"><div class="caja"><h2>Tabla final</h2><div class="scroll"><table><thead><tr><th>Puesto</th><th>Jugador</th><th class="n">Sellos</th><th class="n">Reactivos</th><th class="n">Preguntas</th><th class="n">Minijuegos ganados</th></tr></thead><tbody>
        ${orden.map(j => `<tr><td class="puesto">${j.puesto}</td><td><span class="quien">${avatarSVG(j.avatar)}${esc(j.nombre)}</span></td><td class="n">${j.sellos}</td><td class="n">${j.reactivos}</td><td class="n">${j.aciertos}/${j.preguntas}</td><td class="n">${j.mjGanados}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="caja"><h2>Sellos de bonificación</h2>${bonos.length ? `<ul>${bonos.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : '<p>Nadie ganó bonificaciones.</p>'}<p class="nota" id="fin-guardado">Guardando resultados…</p>
        <div class="acciones"><button class="btn btn-oro" id="b-otra">Jugar otra partida</button><a class="btn btn-sec" href="#avance">Ver mi avance</a></div></div></div>
    </div></section>`;
    $('#b-otra').addEventListener('click', () => { E = null; vista(raiz); });
    const r = await Promise.all(guardados);
    const nota = $('#fin-guardado');
    if (nota) nota.textContent = !r.length ? 'Las partidas de invitados no se guardan.' : r.every(x => x.ok) ? `Resultados guardados para ${r.map(x => x.j.nombre.split(' ')[0]).join(', ')}.` : 'Sin conexión: los resultados quedaron en este equipo y se enviarán después.';
    E = null;
  }

  function detener() {
    vivo = false;
    document.querySelectorAll('.modal-fondo,.mj-capa').forEach(x => x.remove());
    if (E && E.fase !== 'fin') guardar();
    E = null;
  }

  return { vista, detener };
})();
