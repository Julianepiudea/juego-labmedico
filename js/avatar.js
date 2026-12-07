/* =====================================================================
   Avatares: se dibujan en SVG por capas a partir de un objeto de opciones.
   Guardar el objeto (no la imagen) mantiene liviana la base de datos.
   ===================================================================== */
const AV_OPC = {
  piel:      { titulo: 'Tono de piel', tipo: 'color', valores: ['#f6d3b3', '#eab98f', '#d39a6a', '#b5774a', '#8a5634', '#5e3a22'] },
  pelo:      { titulo: 'Peinado', tipo: 'texto', valores: [['corto', 'Corto'], ['rapado', 'Rapado'], ['largo', 'Largo'], ['medio', 'Melena'], ['moño', 'Moño'], ['rizado', 'Rizado'], ['calvo', 'Sin pelo']] },
  colorPelo: { titulo: 'Color de pelo', tipo: 'color', valores: ['#1d1a18', '#4a2f1f', '#7a4a2a', '#c58b3c', '#e3c77f', '#a3a8ae', '#a8382f'] },
  ojos:      { titulo: 'Ojos', tipo: 'texto', valores: [['normales', 'Abiertos'], ['felices', 'Sonrientes'], ['guiño', 'Guiño']] },
  boca:      { titulo: 'Expresión', tipo: 'texto', valores: [['sonrisa', 'Sonrisa'], ['risa', 'Risa'], ['seria', 'Concentrada']] },
  barba:     { titulo: 'Barba', tipo: 'texto', valores: [['ninguna', 'Ninguna'], ['bigote', 'Bigote'], ['candado', 'Candado'], ['completa', 'Completa']] },
  uniforme:  { titulo: 'Uniforme', tipo: 'texto', valores: [['bata', 'Bata blanca'], ['azul', 'Antifluido azul'], ['verde', 'Antifluido verde'], ['vino', 'Antifluido vino'], ['gris', 'Antifluido gris'], ['camisa', 'Camisa de oficina']] },
  gafas:     { titulo: 'Gafas', tipo: 'texto', valores: [['ninguna', 'Ninguna'], ['lectura', 'Formuladas'], ['seguridad', 'De seguridad']] },
  extra:     { titulo: 'Accesorio', tipo: 'texto', valores: [['ninguno', 'Ninguno'], ['cofia', 'Gorro'], ['tapabocas', 'Tapabocas'], ['fonendo', 'Fonendo'], ['carne', 'Carné Labmédico']] },
  fondo:     { titulo: 'Color de tu tubo', tipo: 'color', valores: ['#1aa7d9', '#7b4fb0', '#2f9e5b', '#e0a91c', '#e0558a', '#c8323c', '#3554c9', '#ec7a2b'] }
};

const AV_UNIF = { bata: '#ffffff', azul: '#2f6fb3', verde: '#2f8f7a', vino: '#7d2440', gris: '#4f5d6b', camisa: '#cfe3f5' };

function avatarDefecto() {
  return { piel: '#d39a6a', pelo: 'corto', colorPelo: '#1d1a18', ojos: 'normales', boca: 'sonrisa', barba: 'ninguna', uniforme: 'bata', gafas: 'ninguna', extra: 'ninguno', fondo: '#1aa7d9' };
}

function avatarAleatorio() {
  const a = {};
  for (const k in AV_OPC) {
    const v = AV_OPC[k].valores[Math.floor(Math.random() * AV_OPC[k].valores.length)];
    a[k] = Array.isArray(v) ? v[0] : v;
  }
  return a;
}

// Oscurece un color hex (para sombras de piel y pelo)
function avOsc(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// Valida un avatar recibido de la base de datos: solo valores conocidos.
function avatarSeguro(a) {
  const d = avatarDefecto(), out = {};
  for (const k in AV_OPC) {
    const vals = AV_OPC[k].valores.map(v => Array.isArray(v) ? v[0] : v);
    out[k] = a && vals.includes(a[k]) ? a[k] : d[k];
  }
  // foto opcional: solo JPEG en base64, tamaño acotado (sin caracteres que rompan el SVG)
  if (a && typeof a.foto === "string" && a.foto.length < 40000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.foto)) out.foto = a.foto;
  return out;
}

