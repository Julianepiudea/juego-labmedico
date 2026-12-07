/* =====================================================================
   Almacenamiento. Dos modos con la misma interfaz:
   - remoto: Google Apps Script + Google Sheets (CONFIG.API_URL), compartido por todos.
     Toda petición lleva el código del equipo: sin él no se ven nombres ni fotos.
   - local: localStorage de este navegador (sin API_URL, o con ?modo=local para pruebas).
   Si un envío remoto falla, la partida queda en cola y se reintenta.
   ===================================================================== */
const Store = (() => {
  const K_LOCAL = 'labmedico-juego-v1', K_SES = 'labmedico-sesion', K_COLA = 'labmedico-cola', K_EQ = 'labmedico-equipo';
  const forzarLocal = new URLSearchParams(location.search).get('modo') === 'local';
  const remoto = !forzarLocal && !!(CONFIG.API_URL && CONFIG.API_URL.startsWith('https://'));
  let cache = { players: [], attempts: [] };

  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

  async function hash(txt) {
    const datos = new TextEncoder().encode('labmedico|' + txt);
    if (crypto.subtle) {
      const h = await crypto.subtle.digest('SHA-256', datos);
      return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 0; for (const b of datos) h = (h * 31 + b) | 0; return 'x' + h; // respaldo sin HTTPS
  }

  // Apps Script: POST con text/plain para evitar la verificación CORS previa
  async function api(cuerpo) {
    const r = await fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...cuerpo, equipo: leer(K_EQ, '') }) });
    if (!r.ok) throw new Error('El servidor respondió ' + r.status);
    const j = await r.json();
    if (j.error) { const e = new Error(j.error); if (j.codigo) e.codigo = j.codigo; throw e; }
    return j;
  }

  const normal = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const num = a => ({ ...a, fecha: String(a.fecha), score: +a.score || 0, correct: +a.correct || 0, total: +a.total || 0, stars: +a.stars || 0, maxRacha: +a.maxRacha || 0, duracion: +a.duracion || 0, answers: typeof a.answers === 'string' ? JSON.parse(a.answers || '[]') : a.answers || [] });

  async function cargar() {
    if (remoto) {
      const j = await api({ action: 'data' });
      cache = { players: j.players || [], attempts: (j.attempts || []).map(num) };
      // agrega partidas en cola que aún no llegan al servidor
      for (const c of leer(K_COLA, [])) if (!cache.attempts.some(a => a.id === c.attempt.id)) cache.attempts.push(c.attempt);
    } else {
      cache = leer(K_LOCAL, { players: [], attempts: [] });
    }
    return cache;
  }
  const guardarLocal = () => { if (!remoto) escribir(K_LOCAL, cache); };

  async function registrar({ nombre, pin, sede, area, avatar }) {
    const pinHash = await hash(pin);
    const player = { id: nuevoId(), nombre: nombre.trim(), sede, area, avatar, creado: new Date().toISOString() };
    if (remoto) {
      const j = await api({ action: 'register', player, pinHash });
      cache.players.push(j.player);
    } else {
      if (cache.players.some(p => normal(p.nombre) === normal(nombre))) throw new Error('Ya existe un jugador con ese nombre. Entra con tu clave o usa tu segundo apellido.');
      cache.players.push({ ...player, pinHash });
      guardarLocal();
    }
    escribir(K_SES, { id: player.id, pinHash });
    return player;
  }

  // Comprueba nombre y clave sin cambiar la sesión (para sumar compañeros a una partida en grupo)
  async function verificar(nombre, pin) {
    const pinHash = await hash(pin);
    let player;
    if (remoto) player = (await api({ action: 'login', nombre: nombre.trim(), pinHash })).player;
    else player = cache.players.find(p => normal(p.nombre) === normal(nombre) && p.pinHash === pinHash);
    if (!player) throw new Error('El nombre o la clave no coinciden. Revisa e intenta de nuevo.');
    return { player: cache.players.find(p => p.id === player.id) || player, pinHash };
  }

  async function entrar(nombre, pin) {
    const { player, pinHash } = await verificar(nombre, pin);
    escribir(K_SES, { id: player.id, pinHash });
    return player;
  }

  function sesion() {
    const s = leer(K_SES, null);
    return s && cache.players.find(p => p.id === s.id) || null;
  }
  const pinSesion = () => leer(K_SES, null)?.pinHash;
  function salir() { try { localStorage.removeItem(K_SES); } catch { } }

  async function actualizarJugador(cambios) {
    const s = leer(K_SES, null); const p = sesion(); if (!s || !p) throw new Error('Tu sesión terminó. Vuelve a entrar.');
    if (remoto) await api({ action: 'updatePlayer', id: p.id, pinHash: s.pinHash, cambios });
    Object.assign(p, cambios);
    if (!remoto) guardarLocal();
    return p;
  }

  async function enviarCola() {
    if (!remoto) return 0;
    const cola = leer(K_COLA, []), quedan = [];
    for (const c of cola) { try { await api({ action: 'attempt', pinHash: c.pinHash, attempt: c.attempt }); } catch { quedan.push(c); } }
    escribir(K_COLA, quedan);
    return quedan.length;
  }

  // Devuelve true si quedó en el servidor (o local), false si quedó en cola.
  // pinHash opcional: para guardar la partida de un compañero en una corrida en grupo.
  async function guardarPartida(attempt, pinHash) {
    const ph = pinHash || pinSesion();
    attempt.id = nuevoId();
    cache.attempts.push(attempt);
    if (!remoto) { guardarLocal(); return true; }
    try { await api({ action: 'attempt', pinHash: ph, attempt }); return true; }
    catch { const cola = leer(K_COLA, []); cola.push({ pinHash: ph, attempt }); escribir(K_COLA, cola); return false; }
  }

  const tieneEquipo = () => !remoto || !!leer(K_EQ, '');
  const fijarEquipo = c => escribir(K_EQ, String(c).trim().toUpperCase());
  const olvidarEquipo = () => { try { localStorage.removeItem(K_EQ); } catch { } };

  return { remoto, cargar, registrar, entrar, verificar, sesion, salir, actualizarJugador, guardarPartida, enviarCola,
    tieneEquipo, fijarEquipo, olvidarEquipo, get datos() { return cache; }, normal };
})();
