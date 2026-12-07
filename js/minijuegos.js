/* =====================================================================
   Minijuegos de la "Ruta del Conocimiento". Cada uno es un objeto:
   { id, nombre, st (mesón para el color), instr, seg, max, jugar(el, api) }
   jugar() pinta en "el" y usa api: sumar(n), item(id, sesión, ok), fin(), vivo(), restante().
   Puede devolver { alAcabar() } para registrar lo que quedó sin resolver.
   ===================================================================== */
const MJ_DATOS = {
  pasos: [
    { id: 'llenado', s: 23, titulo: 'Orden de llenado de tubos (CLSI)', pasos: [['Frasco de hemocultivo', '#6b8e23'], ['Tubo azul (citrato)', '#3fa7d6'], ['Tubo rojo o dorado (suero)', '#d9a521'], ['Tubo verde (heparina)', '#2f9e5b'], ['Tubo lila (EDTA)', '#7b4fb0'], ['Tubo gris (fluoruro)', '#7d8a96']] },
    { id: 'gram', s: 5, titulo: 'Tinción de Gram', pasos: [['Cristal violeta'], ['Lugol'], ['Alcohol-acetona'], ['Safranina']] },
    { id: 'critico', s: 17, titulo: 'Reporte telefónico de un valor crítico', pasos: [['Verificar a quién llamas e identificarte'], ['Dar el resultado con nombre e identificación del paciente'], ['Pedir que el receptor repita el resultado'], ['Confirmar que la repetición es correcta'], ['Registrar quién recibió, fecha y hora']] },
    { id: 'sincope', s: 6, titulo: 'Paciente con síncope durante la toma', pasos: [['Soltar el torniquete y suspender la punción'], ['Retirar la aguja y hacer presión'], ['Acostar al paciente y elevar las piernas'], ['Vigilar signos y pedir apoyo'], ['Registrar el evento']] },
    { id: 'lupico', s: 31, titulo: 'Estudio de anticoagulante lúpico', pasos: [['Tamizaje (dRVVT y TTPa sensible)'], ['Prueba de mezcla con plasma normal'], ['Confirmación con exceso de fosfolípidos'], ['Interpretar según la anticoagulación del paciente']] },
    { id: 'pico', s: 3, titulo: 'Estrategia PICO, en orden', pasos: [['Población'], ['Intervención'], ['Comparación'], ['Desenlace (outcome)']] }
  ],
  canecas: [
    { id: 'roja', nombre: 'Roja', sub: 'Riesgo biológico', color: '#c8323c', tinta: '#fff' },
    { id: 'guardian', nombre: 'Guardián', sub: 'Cortopunzantes', color: '#8f1d2c', tinta: '#fff' },
    { id: 'blanca', nombre: 'Blanca', sub: 'Aprovechables', color: '#ffffff', tinta: '#0e2236' },
    { id: 'negra', nombre: 'Negra', sub: 'No aprovechables', color: '#1f2933', tinta: '#fff' },
    { id: 'verde', nombre: 'Verde', sub: 'Orgánicos', color: '#2f9e5b', tinta: '#fff' }
  ],
  residuos: [
    ['Gasa con sangre', 'roja'], ['Guantes usados en la toma de muestra', 'roja'], ['Torunda de algodón con sangre', 'roja'],
    ['Aguja de la venopunción', 'guardian'], ['Lanceta usada', 'guardian'], ['Lámina portaobjetos rota', 'guardian'],
    ['Botella plástica limpia y seca', 'blanca'], ['Caja de cartón de reactivos', 'blanca'], ['Hoja de papel limpia', 'blanca'],
    ['Servilleta usada', 'negra'], ['Papel higiénico', 'negra'], ['Empaque metalizado de mecato', 'negra'],
    ['Cáscara de banano', 'verde'], ['Restos de almuerzo', 'verde'], ['Residuos de café', 'verde']
  ],
  gram: [
    { id: 'staph', desc: 'Cocos grampositivos en racimos', r: 'Staphylococcus' },
    { id: 'strep', desc: 'Cocos grampositivos en cadenas', r: 'Streptococcus' },
    { id: 'neis', desc: 'Diplococos gramnegativos dentro de neutrófilos', r: 'Neisseria' },
    { id: 'entero', desc: 'Bacilos gramnegativos', r: 'Enterobacterias' },
    { id: 'levad', desc: 'Levaduras grampositivas con gemación', r: 'Levaduras' }
  ],
  pares: [
    ['Hemofilia A', 'Déficit de factor VIII', 10], ['BLEE', 'Inhibida por ácido clavulánico', 28], ['Índice TyG', 'Triglicéridos × glucosa', 9],
    ['Síndrome de Down', 'Trisomía 21', 15], ['p-tau217', 'Alzheimer', 25], ['Lactato > 2 mmol/L', 'Hipoperfusión', 16],
    ['Nugent 7 a 10', 'Vaginosis bacteriana', 36], ['Técnica de Maki', '≥ 15 UFC en punta de catéter', 35], ['Umbral restrictivo', 'Hb 7 g/dL', 26],
    ['Histoplasma', 'Guano de murciélago', 14], ['I² alto', 'Heterogeneidad', 13], ['SAER', 'Comunicación clínica', 17],
    ['Falacia ecológica', 'De grupos a individuos', 30], ['VPH 16 y 18', 'Alto riesgo oncogénico', 20], ['Plasma AB', 'Donante universal de plasma', 32]
  ],
  prompts: [
    { s: 1, tema: 'Revisar el control interno de glucosa', slots: [
      ['Rol', 'Actúa como bacteriólogo de control de calidad.', ['Eres la mejor IA del mundo, no te equivoques.']],
      ['Contexto', 'Tengo los datos del control interno de glucosa de noviembre, niveles 1 y 2, sin datos de pacientes.', ['Tengo unos datos por ahí.'], 'Te paso la lista de hoy: Juan Pérez, CC 1.234.567, glucosa 310…'],
      ['Tarea', 'Calcula media, DE y CV de cada nivel e indica si se viola alguna regla de Westgard.', ['Mira a ver qué ves.']],
      ['Formato', 'Entrega una tabla con nivel, media, DE y CV, y debajo tres conclusiones.', ['Como quieras.']],
      ['Verificación', 'Si falta un dato o no puedes calcularlo, dilo en vez de inventarlo.', ['No me digas si tienes dudas, solo responde.']]] },
    { s: 33, tema: 'Revisar la pregunta de un protocolo', slots: [
      ['Rol', 'Actúa como epidemiólogo que revisa protocolos de investigación.', ['Sé creativo y sorpréndeme.']],
      ['Contexto', 'Este es el resumen del protocolo sobre VPH en el Cauca, sin datos de participantes.', ['Es sobre un tema de salud.'], 'Adjunto la base con nombres y resultados de las participantes.'],
      ['Tarea', 'Evalúa si la pregunta cumple los criterios FINER y propone mejoras.', ['Mejóralo.']],
      ['Formato', 'Responde en cinco viñetas, una por criterio.', ['Escribe lo que quieras.']],
      ['Verificación', 'Señala qué afirmaciones necesitan una cita bibliográfica.', ['Si no encuentras referencias, invéntalas.']]] }
  ]
};