let avSeq = 0;
function avatarSVG(entrada, etiqueta) {
  const uid = "av" + (++avSeq);
  const a = avatarSeguro(entrada);
  const piel = a.piel, pielS = avOsc(a.piel, .86), pelo = a.colorPelo, peloS = avOsc(a.colorPelo, .75);
  const unif = AV_UNIF[a.uniforme];
  const p = [];
  const foto = a.foto;

  // fondo: el "tubo" del jugador
  p.push(`<circle cx="80" cy="90" r="80" fill="${a.fondo}"/><circle cx="80" cy="90" r="80" fill="url(#${uid}b)"/>`);

  // pelo de atrás
  if (!foto) {
  if (a.pelo === 'largo' && a.extra !== 'cofia') p.push(`<path d="M38 84 C34 40 58 28 80 28 C104 28 126 40 122 84 L126 148 C108 156 52 156 34 148 Z" fill="${pelo}"/>`);
  if (a.pelo === 'medio' && a.extra !== 'cofia') p.push(`<path d="M40 86 C36 42 58 30 80 30 C102 30 124 42 120 86 L122 116 C114 122 106 118 106 108 L54 108 C54 118 46 122 38 116 Z" fill="${pelo}"/>`);
  if (a.pelo === 'moño' && a.extra !== 'cofia') p.push(`<circle cx="80" cy="30" r="15" fill="${pelo}"/><circle cx="76" cy="26" r="5" fill="${peloS}" opacity=".5"/>`);
  }

  // cuerpo y uniforme
  p.push(`<path d="M18 182 C18 140 46 124 80 124 C114 124 142 140 142 182 Z" fill="${unif}" stroke="${a.uniforme === 'bata' ? '#c9d6e3' : 'none'}" stroke-width="2"/>`);
  if (a.uniforme === 'bata') {
    p.push(`<path d="M62 126 L80 160 L98 126 Z" fill="#7fb0dc"/><path d="M62 126 L74 182 M98 126 L86 182" stroke="#c9d6e3" stroke-width="2" fill="none"/>`);
    p.push(`<path d="M60 126 L80 160 L70 168 L54 132 Z M100 126 L80 160 L90 168 L106 132 Z" fill="#f3f7fb" stroke="#c9d6e3" stroke-width="1.5"/>`);
    p.push(`<circle cx="112" cy="152" r="6" fill="#1aa7d9"/><path d="M108 152 q4 -5 8 0" stroke="#fff" stroke-width="1.5" fill="none"/>`);
  } else if (a.uniforme === 'camisa') {
    p.push(`<path d="M66 126 L80 146 L94 126" fill="#fff" stroke="#9fbad6" stroke-width="2"/><path d="M80 146 L80 182" stroke="#9fbad6" stroke-width="2"/>`);
  } else {
    p.push(`<path d="M64 126 L80 150 L96 126" fill="${avOsc(unif, .78)}"/><rect x="100" y="146" width="16" height="12" rx="2" fill="${avOsc(unif, .85)}"/>`);
  }

  if (foto) {
    // con foto: la cara es la foto recortada en círculo
    p.push(`<circle cx="80" cy="72" r="47" fill="#fff"/><image href="${foto}" x="35" y="27" width="90" height="90" clip-path="url(#${uid}f)" preserveAspectRatio="xMidYMid slice"/>`);
  } else {
  // cuello, orejas, cabeza
  p.push(`<path d="M68 104 L68 130 Q80 138 92 130 L92 104 Z" fill="${pielS}"/>`);
  p.push(`<ellipse cx="46" cy="84" rx="7" ry="10" fill="${pielS}"/><ellipse cx="114" cy="84" rx="7" ry="10" fill="${pielS}"/>`);
  p.push(`<ellipse cx="80" cy="78" rx="34" ry="40" fill="${piel}"/>`);

  // barba
  if (a.barba === 'completa') p.push(`<path d="M46 82 C46 118 64 124 80 124 C96 124 114 118 114 82 C110 102 100 106 80 106 C60 106 50 102 46 82 Z" fill="${pelo}"/>`);
  if (a.barba === 'candado') p.push(`<path d="M66 98 C68 116 74 120 80 120 C86 120 92 116 94 98 C90 106 70 106 66 98 Z" fill="${pelo}"/>`);
  if (a.barba === 'bigote' || a.barba === 'candado' || a.barba === 'completa') p.push(`<path d="M68 97 Q74 91 80 95 Q86 91 92 97 Q86 99 80 98 Q74 99 68 97 Z" fill="${pelo}"/>`);

  // boca
  if (a.extra !== 'tapabocas') {
    if (a.boca === 'sonrisa') p.push(`<path d="M70 102 Q80 110 90 102" stroke="#5a2a20" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    if (a.boca === 'risa') p.push(`<path d="M69 101 Q80 116 91 101 Z" fill="#5a2a20"/><path d="M73 103 Q80 106 87 103" stroke="#fff" stroke-width="2.5" fill="none"/>`);
    if (a.boca === 'seria') p.push(`<path d="M72 104 L88 104" stroke="#5a2a20" stroke-width="3" stroke-linecap="round"/>`);
  }

  // ojos
  if (a.ojos === 'felices') p.push(`<path d="M62 82 Q67 77 72 82 M88 82 Q93 77 98 82" stroke="#1f1a17" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  else if (a.ojos === 'guiño') p.push(`<circle cx="67" cy="81" r="4" fill="#1f1a17"/><circle cx="68.3" cy="79.7" r="1.2" fill="#fff"/><path d="M88 82 Q93 78 98 82" stroke="#1f1a17" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  else p.push(`<circle cx="67" cy="81" r="4" fill="#1f1a17"/><circle cx="93" cy="81" r="4" fill="#1f1a17"/><circle cx="68.3" cy="79.7" r="1.2" fill="#fff"/><circle cx="94.3" cy="79.7" r="1.2" fill="#fff"/>`);
  // cejas y nariz
  const ceja = a.pelo === 'calvo' || a.pelo === 'rapado' ? avOsc(a.colorPelo, 1) : pelo;
  p.push(`<path d="M60 71 Q67 67 74 70 M86 70 Q93 67 100 71" stroke="${ceja}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
  p.push(`<path d="M80 84 Q76 93 82 94" stroke="${avOsc(a.piel, .7)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  p.push(`<ellipse cx="60" cy="94" rx="6" ry="3.5" fill="#e8737a" opacity=".22"/><ellipse cx="100" cy="94" rx="6" ry="3.5" fill="#e8737a" opacity=".22"/>`);

  // pelo de adelante
  if (a.extra !== 'cofia') {
    if (a.pelo === 'corto') p.push(`<path d="M45 80 C42 46 60 34 80 34 C102 34 120 46 115 80 C112 62 102 56 92 54 C84 60 66 62 56 60 C50 66 47 72 45 80 Z" fill="${pelo}"/>`);
    if (a.pelo === 'rapado') p.push(`<path d="M47 70 C48 46 64 38 80 38 C98 38 112 46 113 70 C106 58 96 52 80 52 C64 52 54 58 47 70 Z" fill="${pelo}" opacity=".85"/>`);
    if (a.pelo === 'largo' || a.pelo === 'medio') p.push(`<path d="M44 86 C40 46 60 34 80 34 C102 34 120 46 116 86 C112 66 104 56 96 52 C88 60 70 64 52 62 C48 70 46 78 44 86 Z" fill="${pelo}"/>`);
    if (a.pelo === 'moño') p.push(`<path d="M46 76 C44 48 62 38 80 38 C100 38 116 48 114 76 C110 60 98 52 80 52 C62 52 50 60 46 76 Z" fill="${pelo}"/>`);
    if (a.pelo === 'rizado') {
      const pts = [[48, 70], [52, 56], [60, 46], [71, 40], [83, 38], [95, 41], [105, 48], [111, 58], [113, 70]];
      p.push(pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${pelo}"/>`).join(''));
      p.push(`<circle cx="66" cy="50" r="9" fill="${pelo}"/><circle cx="92" cy="50" r="9" fill="${pelo}"/><circle cx="80" cy="47" r="9" fill="${pelo}"/>`);
    }
  }

  // accesorios
  if (a.extra === 'cofia') p.push(`<path d="M42 74 C40 38 60 26 80 26 C100 26 120 38 118 74 C104 66 92 64 80 64 C68 64 56 66 42 74 Z" fill="#6fb7e8"/><path d="M42 74 C56 66 68 64 80 64 C92 64 104 66 118 74" stroke="#4a95c9" stroke-width="3" fill="none"/><circle cx="62" cy="44" r="2" fill="#4a95c9"/><circle cx="96" cy="42" r="2" fill="#4a95c9"/><circle cx="80" cy="36" r="2" fill="#4a95c9"/>`);
  if (a.gafas === 'lectura') p.push(`<circle cx="67" cy="81" r="10" stroke="#1d2b3a" stroke-width="2.5" fill="rgba(255,255,255,.15)"/><circle cx="93" cy="81" r="10" stroke="#1d2b3a" stroke-width="2.5" fill="rgba(255,255,255,.15)"/><path d="M77 80 Q80 77 83 80 M57 79 L46 76 M103 79 L114 76" stroke="#1d2b3a" stroke-width="2.5" fill="none"/>`);
  if (a.gafas === 'seguridad') p.push(`<rect x="52" y="70" width="56" height="22" rx="10" fill="rgba(170,225,255,.45)" stroke="#2d7fb0" stroke-width="2.5"/><path d="M52 78 L44 76 M108 78 L116 76" stroke="#2d7fb0" stroke-width="3"/>`);
  if (a.extra === 'tapabocas') p.push(`<path d="M56 90 Q80 86 104 90 L102 110 Q80 122 58 110 Z" fill="#e6f1fb" stroke="#9cc3e6" stroke-width="2"/><path d="M60 98 H100 M61 104 H99" stroke="#9cc3e6" stroke-width="1.5"/><path d="M56 92 L46 86 M104 92 L114 86" stroke="#c9d9e8" stroke-width="2"/>`);
  }
  if (a.extra === 'fonendo') p.push(`<path d="M62 128 C58 150 70 164 80 164 C90 164 102 150 98 128" stroke="#25313d" stroke-width="3.5" fill="none"/><circle cx="80" cy="166" r="6" fill="#9aa7b4" stroke="#25313d" stroke-width="2.5"/>`);
  if (a.extra === 'carne') p.push(`<path d="M68 128 L76 150 M92 128 L84 150" stroke="#1aa7d9" stroke-width="3"/><rect x="70" y="148" width="20" height="26" rx="3" fill="#fff" stroke="#9fb0c2" stroke-width="1.5"/><rect x="73" y="152" width="14" height="4" rx="1" fill="#1aa7d9"/><circle cx="80" cy="164" r="4" fill="#c9d6e3"/>`);

  const lbl = etiqueta ? `role="img" aria-label="${String(etiqueta).replace(/[&<>"]/g, "")}"` : 'aria-hidden="true"';
  return `<svg viewBox="0 0 160 180" ${lbl} xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${uid}b" cx=".3" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="${uid}c"><circle cx="80" cy="90" r="80"/></clipPath><clipPath id="${uid}f"><circle cx="80" cy="72" r="44"/></clipPath></defs><g clip-path="url(#${uid}c)">${p.join('')}</g></svg>`;
}
