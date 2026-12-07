/* =====================================================================
   Música y efectos de sonido, estilo consola de 8 bits.
   Todas las melodías son composiciones originales para este juego y se
   sintetizan en el navegador (Web Audio): no hay archivos de audio.

   Notación de cada pista: notas separadas por espacios, una por corchea.
     C5, F#4, Bb3 = nota y octava ·  .  = sostiene la nota anterior  ·  - = silencio
   Batería (se repite por compás): k = bombo, s = redoblante, h = platillo.
   ===================================================================== */
const Musica = (() => {
  const K = 'labmedico-musica';
  const PISTAS = {
    // Tablero: alegre y aventurero, en Do mayor
    tablero: { bpm: 144, bateria: 'k h s h k k s h',
      lead: `E5 G5 C6 G5 E5 G5 A5 G5  E5 . C5 E5 A5 . G5 E5  F5 A5 C6 A5 F5 . E5 F5  G5 . D5 G5 B5 . A5 G5
             E5 G5 C6 . D6 C6 B5 A5  C6 . A5 . E5 . A5 B5  C6 A5 F5 A5 B5 G5 D5 B4  C5 . G4 . C5 - - -`,
      bajo: `C3 - C4 - C3 - C4 C3  A2 - A3 - A2 - A3 A2  F2 - F3 - F2 - F3 F2  G2 - G3 - G2 - G3 G2
             C3 - C4 - C3 - C4 C3  A2 - A3 - A2 - A3 A2  F2 - F3 - G2 - G3 -  C3 - G2 - C3 - - -` },
    // Minijuego: rápido y con tensión, en La menor
    minijuego: { bpm: 168, bateria: 'k h s h k h s s',
      lead: `A4 C5 E5 A5 G5 E5 C5 E5  G4 B4 D5 G5 F5 D5 B4 D5  F4 A4 C5 F5 E5 C5 A4 C5  E4 G#4 B4 E5 D5 B4 G#4 B4
             A5 . E5 . C5 . E5 A5  G5 . D5 . B4 . D5 G5  F5 E5 D5 C5 B4 C5 D5 E5  E5 . B4 . G#4 . B4 .`,
      bajo: `A2 A3 A2 A3 A2 A3 A2 A3  G2 G3 G2 G3 G2 G3 G2 G3  F2 F3 F2 F3 F2 F3 F2 F3  E2 E3 E2 E3 E2 E3 E2 E3` },
    // Menú y podio: tranquilo, en Fa mayor
    menu: { bpm: 112, bateria: 'k - h - s - h -',
      lead: `A4 . C5 . F5 . E5 C5  D5 . . F5 A5 . G5 F5  D5 . F5 . Bb5 . A5 G5  E5 . G5 . C6 . . .
             A5 . G5 F5 C5 . A4 .  F5 . E5 D5 A4 . . .  Bb4 D5 F5 Bb5 A5 F5 D5 F5  G5 . E5 . C5 . . .`,
      bajo: `F2 . C3 . F3 . C3 .  D2 . A2 . D3 . A2 .  Bb1 . F2 . Bb2 . F2 .  C2 . G2 . C3 . G2 .` },
    // Entrenamiento por mesones y reto del Dr. C: concentrado, en Re menor
    meson: { bpm: 132, bateria: 'k - h k s - h -',
      lead: `D5 - F5 A5 - G5 F5 E5  C5 - E5 G5 - F5 E5 D5  Bb4 - D5 F5 - E5 D5 C5  A4 . C#5 . E5 . A5 .
             D5 - F5 A5 - C6 A5 G5  F5 - G5 A5 - E5 D5 C5  Bb4 D5 F5 Bb5 A5 G5 F5 E5  D5 . . . A4 . . .`,
      bajo: `D3 D3 - D3 A2 - D3 -  C3 C3 - C3 G2 - C3 -  Bb2 Bb2 - Bb2 F2 - Bb2 -  A2 A2 - A2 E2 - A2 -
             D3 D3 - D3 A2 - D3 -  F2 F2 - F2 C3 - F2 -  Bb2 Bb2 - Bb2 F2 - Bb2 -  D3 . . . A2 . . .` },
    // Fanfarria de victoria: suena una vez y sigue el menú
    fanfarria: { bpm: 140, bateria: 'k - - - s - - -', unaVez: true, luego: 'menu',
      lead: `G4 C5 E5 G5 . E5 G5 .  A5 . . F5 A5 C6 . .  B5 . G5 . D6 . B5 .  C6 . . . . . - -`,
      bajo: `C3 . . . C3 . . .  F2 . . . F2 . . .  G2 . . . G2 . . .  C3 . . . . . - -` }
  };

  let ctx = null, master, musGain, sfxGain, onda, ruido;
  let encendida = (() => { try { return localStorage.getItem(K) !== 'off'; } catch { return true; } })();
  let deseada = null, actual = null, timer = null, paso = 0, siguiente = 0;

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); const midi = (+m[3] + 1) * 12 + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * 2 ** ((midi - 69) / 12); };
  // Convierte la notación en eventos { paso, f, largo }
  function eventos(txt) {
    const t = txt.trim().split(/\s+/), ev = [];
    t.forEach((x, i) => {
      if (x === '.') { if (ev.length && ev.at(-1).paso + ev.at(-1).largo === i) ev.at(-1).largo++; return; }
      if (x !== '-') ev.push({ paso: i, f: freq(x), largo: 1 });
    });
    return { ev, n: t.length };
  }
  const CACHE = {};
  const pista = nombre => CACHE[nombre] || (CACHE[nombre] = { ...PISTAS[nombre], L: eventos(PISTAS[nombre].lead), B: eventos(PISTAS[nombre].bajo), D: PISTAS[nombre].bateria.split(' ') });

  function iniciarAudio() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = encendida ? 1 : 0; master.connect(ctx.destination);
    musGain = ctx.createGain(); musGain.gain.value = .13; musGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = .22; sfxGain.connect(master);
    // onda de pulso al 25 %, el timbre típico de las consolas de 8 bits
    const N = 32, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * .25);
    onda = ctx.createPeriodicWave(re, im);
    ruido = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  function tono(tipo, f, t, dur, vol, destino) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (tipo === 'pulso') o.setPeriodicWave(onda); else o.type = tipo;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006);
    g.gain.setValueAtTime(vol, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur * .95);
    o.connect(g); g.connect(destino); o.start(t); o.stop(t + dur);
  }
  function golpe(tipo, t, destino) {
    if (tipo === 'k') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .14);
      o.connect(g); g.connect(destino); o.start(t); o.stop(t + .15);
      return;
    }
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), dur = tipo === 's' ? .12 : .035;
    s.buffer = ruido; fl.type = 'highpass'; fl.frequency.value = tipo === 's' ? 1200 : 7000;
    g.gain.setValueAtTime(tipo === 's' ? .45 : .18, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(destino); s.start(t); s.stop(t + dur + .01);
  }

  // Programador con anticipación: agenda las corcheas que caen en los próximos 120 ms
  function programar() {
    if (!actual) return;
    const p = pista(actual), dur = 60 / p.bpm / 2, largo = Math.max(p.L.n, p.B.n);
    while (siguiente < ctx.currentTime + .12) {
      if (p.unaVez && paso >= largo) { const luego = p.luego; actual = null; detenerTimer(); if (luego) tema(luego); return; }
      const iL = paso % p.L.n, iB = paso % p.B.n, iD = paso % p.D.length;
      p.L.ev.filter(e => e.paso === iL).forEach(e => tono('pulso', e.f, siguiente, e.largo * dur, .55, musGain));
      p.B.ev.filter(e => e.paso === iB).forEach(e => tono('triangle', e.f, siguiente, e.largo * dur, .9, musGain));
      if (p.D[iD] !== '-') golpe(p.D[iD], siguiente, musGain);
      siguiente += dur; paso++;
    }
  }
  const detenerTimer = () => { clearInterval(timer); timer = null; };

  // Cambia la música de fondo. null = silencio.
  function tema(nombre) {
    deseada = nombre;
    if (!ctx || nombre === actual) return;
    detenerTimer(); actual = nombre; paso = 0;
    if (!nombre) return;
    siguiente = ctx.currentTime + .06;
    timer = setInterval(programar, 25); programar();
  }

  // Efectos de sonido cortos
  const SFX = {
    acierto: [['pulso', 'E5', 0, .08], ['pulso', 'B5', .08, .16]],
    error: [['square', 'G3', 0, .12], ['square', 'D3', .12, .22]],
    paso: [['triangle', 'C6', 0, .05]],
    dado: [['k']],
    sello: [['pulso', 'C5', 0, .07], ['pulso', 'E5', .07, .07], ['pulso', 'G5', .14, .07], ['pulso', 'C6', .21, .25]],
    premio: [['pulso', 'G5', 0, .07], ['pulso', 'C6', .07, .18]],
    clic: [['triangle', 'G5', 0, .04]]
  };
  function sfx(nombre) {
    if (!ctx || !encendida || !SFX[nombre]) return;
    const t = ctx.currentTime + .01;
    SFX[nombre].forEach(([tipo, n, d = 0, dur]) => tipo === 'k' ? golpe('h', t + d, sfxGain) : tono(tipo, freq(n), t + d, dur, .5, sfxGain));
  }

  // El navegador solo deja sonar audio después de un toque o una tecla
  function desbloquear() {
    if (!iniciarAudio()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (deseada !== actual) tema(deseada);
  }
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, desbloquear, { capture: true }));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });

  function pintarBoton(b) {
    b.setAttribute('aria-pressed', encendida);
    b.setAttribute('aria-label', encendida ? 'Silenciar música y sonidos' : 'Activar música y sonidos');
    b.title = b.getAttribute('aria-label');
    b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${encendida ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
  }
  function alternar() {
    encendida = !encendida;
    try { localStorage.setItem(K, encendida ? 'on' : 'off'); } catch { }
    if (ctx) master.gain.setTargetAtTime(encendida ? 1 : 0, ctx.currentTime, .05);
    document.querySelectorAll('.b-musica').forEach(pintarBoton);
  }
  function montarBoton(b) { pintarBoton(b); b.addEventListener('click', alternar); }

  return { tema, sfx, montarBoton };
})();
