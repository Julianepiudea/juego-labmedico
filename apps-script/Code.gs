/**
 * Backend del juego "Turno en el laboratorio" – Labmédico (v2)
 * Pegar en Extensiones > Apps Script de una hoja de Google y desplegar como
 * aplicación web (Ejecutar como: yo; Quién tiene acceso: cualquier persona).
 * Crea solas las pestañas "Jugadores", "Partidas" y "Config".
 *
 * Código del equipo: la primera vez que alguien abre el juego se genera un código
 * y se escribe en la pestaña "Config" (celda B1). Sin ese código nadie puede ver
 * nombres, fotos ni partidas. Para cambiarlo, escriban otro en B1.
 */
const HOJA_JUG = 'Jugadores';
const HOJA_PAR = 'Partidas';
const HOJA_CFG = 'Config';
const COL_JUG = ['id', 'nombre', 'sede', 'area', 'avatar', 'pinHash', 'creado'];
const COL_PAR = ['id', 'playerId', 'station', 'fecha', 'score', 'correct', 'total', 'stars', 'maxRacha', 'duracion', 'answers'];
const MAX_AVATAR = 45000;   // una celda de Sheets admite 50.000 caracteres
const MAX_RESP = 45000;

function doGet() {
  return salida({ ok: true, mensaje: 'API del juego Labmédico activa' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (String(b.equipo || '').trim().toUpperCase() !== codigoEquipo()) {
      return salida({ error: 'El código del equipo no es correcto. Pídelo a la coordinación de la escuela.', codigo: 'EQUIPO' });
    }
    switch (b.action) {
      case 'data': return salida(datos());
      case 'register': return salida(registrar(b));
      case 'login': return salida(entrar(b));
      case 'updatePlayer': return salida(actualizar(b));
      case 'attempt': return salida(partida(b));
      default: return salida({ error: 'Acción desconocida.' });
    }
  } catch (err) {
    return salida({ error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function salida(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Lee el código del equipo de Config!B1; si no existe, lo crea.
function codigoEquipo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let h = ss.getSheetByName(HOJA_CFG);
  if (!h) {
    h = ss.insertSheet(HOJA_CFG);
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = 'LAB-';
    for (let i = 0; i < 5; i++) c += letras.charAt(Math.floor(Math.random() * letras.length));
    h.getRange('A1:B1').setValues([['Código del equipo', c]]);
    h.getRange('A2').setValue('Compártanlo solo con colaboradores de Labmédico. Para cambiarlo, escriban otro en B1.');
  }
  return String(h.getRange('B1').getValue()).trim().toUpperCase();
}

function hoja(nombre, cols) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let h = ss.getSheetByName(nombre);
  if (!h) { h = ss.insertSheet(nombre); h.getRange('A:Z').setNumberFormat('@'); h.appendRow(cols); h.setFrozenRows(1); }
  return h;
}

function filas(nombre, cols) {
  const v = hoja(nombre, cols).getDataRange().getValues();
  const cab = v.shift();
  return v.filter(r => r[0] !== '').map(r => Object.fromEntries(cab.map((c, i) => [c, r[i]])));
}

const normal = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
const sinClave = p => ({ id: p.id, nombre: p.nombre, sede: p.sede, area: p.area, avatar: leerJson(p.avatar, {}), creado: p.creado });
const leerJson = (t, d) => { try { return JSON.parse(t); } catch (e) { return d; } };
const texto = (v, max) => String(v == null ? '' : v).slice(0, max);
function avatarTexto(a) {
  const t = JSON.stringify(a || {});
  if (t.length > MAX_AVATAR) throw new Error('La foto es demasiado pesada. Recórtala de nuevo.');
  return t;
}

function datos() {
  return {
    players: filas(HOJA_JUG, COL_JUG).map(sinClave),
    attempts: filas(HOJA_PAR, COL_PAR).map(a => ({ ...a, fecha: a.fecha instanceof Date ? a.fecha.toISOString() : String(a.fecha), answers: leerJson(a.answers, []) }))
  };
}

function registrar(b) {
  const p = b.player || {};
  const nombre = texto(p.nombre, 40).trim();
  if (nombre.length < 3) throw new Error('Escribe tu nombre y apellido.');
  if (!/^[0-9a-f]{64}$/.test(b.pinHash || '')) throw new Error('Clave inválida.');
  if (filas(HOJA_JUG, COL_JUG).some(x => normal(x.nombre) === normal(nombre))) throw new Error('Ya existe un jugador con ese nombre. Entra con tu clave o usa tu segundo apellido.');
  const fila = { id: texto(p.id, 30), nombre, sede: texto(p.sede, 40), area: texto(p.area, 40), avatar: avatarTexto(p.avatar), pinHash: b.pinHash, creado: new Date().toISOString() };
  hoja(HOJA_JUG, COL_JUG).appendRow(COL_JUG.map(c => fila[c]));
  return { player: sinClave(fila) };
}

function entrar(b) {
  const p = filas(HOJA_JUG, COL_JUG).find(x => normal(x.nombre) === normal(b.nombre || '') && x.pinHash === b.pinHash);
  if (!p) throw new Error('El nombre o la clave no coinciden. Revisa e intenta de nuevo.');
  return { player: sinClave(p) };
}

function verificar(id, pinHash) {
  const h = hoja(HOJA_JUG, COL_JUG), v = h.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] === id && v[i][5] === pinHash) return { h, fila: i + 1 };
  throw new Error('Tu sesión no es válida. Vuelve a entrar con tu nombre y clave.');
}

function actualizar(b) {
  const { h, fila } = verificar(b.id, b.pinHash), c = b.cambios || {};
  if (c.sede) h.getRange(fila, 3).setValue(texto(c.sede, 40));
  if (c.area) h.getRange(fila, 4).setValue(texto(c.area, 40));
  if (c.avatar) h.getRange(fila, 5).setValue(avatarTexto(c.avatar));
  return { ok: true };
}

function partida(b) {
  const a = b.attempt || {};
  verificar(a.playerId, b.pinHash);
  const h = hoja(HOJA_PAR, COL_PAR);
  const ids = h.getRange(1, 1, h.getLastRow(), 1).getValues().map(r => r[0]);
  if (ids.indexOf(a.id) !== -1) return { ok: true, repetida: true };   // reenvío desde la cola
  const fila = { id: texto(a.id, 30), playerId: a.playerId, station: texto(a.station, 10), fecha: texto(a.fecha, 30),
    score: Number(a.score) || 0, correct: Number(a.correct) || 0, total: Number(a.total) || 0, stars: Number(a.stars) || 0,
    maxRacha: Number(a.maxRacha) || 0, duracion: Number(a.duracion) || 0, answers: JSON.stringify(a.answers || []).slice(0, MAX_RESP) };
  h.appendRow(COL_PAR.map(c => fila[c]));
  return { ok: true };
}