const MINIJUEGOS = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const barajar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const azar = (a, b) => a + Math.random() * (b - a);
  const D = MJ_DATOS;

  // ---------- 1. Paso a paso ----------
  const pasos = {
    id: 'pasos', nombre: 'Paso a paso', st: 'toma', seg: 30, max: 90,
    instr: 'Toca los pasos en el orden correcto. Cada error resta puntos; si terminas antes, el tiempo que sobra suma.',
    jugar(el, api) {
      const set = barajar(D.pasos)[0];
      let k = 0, errores = 0, hecho = false;
      el.innerHTML = `<p class="mj-consigna">${esc(set.titulo)}</p><ol class="mj-seq" aria-label="Pasos ordenados"></ol>
        <div class="mj-fichas">${barajar(set.pasos.map((p, i) => ({ p, i }))).map(({ p, i }) => `<button class="mj-paso" data-i="${i}">${p[1] ? `<span class="tapa" style="background:${p[1]}"></span>` : ''}${esc(p[0])}</button>`).join('')}</div>`;
      const seq = el.querySelector('.mj-seq');
      el.querySelectorAll('.mj-paso').forEach(b => b.addEventListener('click', () => {
        if (!api.vivo() || hecho) return;
        if (+b.dataset.i === k) {
          const li = document.createElement('li'); li.innerHTML = b.innerHTML; seq.append(li); b.remove(); k++; api.sumar(10);
          if (k === set.pasos.length) { hecho = true; api.sumar(api.restante()); api.item('pasos-' + set.id, set.s, errores === 0); api.fin('¡Procedimiento completo!'); }
        } else { errores++; api.sumar(-3); b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 450); }
      }));
      return { alAcabar() { if (!hecho) api.item('pasos-' + set.id, set.s, false); } };
    }
  };

  // ---------- 2. Clasifica los residuos ----------
  const residuos = {
    id: 'residuos', nombre: 'Clasifica los residuos', st: 'cal', seg: 25, max: 120,
    instr: 'Llega un residuo a la vez: tócalo en la caneca correcta. Acierto +10, error −5.',
    jugar(el, api) {
      const cola = barajar(D.residuos); let i = 0;
      el.innerHTML = `<div class="mj-residuo" aria-live="polite"></div><p class="mj-retro" aria-live="polite"></p>
        <div class="mj-canecas">${D.canecas.map(c => `<button class="mj-caneca" data-c="${c.id}" style="--c:${c.color};--t:${c.tinta}"><b>${c.nombre}</b><small>${c.sub}</small></button>`).join('')}</div>`;
      const caja = el.querySelector('.mj-residuo'), retro = el.querySelector('.mj-retro');
      const mostrar = () => { caja.textContent = cola[i % cola.length][0]; caja.classList.remove('entra'); void caja.offsetWidth; caja.classList.add('entra'); };
      mostrar();
      el.querySelectorAll('.mj-caneca').forEach(b => b.addEventListener('click', () => {
        if (!api.vivo()) return;
        const [nombre, ok] = cola[i % cola.length], bien = b.dataset.c === ok;
        api.sumar(bien ? 10 : -5); api.item('res-' + nombre, 24, bien);
        retro.textContent = bien ? 'Correcto' : `Va en la caneca ${D.canecas.find(c => c.id === ok).nombre.toLowerCase()}`;
        retro.className = 'mj-retro ' + (bien ? 'ok' : 'no');
        i++; mostrar();
      }));
    }
  };

  // ---------- 3. Al microscopio ----------
  function campo(tipo) {
    const f = [], R = (a, b) => azar(a, b);
    const morado = '#4b2580', rosado = '#c8457a';
    if (tipo === 'staph') for (let g = 0; g < 6; g++) { const cx = R(45, 155), cy = R(45, 155); for (let k = 0; k < 7; k++) f.push(`<circle cx="${cx + R(-9, 9)}" cy="${cy + R(-9, 9)}" r="4.2" fill="${morado}"/>`); }
    if (tipo === 'strep') for (let g = 0; g < 5; g++) { let x = R(30, 120), y = R(35, 165), a = R(0, 6.28); for (let k = 0; k < 8; k++) { f.push(`<circle cx="${x}" cy="${y}" r="4" fill="${morado}"/>`); a += R(-.35, .35); x += Math.cos(a) * 8.2; y += Math.sin(a) * 8.2; } }
    if (tipo === 'neis') for (let g = 0; g < 3; g++) {
      const cx = 50 + g * 50 + R(-8, 8), cy = R(60, 140);
      f.push(`<circle cx="${cx}" cy="${cy}" r="26" fill="#f3c7d6" stroke="#d9a3b8"/><path d="M${cx - 12} ${cy - 4} q6 -10 12 0 q6 10 12 0" stroke="#8a4f8f" stroke-width="7" fill="none" stroke-linecap="round"/>`);
      for (let k = 0; k < 4; k++) { const x = cx + R(-14, 14), y = cy + R(4, 16); f.push(`<ellipse cx="${x - 3}" cy="${y}" rx="3" ry="3.6" fill="${rosado}"/><ellipse cx="${x + 3}" cy="${y}" rx="3" ry="3.6" fill="${rosado}"/>`); }
    }
    if (tipo === 'entero') for (let k = 0; k < 22; k++) f.push(`<rect x="-8" y="-2.8" width="16" height="5.6" rx="2.8" fill="${rosado}" transform="translate(${R(25, 175)} ${R(25, 175)}) rotate(${R(0, 180)})"/>`);
    if (tipo === 'levad') for (let k = 0; k < 9; k++) { const x = R(35, 165), y = R(35, 165), a = R(0, 180); f.push(`<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="9" ry="7" fill="${morado}"/><ellipse cx="11" cy="0" rx="4" ry="3.4" fill="${morado}"/></g>`); }
    return `<svg viewBox="0 0 200 200" class="mj-campo" role="img" aria-label="Campo de microscopio con tinción de Gram"><defs><clipPath id="mjc"><circle cx="100" cy="100" r="96"/></clipPath><radialGradient id="mjl"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="#1c1c1c"/><g clip-path="url(#mjc)"><rect width="200" height="200" fill="#f7eef2"/>${f.join('')}<rect width="200" height="200" fill="url(#mjl)"/></g></svg>`;
  }
  const micro = {
    id: 'micro', nombre: 'Al microscopio', st: 'micro', seg: 25, max: 100,
    instr: 'Mira el Gram y escoge lo que sugiere. Acierto +10, error −5.',
    jugar(el, api) {
      let actual = null, previo = null;
      el.innerHTML = `<div class="mj-micro"><div class="mj-ocular"></div><div><p class="mj-retro" aria-live="polite">¿Qué sugiere este campo?</p>
        <div class="mj-ops">${D.gram.map(g => `<button class="btn btn-sec" data-r="${g.id}">${esc(g.r)}</button>`).join('')}</div></div></div>`;
      const oc = el.querySelector('.mj-ocular'), retro = el.querySelector('.mj-retro');
      const nuevo = () => { do actual = D.gram[Math.floor(Math.random() * D.gram.length)]; while (actual === previo); previo = actual; oc.innerHTML = campo(actual.id); };
      nuevo();
      el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => {
        if (!api.vivo()) return;
        const bien = b.dataset.r === actual.id;
        api.sumar(bien ? 10 : -5); api.item('gram-' + actual.id, 5, bien);
        retro.textContent = `${bien ? 'Correcto' : 'No era'}. ${actual.desc}: ${actual.r}.`;
        retro.className = 'mj-retro ' + (bien ? 'ok' : 'no'); nuevo();
      }));
    }
  };

  // ---------- 4. Banco de sangre ----------
  const GR = ['O', 'A', 'B', 'AB'];
  const compatible = (comp, rec, don) => {
    if (comp === 'plasma') return don.abo === 'AB' || don.abo === rec.abo || don.abo === 'A' && rec.abo === 'O' || don.abo === 'B' && rec.abo === 'O';
    const aboOk = don.abo === 'O' || rec.abo === 'AB' || don.abo === rec.abo;
    return aboOk && (rec.rh === '+' || don.rh === '−');
  };
  const sangre = {
    id: 'sangre', nombre: 'Banco de sangre', st: 'trans', seg: 35, max: 140,
    instr: 'Lee la solicitud, marca todas las unidades compatibles y toca Despachar. Unidad correcta +10, incompatible −10.',
    jugar(el, api) {
      let sol;
      el.innerHTML = `<div class="mj-sol" aria-live="polite"></div><div class="mj-bolsas"></div><p class="mj-retro" aria-live="polite"></p><button class="btn btn-pri" id="mj-desp">Despachar</button>`;
      const caja = el.querySelector('.mj-sol'), bol = el.querySelector('.mj-bolsas'), retro = el.querySelector('.mj-retro');
      const etiqueta = (comp, u) => comp === 'plasma' ? u.abo : `${u.abo} Rh${u.rh}`;
      const nueva = () => {
        const comp = Math.random() < .65 ? 'gr' : 'plasma', rec = { abo: GR[Math.floor(Math.random() * 4)], rh: Math.random() < .3 ? '−' : '+' };
        // Receptores universales (AB Rh+ en glóbulos rojos, O en plasma) aceptan todo: ahí no se exigen incompatibles.
        let us, intentos = 0;
        do { us = Array.from({ length: 6 }, () => ({ abo: GR[Math.floor(Math.random() * 4)], rh: Math.random() < .35 ? '−' : '+' })); intentos++; }
        while (intentos < 60 && (!us.some(u => compatible(comp, rec, u)) || us.filter(u => !compatible(comp, rec, u)).length < 2));
        if (!us.some(u => compatible(comp, rec, u))) us[0] = { abo: comp === 'plasma' ? 'AB' : 'O', rh: '−' };
        sol = { comp, rec, us };
        caja.innerHTML = `<b>Paciente ${etiqueta('gr', rec)}</b> necesita <b>${comp === 'plasma' ? 'plasma' : 'glóbulos rojos'}</b>`;
        bol.innerHTML = us.map((u, i) => `<button class="mj-bolsa ${comp}" data-i="${i}" aria-pressed="false"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M8 4h24a4 4 0 0 1 4 4v26a14 14 0 0 1-14 14h-4A14 14 0 0 1 4 34V8a4 4 0 0 1 4-4z"/></svg><span>${etiqueta(comp, u)}</span></button>`).join('');
        bol.querySelectorAll('.mj-bolsa').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
      };
      nueva();
      el.querySelector('#mj-desp').addEventListener('click', () => {
        if (!api.vivo()) return;
        let p = 0, exacto = true;
        bol.querySelectorAll('.mj-bolsa').forEach(b => { const ok = compatible(sol.comp, sol.rec, sol.us[+b.dataset.i]), sel = b.getAttribute('aria-pressed') === 'true';
          if (sel && ok) p += 10; if (sel && !ok) { p -= 10; exacto = false; } if (!sel && ok) exacto = false; });
        if (exacto) p += 5;
        api.sumar(p); api.item(`sangre-${sol.comp}-${sol.rec.abo}${sol.rec.rh}`, 32, exacto);
        retro.textContent = exacto ? 'Despacho seguro' : 'Revisa la compatibilidad: ' + (sol.comp === 'plasma' ? 'en plasma el donante universal es AB.' : 'en glóbulos rojos el donante universal es O, y un receptor Rh− solo recibe Rh−.');
        retro.className = 'mj-retro ' + (exacto ? 'ok' : 'no');
        nueva();
      });
    }
  };

  // ---------- 5. Memoria ----------
  const memoria = {
    id: 'memoria', nombre: 'Memoria de la escuela', st: 'inv', seg: 50, max: 110,
    instr: 'Voltea dos cartas y encuentra las parejas de conceptos. Cada pareja +15.',
    jugar(el, api) {
      const pares = barajar(D.pares).slice(0, 6);
      const cartas = barajar(pares.flatMap((p, i) => [{ t: p[0], i }, { t: p[1], i }]));
      const hallados = new Set(); let abiertas = [], bloqueo = false;
      el.innerHTML = `<div class="mj-mem">${cartas.map((c, k) => `<button class="mj-carta" data-k="${k}" aria-label="Carta ${k + 1}, boca abajo"><span>${esc(c.t)}</span></button>`).join('')}</div>`;
      const bs = [...el.querySelectorAll('.mj-carta')];
      bs.forEach(b => b.addEventListener('click', () => {
        const k = +b.dataset.k, c = cartas[k];
        if (!api.vivo() || bloqueo || b.classList.contains('abierta')) return;
        b.classList.add('abierta'); b.setAttribute('aria-label', c.t); abiertas.push(k);
        if (abiertas.length < 2) return;
        const [a, z] = abiertas; abiertas = [];
        if (cartas[a].i === cartas[z].i) {
          hallados.add(c.i); bs[a].classList.add('par'); bs[z].classList.add('par'); api.sumar(15); api.item('par-' + pares[c.i][0], pares[c.i][2], true);
          if (hallados.size === pares.length) { api.sumar(Math.round(api.restante() / 2)); api.fin('¡Todas las parejas!'); }
        } else { bloqueo = true; setTimeout(() => { [a, z].forEach(x => { bs[x].classList.remove('abierta'); bs[x].setAttribute('aria-label', `Carta ${x + 1}, boca abajo`); }); bloqueo = false; }, 800); }
      }));
      return { alAcabar() { pares.forEach((p, i) => { if (!hallados.has(i)) api.item('par-' + p[0], p[2], false); }); } };
    }
  };

  // ---------- 6. Arma el prompt ----------
  const prompt = {
    id: 'prompt', nombre: 'Arma el prompt', st: 'ia', seg: 35, max: 95,
    instr: 'Escoge el mejor bloque para cada parte del prompt. Buen bloque +15. Si metes datos de pacientes, −15.',
    jugar(el, api) {
      const esc1 = barajar(D.prompts)[0]; let k = 0;
      el.innerHTML = `<p class="mj-consigna">Prompt: ${esc(esc1.tema)}</p><div class="mj-armado" aria-live="polite"></div><div class="mj-slot"></div><p class="mj-retro" aria-live="polite"></p>`;
      const arm = el.querySelector('.mj-armado'), slot = el.querySelector('.mj-slot'), retro = el.querySelector('.mj-retro');
      const pintar = () => {
        const [parte, bueno, malos, trampa] = esc1.slots[k];
        const ops = barajar([{ t: bueno, v: 'ok' }, ...malos.map(t => ({ t, v: 'mal' })), ...(trampa ? [{ t: trampa, v: 'trampa' }] : [])]);
        slot.innerHTML = `<h3>${parte}</h3>${ops.map(o => `<button class="mj-bloque" data-v="${o.v}">${esc(o.t)}</button>`).join('')}`;
        slot.querySelectorAll('.mj-bloque').forEach(b => b.addEventListener('click', () => {
          if (!api.vivo()) return;
          const v = b.dataset.v;
          api.sumar(v === 'ok' ? 15 : v === 'trampa' ? -15 : 0); api.item(`prompt-${esc1.s}-${parte}`, esc1.s, v === 'ok');
          retro.textContent = v === 'ok' ? 'Buen bloque' : v === 'trampa' ? 'Nunca pongas datos que identifiquen pacientes' : 'Muy vago: la IA tendría que adivinar';
          retro.className = 'mj-retro ' + (v === 'ok' ? 'ok' : 'no');
          arm.insertAdjacentHTML('beforeend', `<span class="${v === 'ok' ? 'ok' : 'no'}">${esc(b.textContent)}</span> `);
          k++;
          if (k === esc1.slots.length) { api.sumar(Math.round(api.restante() / 2)); api.fin('Prompt listo'); } else pintar();
        }));
      };
      pintar();
      return { alAcabar() { for (let j = k; j < esc1.slots.length; j++) api.item(`prompt-${esc1.s}-${esc1.slots[j][0]}`, esc1.s, false); } };
    }
  };

  return [pasos, residuos, micro, sangre, memoria, prompt];
})();
