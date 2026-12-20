// ===== MONEGROS 27 · app =====
'use strict';
const KEY = 'monegros27_v1';
const DAY = 864e5;
const DN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const DC = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Campos nuevos (check, adapt, ultimaCopia) se añaden sin tocar los existentes:
// la clave y la estructura anterior se conservan para no perder el historial guardado.
let DB = { v: 1, ses: {}, hist: {}, sal: {}, car: {}, pesos: [], fav: [], draft: null, check: {}, adapt: {}, ultimaCopia: null };
try { const r = localStorage.getItem(KEY); if (r) DB = Object.assign(DB, JSON.parse(r)); } catch (e) { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('No se ha podido guardar'); } }

// ---------- utilidades ----------
const $ = (s, r = document) => r.querySelector(s);
function el(h) { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }
function toast(t) { const x = el(`<div class="toast">${t}</div>`); document.body.append(x); setTimeout(() => x.remove(), 2600); }
const pad = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const di = d => (d.getDay() + 6) % 7;
const lunes = d => addD(d, -di(d));
const fmt = d => `${d.getDate()} ${MES[d.getMonth()]}`;
const num = (x, k = 1) => (Math.round(x * 10 ** k) / 10 ** k).toLocaleString('es-ES');
const hm = h => { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad(m % 60) : ''}`; };
const img = (id, i = 0) => `img/${id}_${i}.jpg`;
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };

// ---------- calendario del plan ----------
const semana = d => Math.floor((lunes(d) - parse(INICIO)) / DAY / 7) + 1;
const faseDe = w => FASES.find(f => w >= f.de && w <= f.a) || null;
const descarga = w => DESCARGA.includes(w);
function planDia(d) {
  const w = semana(d), i = di(d);
  if (w < 1 || w > 20) return { t: 'libre' };
  if (i === 0 && w <= 19) return { t: 'gym', r: 'A' };
  if (i === 2 && w <= 19) return { t: 'gym', r: 'B' };
  if (i === 4 && w <= 19) return { t: 'gym', r: 'V' };
  if ((i === 1 || i === 3) && w === 20) return { t: 'cardio', n: 'Bici suave con cambios', txt: '45 min de bici suave con 3 cambios de ritmo de 1 minuto. Nada más.', min: 45 };
  if (i >= 5) { const s = FINDE[w][i - 5]; if (s[0] === 'descanso') return { t: 'descanso', txt: s[2] }; return { t: 'salida', s: { tipo: s[0], h: s[1], txt: s[2] } }; }
  return { t: 'descanso', txt: 'Descanso' };
}
// series y repeticiones de cada ejercicio según la semana
function rutina(r, d) {
  const w = Math.max(1, Math.min(20, semana(d))), R = RUTINAS[r];
  const out = [];
  R.items.forEach(([id, s]) => {
    const e = EJ[id];
    if (r === 'B' && w >= 17 && e.pierna) return;
    let sets = s, reps = e.g ? (w <= 4 ? [10, 12] : w <= 12 ? [6, 10] : [6, 8]) : [10, 15];
    if (r === 'V') reps = [12, 15];
    if (r === 'B' && w >= 13 && w <= 16 && e.pierna) sets = 1;
    if (w >= 17) sets = Math.min(sets, 2);
    if (descarga(w)) sets = Math.max(1, sets - 1);
    const res = w <= 4 ? '3-4' : w >= 17 ? '2-3' : '2';
    out.push({ id, e, sets, reps, res });
  });
  return out;
}
const hechoGym = d => DB.ses[key(d)];
function hecho(d) { const p = planDia(d), k = key(d); if (p.t === 'gym') return !!DB.ses[k]; if (p.t === 'salida') return !!DB.sal[k]; if (p.t === 'cardio') return !!DB.car[k]; return false; }

// ---------- adaptación: check-in, sesiones falladas y cumplimiento semanal ----------
// Escala 1-5 donde 5 es lo mejor en los tres: sueño, cansancio (5 = fresco) y piernas (5 = frescas).
function recomendacionCheck(c) {
  if (!c || !c.sueno || !c.cansancio || !c.piernas) return null;
  const media = (c.sueno + c.cansancio + c.piernas) / 3, minimo = Math.min(c.sueno, c.cansancio, c.piernas);
  if (media < 3 || minimo === 1) return { nivel: 'rojo', txt: 'Hoy no fuerces: cambia la sesión por descanso o 30 min muy suaves. Dormir y recuperar también entrena.' };
  if (media < 4) return { nivel: 'ambar', txt: 'Haz la sesión acortada: una serie menos por ejercicio o la salida un 25 % más corta y suave, sin apretar.' };
  return { nivel: 'verde', txt: 'Estás bien: haz la sesión como toca.' };
}
function cumplimientoSemana(w) {
  if (w < 1 || w > 20) return null;
  const lm = addD(parse(INICIO), (w - 1) * 7); let total = 0, hechas = 0;
  for (let i = 0; i < 7; i++) { const d = addD(lm, i), p = planDia(d); if (p.t !== 'descanso' && p.t !== 'libre') { total++; if (hecho(d)) hechas++; } }
  return total ? { total, hechas, pct: hechas / total } : null;
}
// Si la semana pasada se cumplió menos del 70 %, esta semana no se sube carga ni duración.
function noSubirEstaSemana() {
  const w = semana(hoy()); if (w < 2 || w > 20) return false;
  const c = cumplimientoSemana(w - 1); return !!c && c.pct < 0.7;
}
function proximoDescanso(desde) {
  for (let i = 1; i <= 7; i++) { const d = addD(desde, i), p = planDia(d); if (p.t === 'descanso') return d; }
  return null;
}

// ---------- pesos que suben solos ----------
function sugerencia(id) {
  const h = DB.hist[id]; if (!h || !h.length) return { kg: null, nuevo: true };
  const u = h[h.length - 1], e = EJ[id];
  const top = u.reps.length && u.reps.every(r => r >= u.top);
  if (top && u.feel !== 'duro' && !noSubirEstaSemana()) return { kg: u.kg + e.inc, sube: true, antes: u };
  return { kg: u.kg, antes: u };
}

// ---------- render general ----------
let tab = 'hoy';
function render() {
  const m = $('#main'); m.innerHTML = '';
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  ({ hoy: vHoy, plan: vPlan, prog: vProg, comida: vComida })[tab](m);
}
function overlay(titulo, sub, onclose) {
  const o = el(`<div class="ov"><div class="ovh"><button class="back" aria-label="Volver">‹</button><div class="grow"><b>${titulo}</b><span>${sub || ''}</span></div></div><div class="ovb"></div></div>`);
  document.body.append(o); document.body.classList.add('lock');
  const api = { o, b: $('.ovb', o), h: $('.ovh', o), close() { o.remove(); if (!document.querySelector('.ov')) document.body.classList.remove('lock'); onclose && onclose(); } };
  $('.back', o).onclick = () => api.close();
  return api;
}

// ---------- HOY ----------
function vHoy(m) {
  const t = hoy(), w = semana(t), f = faseDe(w);
  m.append(el(`<div class="top"><div><div class="lb">${DN[di(t)].toUpperCase()} ${fmt(t).toUpperCase()}</div><h1>Hoy toca</h1></div>
    <div class="tr">${w >= 1 && w <= 20 ? `<span class="pill" style="--c:${f.c}">SEMANA ${w} · ${f.n.toUpperCase()}${descarga(w) ? ' · DESCARGA' : ''}</span>` : ''}<button class="gear" aria-label="Ajustes">⚙</button></div></div>`));
  $('.gear', m).onclick = ajustes;
  if (DB.draft && DB.draft.k !== key(t)) DB.draft = null;
  m.append(tarjetaHoy(t));
  m.append(tarjetaCheckin(t));
  const avisoSemana = tarjetaNoSubir(); if (avisoSemana) m.append(avisoSemana);
  const avisoFallada = tarjetaFallada(t); if (avisoFallada) m.append(avisoFallada);
  const avisoMovida = tarjetaMovida(t); if (avisoMovida) m.append(avisoMovida);
  const avisoCopia = tarjetaCopia(); if (avisoCopia) m.append(avisoCopia);
  // anillos de la semana
  const lm = lunes(t); let gP = 0, gH = 0, sP = 0, sH = 0;
  for (let i = 0; i < 7; i++) { const d = addD(lm, i), p = planDia(d), k = key(d); if (p.t === 'gym' || p.t === 'cardio') { gP++; if (hecho(d)) gH++; } if (p.t === 'salida') { sP += p.s.h * 60; if (DB.sal[k]) sH += DB.sal[k].min || 0; } }
  const ps = DB.pesos.slice().sort((a, b) => a.f < b.f ? -1 : 1);
  const baj = ps.length > 1 ? ps[0].kg - ps[ps.length - 1].kg : 0;
  const ini = ps.length ? ps[0].kg : 78.5, fP = ps.length > 1 ? baj / Math.max(0.1, ini - PESO_OBJ) : 0;
  m.append(el(`<div class="rings">${anillo(gP ? gH / gP : 0, '#c6ff3d', `${gH}/${gP}`, 'GIMNASIO')}${anillo(sP ? sH / sP : 0, '#4cc9f0', hm(sH / 60).replace(' min', '′'), 'BICI Y MONTE')}${anillo(fP, '#ffb347', ps.length > 1 ? `${baj >= 0 ? '−' : '+'}${num(Math.abs(baj))}` : '—', 'KG')}</div>`));
  // pesarse los lunes
  const pesadoSemana = ps.some(p => parse(p.f) >= lm);
  if (!pesadoSemana && di(t) <= 2) {
    const c = el(`<div class="card hi"><div class="lb">PÉSATE (EN AYUNAS)</div><div class="row"><input id="pq" type="number" inputmode="decimal" step="0.1" placeholder="kg"><button class="btn">Guardar</button></div></div>`);
    $('button', c).onclick = () => { const v = parseFloat(String($('#pq', c).value).replace(',', '.')); if (!v) return toast('Pon el peso'); DB.pesos = DB.pesos.filter(p => p.f !== key(t)); DB.pesos.push({ f: key(t), kg: v }); save(); render(); toast('Peso guardado'); };
    m.append(c);
  }
  // lo siguiente
  for (let i = 1; i <= 7; i++) {
    const d = addD(t, i), p = planDia(d); if (p.t === 'descanso' || p.t === 'libre') continue;
    const c = el(`<button class="card next"><div class="lb">LO SIGUIENTE · ${DN[di(d)].toUpperCase()} ${fmt(d).toUpperCase()}</div><div class="row"><b class="grow">${titulo(p)}</b><span class="mut">›</span></div></button>`);
    c.onclick = () => abrirDia(d); m.append(c); break;
  }
  // semana
  m.append(el('<div class="sec">ESTA SEMANA</div>'));
  const lst = el('<div class="card list"></div>');
  for (let i = 0; i < 7; i++) {
    const d = addD(lm, i), p = planDia(d), ok = hecho(d), esHoy = +d === +t;
    const r = el(`<button class="li ${esHoy ? 'today' : ''}"><span class="dn">${DC[i]} ${d.getDate()}</span><span class="grow ${p.t === 'descanso' ? 'mut' : ''}">${titulo(p)}</span><span>${ok ? '<span class="ok">✓</span>' : esHoy ? '<span class="tag">HOY</span>' : d < t && p.t !== 'descanso' && p.t !== 'libre' ? '<span class="mut small">sin hacer</span>' : ''}</span></button>`);
    r.onclick = () => abrirDia(d); lst.append(r);
  }
  m.append(lst);
  // Monegros
  const dias = Math.round((parse(MONEGROS) - t) / DAY);
  if (dias >= 0) {
    const tot = (parse(MONEGROS) - parse(INICIO)) / DAY, fr = Math.max(0, Math.min(1, 1 - dias / tot));
    m.append(el(`<div class="card"><div class="row"><div class="grow"><div class="lb">ORBEA MONEGROS</div><div class="big">${dias}<small> días</small></div></div><div class="mut small" style="text-align:right">🏁 ${fmt(parse(MONEGROS))} 2027<br>Sariñena<br>fecha confirmada</div></div>
      <div class="phbar">${FASES.map(f => `<span style="flex:${f.a - f.de + 1};background:${f.c};opacity:${w > f.a ? 1 : w >= f.de ? .9 : .25}"></span>`).join('')}</div>
      <div class="phlab">${FASES.map(f => `<span style="flex:${f.a - f.de + 1}">${f.n === 'Construcción' ? 'Constr.' : f.n === 'Específica' ? 'Esp.' : f.n === 'Afinado' ? 'Af.' : f.n}</span>`).join('')}</div>
      <div class="prog"><span style="width:${(fr * 100).toFixed(1)}%"></span></div></div>`));
  }
}
function tarjetaCheckin(t) {
  const k = key(t), c = (DB.check && DB.check[k]) || {};
  const filas = [['sueno', 'Sueño', '1 mal · 5 genial'], ['cansancio', 'Cansancio', '1 agotado · 5 fresco'], ['piernas', 'Piernas', '1 cargadas · 5 frescas']];
  const rec = recomendacionCheck(c);
  const card = el(`<div class="card"><div class="lb">¿CÓMO ESTÁS HOY?</div>
    ${filas.map(([campo, nombre, ayuda]) => `<div class="row" style="margin-top:8px"><div class="grow"><b>${nombre}</b><div class="small mut">${ayuda}</div></div><div class="row" data-campo="${campo}">${[1, 2, 3, 4, 5].map(n => `<button class="btn ghost sm ${c[campo] === n ? 'sel' : ''}" data-n="${n}" aria-label="${nombre} ${n} de 5">${n}</button>`).join('')}</div></div>`).join('')}
    ${rec ? `<div class="small" style="margin-top:10px">${rec.nivel === 'verde' ? '🟢' : rec.nivel === 'ambar' ? '🟠' : '🔴'} ${rec.txt}</div>` : '<div class="small mut" style="margin-top:10px">Toca los tres y te digo si hoy toca normal, acortado o descanso.</div>'}
  </div>`);
  card.querySelectorAll('[data-campo] button').forEach(b => b.onclick = () => {
    DB.check = DB.check || {}; DB.check[k] = Object.assign({}, DB.check[k], { [b.parentElement.dataset.campo]: +b.dataset.n });
    save(); render();
  });
  return card;
}
function tarjetaNoSubir() {
  if (!noSubirEstaSemana()) return null;
  const c = cumplimientoSemana(semana(hoy()) - 1);
  return el(`<div class="card note"><div class="lb">SEMANA DE CONSOLIDAR</div><div class="small">La semana pasada cumpliste ${c.hechas} de ${c.total} sesiones (${Math.round(c.pct * 100)} %). Esta semana no subas kilos ni duración: repite carga y busca cumplir.</div></div>`);
}
function tarjetaFallada(t) {
  // Solo la sesión fallada más reciente de los últimos 3 días, y solo si no está ya resuelta.
  for (let i = 1; i <= 3; i++) {
    const d = addD(t, -i), p = planDia(d), k = key(d);
    if (p.t === 'descanso' || p.t === 'libre' || hecho(d)) continue;
    if (DB.adapt && DB.adapt[k]) return null;
    const destino = proximoDescanso(t);
    const card = el(`<div class="card note"><div class="lb">SESIÓN SIN HACER</div>
      <div class="small">El ${DN[di(d)].toLowerCase()} tocaba «${titulo(p)}» y no se hizo. No la acumules con otra fuerte: o se mueve a un descanso o se da por perdida, y a seguir.</div>
      <div class="row gap" style="margin-top:8px">${destino ? `<button class="btn ghost sm" id="fm">Mover al ${DN[di(destino)].toLowerCase()} ${fmt(destino)}</button>` : ''}<button class="btn ghost sm" id="fp">Dar por perdida</button></div></div>`);
    const bm = $('#fm', card); if (bm) bm.onclick = () => { DB.adapt = DB.adapt || {}; DB.adapt[k] = { estado: 'movida', a: key(destino) }; save(); render(); toast('Movida al día de descanso'); };
    $('#fp', card).onclick = () => { DB.adapt = DB.adapt || {}; DB.adapt[k] = { estado: 'perdida' }; save(); render(); toast('Perdida y olvidada. A por la siguiente.'); };
    return card;
  }
  return null;
}
function tarjetaMovida(t) {
  const k = key(t), origen = Object.keys(DB.adapt || {}).find(o => DB.adapt[o].estado === 'movida' && DB.adapt[o].a === k && !hecho(parse(o)));
  if (!origen) return null;
  const d = parse(origen), p = planDia(d);
  const card = el(`<div class="card hi"><div class="lb">SESIÓN MOVIDA A HOY</div><div class="small">«${titulo(p)}» del ${DN[di(d)].toLowerCase()} ${fmt(d)}. Hazla suave, sin recuperar lo perdido a lo bruto.</div><button class="btn sm wide" id="mv">ABRIRLA</button></div>`);
  $('#mv', card).onclick = () => abrirDia(d);
  return card;
}
function diasSinCopia() {
  if (!DB.ultimaCopia) return null;
  return Math.floor((hoy() - parse(DB.ultimaCopia)) / DAY);
}
function tarjetaCopia() {
  const dias = diasSinCopia();
  if (dias != null && dias <= 7) return null;
  const card = el(`<div class="card note"><div class="lb">COPIA DE SEGURIDAD</div><div class="small">${dias == null ? 'Aún no has guardado ninguna copia. Tus datos solo están en este móvil.' : `Hace ${dias} días de tu última copia.`} Guarda una ahora y no pierdes el historial si cambias de móvil.</div><button class="btn sm wide" id="cp">⬇ GUARDAR COPIA AHORA</button></div>`);
  $('#cp', card).onclick = () => { exportarCopia(); render(); };
  return card;
}
function exportarCopia() {
  DB.ultimaCopia = key(hoy()); save();
  const b = new Blob([JSON.stringify(DB)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b);
  a.download = `monegros27-copia-${key(hoy())}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('Copia guardada');
}
function titulo(p) {
  if (p.t === 'gym') return `🏋️ ${RUTINAS[p.r].n} · ${RUTINAS[p.r].sub.split(',')[0]}`;
  if (p.t === 'salida') return p.s.tipo === 'carrera' ? '🏁 ORBEA MONEGROS · DÍA DE CARRERA' : `${p.s.tipo === 'btt' ? '🚵 BTT' : '🥾 Monte'} · ${p.s.txt}`;
  if (p.t === 'cardio') return `🚴 ${p.n} · ${p.min} min`;
  if (p.t === 'carrera') return '🏁 Monegros';
  return p.txt || 'Descanso';
}
function anillo(fr, col, txt, lab) {
  const r = 30, L = 2 * Math.PI * r, f = Math.max(0, Math.min(1, fr));
  return `<div class="ring"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" stroke="#1c2530" stroke-width="8"/><circle class="arc" cx="38" cy="38" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L * (1 - f)).toFixed(1)}" style="--L:${L.toFixed(1)}" transform="rotate(-90 38 38)"/><text x="38" y="44" text-anchor="middle">${txt}</text></svg><span>${lab}</span></div>`;
}
function tarjetaHoy(t) {
  const p = planDia(t), k = key(t);
  if (p.t === 'gym') {
    const R = RUTINAS[p.r], it = rutina(p.r, t), ok = DB.ses[k], dr = DB.draft && DB.draft.k === k;
    const c = el(`<div class="hero" style="--c:${R.c}"><div class="hfoto">${it.slice(0, 3).map(x => `<img src="${img(x.e.img || x.id, 1)}" alt="">`).join('')}<span class="hpill">${R.n.toUpperCase()} · ${p.r === 'V' ? '45 MIN' : '1 HORA'}</span></div>
      <div class="hb"><div class="grow"><b>${R.sub}</b><div class="mut small">${ok ? `Hecho · ${Math.round(ok.dur)} min · ${num(ok.vol / 1000)} t movidas` : `${it.length} ejercicios${p.r === 'V' ? ' · 25 min de bici' : ''}`}</div></div></div>
      <button class="btn big wide">${ok ? 'VER LO QUE HICE' : dr ? 'CONTINUAR' : 'EMPEZAR'}</button></div>`);
    $('.btn', c).onclick = () => ok ? resumen(k) : entreno(p.r, t);
    $('.hfoto', c).onclick = () => verRutina(p.r, t);
    return c;
  }
  if (p.t === 'salida') {
    const s = p.s, r = DB.sal[k];
    const esCarrera = s.tipo === 'carrera';
    const c = el(`<div class="hero" style="--c:${esCarrera ? '#ff5d73' : '#4cc9f0'}"><div class="hfoto big"><span class="hic">${s.tipo === 'monte' ? '🥾' : esCarrera ? '🏁' : '🚵'}</span><span class="hpill">${s.tipo === 'monte' ? 'MONTE' : esCarrera ? '🏁 DÍA DE CARRERA · ORBEA MONEGROS' : 'BTT'}${s.h ? ' · ' + hm(s.h).toUpperCase() : ''}</span></div>
      <div class="hb"><div class="grow"><b>${esCarrera ? '🏁 ORBEA MONEGROS' : s.txt}</b><div class="mut small">${r ? `Hecho · ${r.min} min${r.km ? ' · ' + num(r.km) + ' km' : ''}${r.des ? ' · ' + r.des + ' m' : ''}${r.pulso ? ' · ♥ ' + r.pulso : ''} · ${r.sens}` : esCarrera ? 'El día grande: 24 abr 2027 en Sariñena, fecha confirmada.' : 'Ritmo suave: que puedas hablar. Come y bebe cada 30-45 min.'}</div></div></div>
      <button class="btn big wide">${r ? 'EDITAR' : esCarrera ? 'APUNTAR LA CARRERA' : 'APUNTAR LA SALIDA'}</button></div>`);
    $('.btn', c).onclick = () => apuntarSalida(t); return c;
  }
  if (p.t === 'cardio') {
    const ok = DB.car[k];
    const c = el(`<div class="hero" style="--c:#ffb347"><div class="hb"><div class="grow"><b>🚴 ${p.n} · ${p.min} min</b><div class="mut small">${p.txt}</div></div></div><button class="btn big wide">${ok ? '✓ HECHO' : 'MARCAR HECHO'}</button></div>`);
    $('.btn', c).onclick = () => { if (ok) delete DB.car[k]; else DB.car[k] = { min: p.min }; save(); render(); }; return c;
  }
  return el(`<div class="hero rest"><div class="hb"><div class="grow"><b>😌 Descanso</b><div class="mut small">${p.txt && p.txt !== 'Descanso' ? p.txt : 'Hoy toca recuperar. Caminar un rato si te apetece.'}</div></div></div></div>`);
}
function abrirDia(d) {
  const p = planDia(d);
  if (p.t === 'gym') { if (DB.ses[key(d)]) return resumen(key(d)); return verRutina(p.r, d); }
  if (p.t === 'salida') return apuntarSalida(d);
  if (p.t === 'cardio') { if (+d <= +hoy()) { const k = key(d); if (DB.car[k]) delete DB.car[k]; else DB.car[k] = { min: p.min }; save(); render(); } return; }
}

// ---------- ver rutina ----------
function verRutina(r, d) {
  const R = RUTINAS[r], it = rutina(r, d), w = semana(d);
  const o = overlay(`${R.n}`, `${DN[di(d)]} ${fmt(d)} · semana ${w}${descarga(w) ? ' · descarga' : ''}`);
  o.b.append(el(`<div class="card" style="border-left:4px solid ${R.c}"><b>${R.sub}</b><div class="mut small">${r === 'V' ? '25 min de bici, 2 ejercicios suaves y estiramientos.' : `1 hora total, descansos incluidos: calentamiento 5 min · principal solo · 2 superseries · core · bici final opcional ${R.bici} min · estiramientos 3 min.`}</div></div>`));
  if (r !== 'V' && !it.some(x => x.e.pierna)) o.b.append(el('<div class="card note small">Esta semana el miércoles va sin pierna: solo espalda, hombro y core.</div>'));
  it.forEach((x, i) => {
    const sg = sugerencia(x.id);
    const c = el(`<button class="card ex"><img src="${img(x.e.img || x.id, 0)}" alt=""><div class="grow"><b>${i + 1}. ${x.e.n}</b><div class="small mut">${x.sets} × ${x.reps[0]}-${x.reps[1]}${x.e.uni ? ' por lado' : ''} · deja ${x.res} en reserva</div><div class="small acc">${sg.kg != null ? `${sg.sube ? 'Sube a ' : 'Tu peso: '}${num(sg.kg)} kg` : 'Primera vez: elige un peso que cueste al final'}</div></div><span class="mut">›</span></button>`);
    c.onclick = () => ficha(x.id); o.b.append(c);
  });
  if (+d === +hoy() && !DB.ses[key(d)]) { const b = el(`<button class="btn big wide">${DB.draft && DB.draft.k === key(d) ? 'CONTINUAR' : 'EMPEZAR'}</button>`); b.onclick = () => { o.close(); entreno(r, d); }; o.b.append(b); }
}
function ficha(id) {
  const e = EJ[id], h = DB.hist[id] || [];
  const o = overlay(e.n, h.length ? `Mejor: ${num(Math.max(...h.map(x => x.kg)))} kg` : 'Aún sin registros');
  o.b.append(el(`<div class="pair"><div><img src="${img(e.img || id, 0)}" alt=""><span>INICIO</span></div><div><img src="${img(e.img || id, 1)}" alt=""><span>FINAL</span></div></div>`));
  o.b.append(el(`<div class="card"><div class="lb">CÓMO SE HACE</div><ol>${e.t.map(x => `<li>${x}</li>`).join('')}</ol><div class="small mut">Subir con decisión, bajar despacio (2-3 s). Nunca hasta el fallo.</div></div>`));
  if (h.length > 1) o.b.append(el(`<div class="card"><div class="lb">TU PESO EN ESTE EJERCICIO</div>${linea(h.map(x => ({ x: +parse(x.f), y: x.kg })), null)}</div>`));
  if (h.length) o.b.append(el(`<div class="card list">${h.slice().reverse().slice(0, 8).map(x => `<div class="li"><span class="dn">${fmt(parse(x.f))}</span><span class="grow">${num(x.kg)} kg × ${x.reps.join(' · ')}</span></div>`).join('')}</div>`));
}

// ---------- ENTRENO GUIADO ----------
let restT = null, wake = null;
const fmtSeg = seg => `${Math.floor(seg / 60)}:${pad(seg % 60)}`;
const fmtDescanso = seg => seg >= 120 ? '2 min' : seg === 90 ? '1 min 30' : seg === 75 ? '1 min 15' : seg === 60 ? '1 min' : `${seg} s`;
// Bloques guiados: principal solo, parejas en superserie y core al final.
// Si una fase quita ejercicios (p. ej. miércoles sin pierna desde la semana 17), el bloque se queda con los que haya.
function bloquesDe(r, ex) {
  const defs = (RUTINAS[r].bloques || ex.map(x => [x.id]));
  const bloques = defs.map(ids => ids.map(id => ex.findIndex(x => x.id === id)).filter(i => i >= 0)).filter(b => b.length);
  const usados = new Set(bloques.flat());
  ex.forEach((x, i) => { if (!usados.has(i)) bloques.push([i]); });
  return bloques;
}
async function despierto(on) { try { if (on && 'wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); else if (!on && wake) { wake.release(); wake = null; } } catch (e) { } }
function entreno(r, d) {
  const k = key(d), R = RUTINAS[r];
  if (!DB.draft || DB.draft.k !== k || DB.draft.r !== r) {
    DB.draft = { k, r, paso: 0, t0: Date.now(), cardio: false, est: false,
      ex: rutina(r, d).map(x => { const sg = sugerencia(x.id); return { id: x.id, sets: Array.from({ length: x.sets }, () => ({ kg: sg.kg, reps: x.reps[0], ok: false })), reps: x.reps, res: x.res, feel: null }; }) };
    save();
  }
  const D = DB.draft, N = D.ex.length;
  const bloques = bloquesDe(r, D.ex);
  const pasos = R.biciPrimero ? ['bici', ...bloques, 'est'] : ['cal', ...bloques, 'bici', 'est'];
  const objetivo = (R.objetivo || 60) * 60;
  if (D.paso >= pasos.length) D.paso = pasos.length - 1; // borradores de la versión anterior, con más pasos
  const o = overlay(R.n, '', () => { parar(); despierto(false); render(); });
  despierto(true);
  const reloj = el('<b class="clock">0:00</b>'); o.h.append(reloj);
  const tick = () => {
    const s = Math.floor((Date.now() - D.t0) / 1000), quedan = objetivo - s;
    reloj.textContent = quedan >= 0 ? `${fmtSeg(s)} · quedan ${fmtSeg(quedan)}` : `${fmtSeg(s)} · +${fmtSeg(-quedan)}`;
    reloj.title = `Objetivo: ${R.objetivo || 60} min en total, descansos incluidos`;
    reloj.style.color = quedan < 0 ? 'var(--red)' : quedan <= 600 ? 'var(--orange)' : '';
  };
  const ti = setInterval(() => { if (!document.body.contains(o.o)) return clearInterval(ti); tick(); }, 1000); tick();
  const foot = el('<div class="foot"></div>'); o.o.append(foot);
  const ir = i => { D.paso = Math.max(0, Math.min(pasos.length - 1, i)); save(); pinta(); o.o.scrollTop = 0; };
  const botones = (txt, fn) => {
    foot.innerHTML = ''; const g = el(`<div class="fg ${D.paso ? '' : 'one'}"></div>`);
    if (D.paso) { const a = el('<button class="btn ghost big">‹</button>'); a.onclick = () => ir(D.paso - 1); g.append(a); }
    const b = el(`<button class="btn big">${txt}</button>`); b.onclick = fn || (() => ir(D.paso + 1)); g.append(b); foot.append(g);
  };
  const pinta = () => {
    const p = pasos[D.paso]; o.b.innerHTML = '';
    $('span', o.h).textContent = p === 'cal' ? `Calentamiento · objetivo ${R.objetivo || 60} min` : p === 'bici' ? 'Bici estática' : p === 'est' ? 'Estiramientos' : Array.isArray(p) && p.length > 1 ? 'Superserie · alterna los dos ejercicios' : `Ejercicio ${p[0] + 1} de ${N}`;
    o.b.append(el(`<div class="steps">${pasos.map((_, i) => `<span class="${i < D.paso ? 'done' : i === D.paso ? 'on' : ''}"></span>`).join('')}</div>`));
    if (p === 'cal') {
      o.b.append(el('<h2>Calentamiento · 5 min</h2><div class="card small">Todo cuenta dentro de la hora: 3 min de bici, 1 min de sentadillas sin peso y 1 min de aproximación.</div>'));
      CALENTAMIENTO.forEach((c, i) => o.b.append(el(`<div class="card ex">${c.id ? `<img src="${img(c.id, 1)}" alt="">` : '<div class="thumb">↻</div>'}<div class="grow"><b>${i + 1}. ${c.n}</b><div class="small mut">${c.t}</div></div></div>`)));
      botones('YA HE CALENTADO →');
    } else if (Array.isArray(p)) {
      const esUltimoBloque = D.paso === pasos.length - (R.biciPrimero ? 2 : 3);
      if (p.length > 1) o.b.append(el(`<div class="card hi small"><b>Superserie:</b> haz una serie del primero y, sin pausa larga, una del segundo. Al terminar la ronda, descansa ${fmtDescanso(Math.max(...p.map(i => EJ[D.ex[i].id].d)))} y repite. Así el descanso de cada músculo es el tiempo del otro ejercicio más esa pausa.</div>`));
      else if (!R.biciPrimero && D.paso === 1) o.b.append(el('<div class="card hi small"><b>Ejercicio principal:</b> este va solo, con 2 min de descanso entre series para mover peso de verdad.</div>'));
      p.forEach(i => pintaEj(o.b, D.ex[i], i, pinta, p, D));
      botones(esUltimoBloque ? (R.biciPrimero ? 'A ESTIRAR →' : 'A LA BICI →') : p.length > 1 ? 'SUPERSERIE HECHA →' : 'SIGUIENTE →');
    } else if (p === 'bici') {
      o.b.append(el(`<h2>Bici estática · ${R.bici} min</h2>`));
      o.b.append(el(`<div class="pair"><div><img src="${img('Bicycling_Stationary', 0)}" alt=""></div><div><img src="${img('Bicycling_Stationary', 1)}" alt=""></div></div>`));
      o.b.append(el(`<div class="card">Suave, en zona 2: tienes que poder hablar. Cadencia alta (85-95 pedaladas por minuto) y poca resistencia.${R.biciPrimero ? ' Mañana hay salida: solo soltar piernas.' : ' Es opcional dentro de la hora: si el reloj aprieta, sáltala y ve a estirar; la fuerza ya está hecha.'}</div>`));
      o.b.append(temporizador(R.bici * 60, () => { D.cardio = true; save(); }));
      botones(R.biciPrimero ? 'BICI HECHA → EJERCICIOS' : 'BICI HECHA / SALTAR → ESTIRAR', () => { if (R.biciPrimero) D.cardio = true; ir(D.paso + 1); });
    } else {
      const listaEst = R.biciPrimero ? ESTIRAMIENTOS : ESTIRAMIENTOS_CORTOS;
      o.b.append(el(`<h2>Estiramientos · ${R.biciPrimero ? '8 min' : '3 min'}</h2>${R.biciPrimero ? '' : '<div class="card small">Los esenciales para cerrar dentro de la hora: cuádriceps, isquiotibiales y flexor de cadera, 25 s por lado.</div>'}`));
      const go = el(`<button class="btn big wide">${D.est ? '✓ HECHOS · REPETIR' : '▶ EMPEZAR (VAN SOLOS)'}</button>`); go.onclick = () => estirar(() => { D.est = true; save(); pinta(); }, listaEst); o.b.append(go);
      listaEst.forEach((s, i) => o.b.append(el(`<div class="card ex"><img src="${img(s.id, 1)}" alt=""><div class="grow"><b>${i + 1}. ${s.n}</b><div class="small mut">${s.s} s${s.lados ? ' por lado' : ''} · ${s.t}</div></div></div>`)));
      botones('TERMINAR ENTRENO ✓', () => terminar(o));
    }
  };
  pinta();
}
function pintaEj(b, x, i, repinta, bloque = [i], D = null) {
  const e = EJ[x.id], sg = sugerencia(x.id);
  b.append(el(`<h2>${e.n}</h2>`));
  b.append(el(`<div class="anim"${bloque.length > 1 ? ' style="aspect-ratio:16/7"' : ''}><img src="${img(e.img || x.id, 0)}" alt=""><img class="b" src="${img(e.img || x.id, 1)}" alt=""></div>`));
  b.append(el(`<div class="target"><div class="lb">HOY TOCA</div><b>${x.sets.length} × ${x.reps[0]}-${x.reps[1]}${e.uni ? ' por lado' : ''}</b><div class="small mut">Deja ${x.res} repeticiones en reserva · ${bloque.length > 1 && D ? `en superserie · pausa de ${fmtDescanso(Math.max(...bloque.map(n => EJ[D.ex[n].id].d)))} al cerrar la ronda` : `descanso ${fmtDescanso(e.d)}`}</div>
    ${sg.antes ? `<div class="small ${sg.sube ? 'acc' : 'mut'}">La última vez: ${num(sg.antes.kg)} kg × ${sg.antes.reps.join(' · ')}${sg.sube ? ` → hoy sube a ${num(sg.kg)} kg` : ''}</div>` : '<div class="small acc">Primera vez: busca un peso con el que la última repetición cueste pero salga limpia.</div>'}</div>`));
  const box = el('<div class="sets"></div>');
  x.sets.forEach((s, j) => {
    const r = el(`<div class="set ${s.ok ? 'ok' : ''}"><span class="sn">${j + 1}</span>
      <div class="stp"><button data-a="k-">−</button><span>${s.kg != null ? num(s.kg) : '—'}<small> kg</small></span><button data-a="k+">+</button></div>
      <div class="stp"><button data-a="r-">−</button><span>${s.reps}<small> rep</small></span><button data-a="r+">+</button></div>
      <button class="chk">${s.ok ? '✓' : ''}</button></div>`);
    r.querySelectorAll('[data-a]').forEach(bt => bt.onclick = () => {
      const a = bt.dataset.a, inc = e.inc;
      if (a === 'k-') s.kg = Math.max(0, (s.kg || 0) - inc); if (a === 'k+') s.kg = (s.kg || 0) + inc;
      if (a === 'r-') s.reps = Math.max(0, s.reps - 1); if (a === 'r+') s.reps++;
      if (a[0] === 'k') x.sets.forEach((o, n) => { if (n > j && !o.ok) o.kg = s.kg; });
      save(); repinta();
    });
    $('.chk', r).onclick = () => {
      if (s.kg == null) return toast('Primero pon el peso con + y −');
      s.ok = !s.ok; save();
      if (s.ok && bloque.length > 1 && D) {
        const pareja = bloque.map(n => D.ex[n]);
        const quedan = pareja.some(y => y.sets.some(o => !o.ok));
        const esPrimero = bloque[0] === i;
        const companero = pareja[esPrimero ? 1 : 0];
        if (quedan && esPrimero && companero.sets[j] && !companero.sets[j].ok) toast(`Sin pausa larga: a por ${EJ[companero.id].n}`);
        else if (quedan) descanso(Math.max(...pareja.map(y => EJ[y.id].d)));
      } else if (s.ok && x.sets.some(o => !o.ok)) descanso(e.d);
      if (s.ok && x.sets.every(o => o.ok)) vib(60);
      repinta();
    };
    box.append(r);
  });
  b.append(box);
  const row = el('<div class="row gap"><button class="btn ghost sm">+ Serie</button><button class="btn ghost sm">ⓘ Cómo se hace</button></div>');
  const [ad, fi] = row.querySelectorAll('button');
  ad.onclick = () => { const l = x.sets[x.sets.length - 1]; x.sets.push({ kg: l.kg, reps: l.reps, ok: false }); save(); repinta(); };
  fi.onclick = () => ficha(x.id); b.append(row);
  // Máquina ocupada: cambia a la alternativa del mismo músculo sin perder series ni descansos
  const alts = ALT[x.orig || x.id];
  if (alts && alts.length) {
    const oc = el(`<button class="btn ghost sm wide">🚧 Máquina ocupada · dame una alternativa</button>`);
    oc.onclick = () => {
      x.orig = x.orig || x.id;
      const lista = [x.orig, ...alts];
      const sig = lista[(lista.indexOf(x.id) + 1) % lista.length];
      x.id = sig;
      const sg2 = sugerencia(sig);
      x.sets.forEach(s => { if (!s.ok) s.kg = sg2.kg; });
      save(); toast(sig === x.orig ? `De vuelta a ${EJ[sig].n}` : `Alternativa: ${EJ[sig].n}`); repinta();
    };
    b.append(oc);
  }
  if (x.sets.every(o => o.ok)) {
    const f = el(`<div class="card"><div class="lb">¿CÓMO HA IDO?</div><div class="row gap">${[['facil', 'Fácil'], ['bien', 'Bien'], ['duro', 'Duro']].map(([k, t]) => `<button class="btn ghost sm ${x.feel === k ? 'sel' : ''}" data-k="${k}">${t}</button>`).join('')}</div></div>`);
    f.querySelectorAll('button').forEach(bt => bt.onclick = () => { x.feel = bt.dataset.k; save(); repinta(); });
    b.append(f);
  }
}
function descanso(seg) {
  parar(); let fin = Date.now() + seg * 1000;
  const bar = el(`<div class="rest"><span class="lb">DESCANSO<br>${fmtDescanso(seg)}</span><b>0:00</b><button class="btn ghost sm">+15 s</button><button class="btn sm">Saltar</button></div>`);
  document.body.append(bar);
  const [mas, sal] = bar.querySelectorAll('button');
  const t = () => { const s = Math.ceil((fin - Date.now()) / 1000); if (s <= 0) { parar(); vib([300, 120, 300]); toast('¡A por la siguiente serie!'); return; } $('b', bar).textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`; };
  mas.onclick = () => { fin += 15000; t(); }; sal.onclick = parar;
  restT = setInterval(t, 250); t();
}
function parar() { clearInterval(restT); restT = null; document.querySelectorAll('.rest').forEach(x => x.remove()); }
function temporizador(seg, alAcabar) {
  const c = el(`<div class="card timer"><b>${Math.floor(seg / 60)}:00</b><button class="btn">▶ Empezar</button></div>`);
  let int = null, fin = 0;
  $('button', c).onclick = () => {
    if (int) { clearInterval(int); int = null; $('button', c).textContent = '▶ Seguir'; c.dataset.rest = Math.ceil((fin - Date.now()) / 1000); return; }
    const resto = +(c.dataset.rest || seg); fin = Date.now() + resto * 1000; $('button', c).textContent = '❚❚ Pausa';
    int = setInterval(() => { const s = Math.ceil((fin - Date.now()) / 1000); if (!document.body.contains(c)) return clearInterval(int); if (s <= 0) { clearInterval(int); $('b', c).textContent = '¡Hecho!'; vib([400, 150, 400]); alAcabar && alAcabar(); return; } $('b', c).textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`; }, 250);
  };
  return c;
}
function estirar(alAcabar, lista = ESTIRAMIENTOS) {
  const cola = []; lista.forEach(s => { if (s.lados) { cola.push([s, 'Lado derecho']); cola.push([s, 'Lado izquierdo']); } else cola.push([s, '']); });
  let i = 0, int = null;
  const o = overlay('Estiramientos', '', () => clearInterval(int));
  const paso = () => {
    clearInterval(int);
    if (i >= cola.length) { o.close(); vib([200, 100, 200, 100, 400]); toast('Estiramientos hechos'); alAcabar && alAcabar(); return; }
    const [s, lado] = cola[i]; let fin = Date.now() + s.s * 1000;
    $('span', o.h).textContent = `${i + 1} de ${cola.length}`;
    o.b.innerHTML = `<div class="anim"><img src="${img(s.id, 0)}" alt=""><img class="b" src="${img(s.id, 1)}" alt=""></div><h2>${s.n}</h2><div class="acc">${lado}</div><p class="mut">${s.t}</p><div class="bigclock">${s.s}</div><div class="row gap"><button class="btn ghost">‹ Anterior</button><button class="btn">Siguiente ›</button></div>`;
    const [a, n] = o.b.querySelectorAll('.btn'); a.onclick = () => { i = Math.max(0, i - 1); paso(); }; n.onclick = () => { i++; paso(); };
    int = setInterval(() => { const r = Math.ceil((fin - Date.now()) / 1000); if (r <= 0) { vib(150); i++; paso(); return; } $('.bigclock', o.b).textContent = r; }, 250);
  };
  paso();
}
function terminar(o) {
  const D = DB.draft; const hechas = D.ex.reduce((a, x) => a + x.sets.filter(s => s.ok).length, 0);
  if (!hechas && !D.cardio) return toast('No has marcado ninguna serie');
  const pend = D.ex.reduce((a, x) => a + x.sets.filter(s => !s.ok).length, 0);
  if (pend && !confirm(`Te quedan ${pend} series sin marcar. ¿Terminar igualmente?`)) return;
  let vol = 0; const subidas = [];
  D.ex.forEach(x => {
    const ok = x.sets.filter(s => s.ok); if (!ok.length) return;
    const kg = Math.max(...ok.map(s => s.kg || 0)); const reps = ok.map(s => s.reps);
    ok.forEach(s => vol += (s.kg || 0) * s.reps * (EJ[x.id].uni ? 2 : 1));
    const h = DB.hist[x.id] || []; const ant = h.length ? h[h.length - 1].kg : null;
    if (ant != null && kg > ant) subidas.push(x.id);
    h.push({ f: D.k, kg, reps, top: x.reps[1], feel: x.feel }); DB.hist[x.id] = h;
  });
  DB.ses[D.k] = { r: D.r, dur: (Date.now() - D.t0) / 60000, vol, cardio: D.cardio, est: D.est, subidas, ex: D.ex.map(x => ({ id: x.id, sets: x.sets.filter(s => s.ok) })) };
  DB.draft = null; save(); parar(); o.close();
  resumen(D.k, true);
}
function resumen(k, recien) {
  const S = DB.ses[k]; if (!S) return;
  const o = overlay(recien ? '¡Entreno hecho!' : RUTINAS[S.r].n, `${DN[di(parse(k))]} ${fmt(parse(k))}`, () => render());
  const series = S.ex.reduce((a, x) => a + x.sets.length, 0);
  o.b.append(el(`<div class="stats"><div><b>${Math.round(S.dur)}</b><span>MINUTOS</span></div><div><b>${num(S.vol / 1000)}</b><span>TONELADAS</span></div><div><b>${series}</b><span>SERIES</span></div></div>`));
  if (S.subidas && S.subidas.length) o.b.append(el(`<div class="card hi"><b>📈 Has subido peso en ${S.subidas.length} ejercicio${S.subidas.length > 1 ? 's' : ''}</b><div class="small">${S.subidas.map(id => EJ[id].n).join(' · ')}</div></div>`));
  o.b.append(el(`<div class="sec">LO QUE HICISTE</div>`));
  S.ex.forEach(x => { if (!x.sets.length) return; const sg = sugerencia(x.id); o.b.append(el(`<div class="card ex"><img src="${img(EJ[x.id].img || x.id, 1)}" alt=""><div class="grow"><b>${EJ[x.id].n}</b><div class="small mut">${x.sets.map(s => `${num(s.kg)}×${s.reps}`).join(' · ')}</div><div class="small ${sg.sube ? 'acc' : 'mut'}">${sg.sube ? `Próxima vez: ${num(sg.kg)} kg` : 'Próxima vez: mismo peso, a por más repeticiones'}</div></div></div>`)); });
  o.b.append(el(`<div class="small mut">${S.cardio ? '✓' : '·'} Bici estática  ${S.est ? '✓' : '·'} Estiramientos</div>`));
  if (!recien) { const b = el('<button class="btn ghost wide danger">Borrar este entreno</button>'); b.onclick = () => { if (!confirm('¿Borrar este entreno?')) return; delete DB.ses[k]; Object.keys(DB.hist).forEach(id => DB.hist[id] = DB.hist[id].filter(h => h.f !== k)); save(); o.close(); }; o.b.append(b); }
  if (recien) { vib([80, 60, 80]); if (S.subidas && S.subidas.length) confeti(); }
}

// ---------- salidas ----------
// Lee un GPX de Garmin/Strava sin librerías: tiempo, distancia, desnivel positivo y pulso medio si lo trae.
function parseGPX(texto) {
  const bloques = texto.match(/<trkpt\b[^>]*>[\s\S]*?<\/trkpt>|<trkpt\b[^>]*\/>/g) || [];
  const pts = [];
  for (const b of bloques) {
    const lat = parseFloat((b.match(/\blat="([-\d.]+)"/) || [])[1]);
    const lon = parseFloat((b.match(/\blon="([-\d.]+)"/) || [])[1]);
    if (!isFinite(lat) || !isFinite(lon)) continue;
    const ele = parseFloat((b.match(/<ele>([-\d.]+)<\/ele>/) || [])[1]);
    const t = (b.match(/<time>([^<]+)<\/time>/) || [])[1];
    const hr = parseFloat((b.match(/<(?:[\w-]+:)?hr>(\d+(?:\.\d+)?)<\/(?:[\w-]+:)?hr>/) || [])[1]);
    pts.push({ lat, lon, ele: isFinite(ele) ? ele : null, t: t ? Date.parse(t) : null, hr: isFinite(hr) && hr > 0 ? hr : null });
  }
  if (pts.length < 2) return null;
  const R = 6371000, rad = x => x * Math.PI / 180;
  let metros = 0, desnivel = 0, refEle = pts.find(p => p.ele != null)?.ele ?? null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    metros += 2 * R * Math.asin(Math.sqrt(h));
    // Umbral de 3 m para que el ruido del GPS no infle el desnivel.
    if (b.ele != null && refEle != null) { if (b.ele - refEle >= 3) { desnivel += b.ele - refEle; refEle = b.ele; } else if (refEle - b.ele >= 3) refEle = b.ele; }
  }
  const tiempos = pts.map(p => p.t).filter(t => t != null && isFinite(t));
  const pulsos = pts.map(p => p.hr).filter(x => x != null);
  return {
    min: tiempos.length > 1 ? Math.round((Math.max(...tiempos) - Math.min(...tiempos)) / 60000) : 0,
    km: Math.round(metros / 100) / 10,
    des: Math.round(desnivel),
    pulso: pulsos.length ? Math.round(pulsos.reduce((a, x) => a + x, 0) / pulsos.length) : 0,
    fecha: tiempos.length ? key(new Date(Math.min(...tiempos))) : null,
  };
}
function apuntarSalida(d) {
  const p = planDia(d), k = key(d), r = DB.sal[k] || {}, s = p.s || { tipo: 'btt', h: 2, txt: 'Salida' };
  const o = overlay(s.tipo === 'monte' ? '🥾 Monte' : s.tipo === 'carrera' ? '🏁 Orbea Monegros' : '🚵 BTT', `${DN[di(d)]} ${fmt(d)} · toca: ${s.h ? hm(s.h) : s.txt}`);
  o.b.innerHTML = `<div class="card">${s.tipo === 'carrera' ? '🏁 <b>Día de carrera: ORBEA MONEGROS.</b> 24 abr 2027 en Sariñena, fecha confirmada.' : s.txt}</div>
    <div class="card"><div class="lb">SIN TECLEAR</div><div class="small mut">Importa el GPX de Garmin o Strava y relleno tiempo, kilómetros, desnivel y pulso medio. O usa el registro rápido: solo duración y sensación.</div>
    <div class="row gap" style="margin-top:8px"><button class="btn ghost sm" id="gpx">⬆ Importar GPX</button><button class="btn ghost sm" id="rapido">⚡ Registro rápido</button></div>
    <div class="small" id="gpxmsg" style="margin-top:6px"></div></div>
    <div class="grid2"><label class="fld"><span>Minutos</span><input id="sm" type="number" inputmode="numeric" value="${r.min || Math.round(s.h * 60) || ''}"></label>
    <label class="fld"><span>Kilómetros</span><input id="sk" type="number" inputmode="decimal" step="0.1" value="${r.km || ''}"></label>
    <label class="fld"><span>Desnivel (m)</span><input id="sd" type="number" inputmode="numeric" value="${r.des || ''}"></label>
    <label class="fld"><span>Pulso medio (opcional)</span><input id="sp" type="number" inputmode="numeric" value="${r.pulso || ''}"></label></div>
    <div class="lb" style="margin-top:12px">¿QUÉ TAL?</div><div class="row gap" id="ss">${['Bien', 'Normal', 'Cansado', 'Molestia'].map(x => `<button class="btn ghost sm ${(r.sens || 'Bien') === x ? 'sel' : ''}">${x}</button>`).join('')}</div>
    <label class="fld"><span>Nota (opcional)</span><input id="sn" value="${(r.nota || '').replace(/"/g, '&quot;')}"></label>
    <button class="btn big wide" id="sg">GUARDAR</button>${DB.sal[k] ? '<button class="btn ghost wide danger" id="sb">Borrar</button>' : ''}`;
  let sens = r.sens || 'Bien';
  o.b.querySelectorAll('#ss button').forEach(b => b.onclick = () => { sens = b.textContent; o.b.querySelectorAll('#ss button').forEach(x => x.classList.toggle('sel', x === b)); });
  const n = id => parseFloat(String($(id, o.b).value).replace(',', '.')) || 0;
  const guardar = (rapido) => {
    if (!n('#sm')) return toast('Pon al menos los minutos');
    DB.sal[k] = rapido
      ? { tipo: s.tipo, min: n('#sm'), km: r.km || 0, des: r.des || 0, pulso: r.pulso || 0, sens, nota: r.nota || '' }
      : { tipo: s.tipo, min: n('#sm'), km: n('#sk'), des: n('#sd'), pulso: n('#sp'), sens, nota: $('#sn', o.b).value.trim() };
    save(); o.close(); render();
    toast(sens === 'Molestia' ? 'Apuntado. Con molestia, la próxima más suave.' : '¡Salida apuntada!');
  };
  $('#sg', o.b).onclick = () => guardar(false);
  $('#rapido', o.b).onclick = () => guardar(true);
  $('#gpx', o.b).onclick = () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.gpx,application/gpx+xml,text/xml';
    i.onchange = () => i.files[0] && i.files[0].text().then(texto => {
      const g = parseGPX(texto);
      if (!g) return toast('Ese archivo no parece un GPX con ruta');
      if (g.min) $('#sm', o.b).value = g.min;
      if (g.km) $('#sk', o.b).value = g.km;
      if (g.des) $('#sd', o.b).value = g.des;
      if (g.pulso) $('#sp', o.b).value = g.pulso;
      $('#gpxmsg', o.b).textContent = `GPX leído: ${g.min} min · ${num(g.km)} km · ${g.des} m${g.pulso ? ' · ♥ ' + g.pulso : ' · sin pulso en el archivo'}${g.fecha && g.fecha !== k ? ` · ojo, el GPX es del ${fmt(parse(g.fecha))}` : ''}. Revisa y pulsa Guardar.`;
    }).catch(() => toast('No he podido leer ese archivo'));
    i.click();
  };
  const del = $('#sb', o.b); if (del) del.onclick = () => { delete DB.sal[k]; save(); o.close(); render(); };
}

// ---------- PLAN ----------
let planAbierta = null;
function vPlan(m) {
  const t = hoy(), wh = semana(t);
  if (planAbierta == null) planAbierta = Math.max(1, Math.min(20, wh));
  m.append(el('<div class="top"><div><div class="lb">20 SEMANAS</div><h1>Plan</h1></div></div>'));
  m.append(el(`<div class="card"><div class="phbar tall">${FASES.map(f => `<span style="flex:${f.a - f.de + 1};background:${f.c};opacity:${wh >= f.de ? 1 : .35}"></span>`).join('')}</div><div class="phlab">${FASES.map(f => `<span style="flex:${f.a - f.de + 1}">${f.n === 'Construcción' ? 'Construcción' : f.n === 'Específica' ? 'Esp.' : f.n === 'Afinado' ? 'Af.' : f.n}</span>`).join('')}</div>
    <div class="small mut" style="margin-top:8px">Repeticiones en los ejercicios grandes: 10-12 en diciembre (técnica), 6-10 en enero y febrero (fuerza), 6-8 en marzo y mantenimiento en abril. Descarga en las semanas 4, 8, 12 y 16.</div></div>`));
  for (let w = 1; w <= 20; w++) {
    const lm = addD(parse(INICIO), (w - 1) * 7), f = faseDe(w), ab = planAbierta === w;
    let hechos = 0, total = 0;
    for (let i = 0; i < 7; i++) { const d = addD(lm, i), p = planDia(d); if (p.t !== 'descanso' && p.t !== 'libre') { total++; if (hecho(d)) hechos++; } }
    const c = el(`<div class="card wk ${ab ? 'open' : ''} ${w === wh ? 'cur' : ''}" style="--c:${f.c}"><button class="wh"><span class="wn">${w}</span><div class="grow"><b>${fmt(lm)} - ${fmt(addD(lm, 6))}</b><div class="small mut">${f.n}${descarga(w) ? ' · descarga' : ''}${w === wh ? ' · ESTA SEMANA' : ''}${w === 20 ? ' · 🏁 carrera el sábado 24 abr en Sariñena' : ''}${w === wh && noSubirEstaSemana() ? ' · sin subir carga: semana pasada &lt;70 %' : ''}</div></div><span class="small ${hechos === total && total ? 'acc' : 'mut'}">${hechos}/${total}</span></button></div>`);
    $('.wh', c).onclick = () => { planAbierta = ab ? 0 : w; render(); };
    if (ab) {
      const l = el('<div class="list"></div>');
      for (let i = 0; i < 7; i++) {
        const d = addD(lm, i), p = planDia(d); if (p.t === 'descanso' && i < 5) continue;
        const ok = hecho(d);
        const r = el(`<button class="li"><span class="dn">${DC[i]} ${d.getDate()}</span><span class="grow ${p.t === 'descanso' ? 'mut' : ''}">${titulo(p)}${p.t === 'gym' && p.r !== 'V' ? `<br><span class="small mut">${rutina(p.r, d).length} ejercicios · ${rutina(p.r, d).filter(x => x.e.g)[0] ? rutina(p.r, d).filter(x => x.e.g)[0].sets + ' × ' + rutina(p.r, d).filter(x => x.e.g)[0].reps.join('-') + ' en los grandes' : ''}</span>` : ''}</span>${ok ? '<span class="ok">✓</span>' : ''}</button>`);
        r.onclick = () => abrirDia(d); l.append(r);
      }
      c.append(l);
    }
    m.append(c);
  }
}

// ---------- PROGRESO ----------
// Histórico de la app indoor (mismo origen en GitHub Pages, localStorage compartido).
// Solo lectura: si no existe o está corrupto, se ignora sin romper nada.
function indoorSesiones() {
  try {
    const r = localStorage.getItem('indoor.historico'); if (!r) return [];
    const list = JSON.parse(r); if (!Array.isArray(list)) return [];
    return list.filter(s => s && s.fecha && !isNaN(new Date(s.fecha)) && (s.minutosReales || 0) > 0)
      .map(s => ({ fecha: new Date(s.fecha), k: key(new Date(s.fecha)), nombre: String(s.nombre || s.tipo || 'Indoor'), min: +s.minutosReales || 0, zona: s.zonaMaxima || null }));
  } catch (e) { return []; }
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function vProg(m) {
  m.append(el('<div class="top"><div><div class="lb">TUS DATOS</div><h1>Progreso</h1></div></div>'));
  const ses = Object.keys(DB.ses), sal = Object.values(DB.sal);
  const horas = sal.reduce((a, s) => a + (s.min || 0), 0) / 60, km = sal.reduce((a, s) => a + (s.km || 0), 0), des = sal.reduce((a, s) => a + (s.des || 0), 0);
  const horasGym = ses.reduce((a, k) => a + (DB.ses[k].dur || 0), 0) / 60;
  const indoor = indoorSesiones(), horasIndoor = indoor.reduce((a, s) => a + s.min, 0) / 60;
  const ps = DB.pesos.slice().sort((a, b) => a.f < b.f ? -1 : 1);
  m.append(el(`<div class="stats"><div><b>${ses.length}</b><span>ENTRENOS</span></div><div><b>${num(horasGym)}</b><span>HORAS GIMNASIO</span></div><div><b>${num(horas)}</b><span>HORAS FUERA</span></div><div><b>${num(horasIndoor)}</b><span>HORAS INDOOR</span></div><div><b>${num(horasGym + horas + horasIndoor)}</b><span>HORAS TOTALES</span></div><div><b>${num(km, 0)}</b><span>KM</span></div><div><b>${num(des, 0)}</b><span>M DESNIVEL</span></div></div>`));
  // peso
  const cp = el(`<div class="card"><div class="row"><div class="grow"><div class="lb">PESO</div><div class="big">${ps.length ? num(ps[ps.length - 1].kg) : '—'}<small> kg</small></div></div><div class="small mut" style="text-align:right">Objetivo ${num(PESO_OBJ)} kg${ps.length > 1 ? `<br><span class="acc">${num(ps[0].kg - ps[ps.length - 1].kg)} kg bajados</span>` : ''}</div></div>
    ${ps.length > 1 ? linea(ps.map(p => ({ x: +parse(p.f), y: p.kg })), PESO_OBJ) : '<div class="small mut">Con dos pesadas verás la gráfica.</div>'}
    <div class="row gap" style="margin-top:8px"><input id="np" type="number" inputmode="decimal" step="0.1" placeholder="Peso de hoy"><button class="btn sm">Apuntar</button></div></div>`);
  $('button', cp).onclick = () => { const v = parseFloat(String($('#np', cp).value).replace(',', '.')); if (!v) return toast('Pon el peso'); DB.pesos = DB.pesos.filter(p => p.f !== key(hoy())); DB.pesos.push({ f: key(hoy()), kg: v }); save(); render(); };
  m.append(cp);
  // horas por semana
  const wh = Math.max(1, Math.min(20, semana(hoy()))), labs = [], gv = [], bv = [];
  for (let w = Math.max(1, wh - 7); w <= wh; w++) { const lm = addD(parse(INICIO), (w - 1) * 7); labs.push('S' + w); let g = 0, b = 0; for (let i = 0; i < 7; i++) { const k = key(addD(lm, i)); if (DB.ses[k]) g++; if (DB.sal[k]) b += (DB.sal[k].min || 0) / 60; } indoor.forEach(s => { if (semana(s.fecha) === w) b += s.min / 60; }); gv.push(g); bv.push(b); }
  m.append(el(`<div class="card"><div class="lb">HORAS DE BICI Y MONTE POR SEMANA</div>${barras(bv, labs, '#4cc9f0', 1)}</div>`));
  m.append(el(`<div class="card"><div class="lb">ENTRENOS DE GIMNASIO POR SEMANA</div>${barras(gv, labs, '#c6ff3d', 0)}</div>`));
  // ejercicios
  const ids = Object.keys(EJ).filter(id => DB.hist[id] && DB.hist[id].length);
  m.append(el('<div class="sec">TUS PESOS</div>'));
  if (!ids.length) m.append(el('<div class="card small mut">Cuando hagas tu primer entreno, aquí verás cómo suben los kilos de cada ejercicio.</div>'));
  ids.forEach(id => {
    const h = DB.hist[id], u = h[h.length - 1], p0 = h[0];
    const c = el(`<button class="card ex"><img src="${img(EJ[id].img || id, 1)}" alt=""><div class="grow"><b>${EJ[id].n}</b><div class="small mut">Ahora ${num(u.kg)} kg · empezaste con ${num(p0.kg)} kg</div></div>${h.length > 1 ? spark(h.map(x => x.kg)) : ''}</button>`);
    c.onclick = () => ficha(id); m.append(c);
  });
  // historial
  const hist = [...ses.map(k => ({ k, t: 'g', f: parse(k) })), ...Object.keys(DB.sal).map(k => ({ k, t: 's', f: parse(k) })), ...indoor.map(s => ({ k: s.k, t: 'i', f: s.fecha, s }))].sort((a, b) => b.f - a.f).slice(0, 25);
  if (hist.length) {
    m.append(el('<div class="sec">HISTORIAL</div>'));
    const l = el('<div class="card list"></div>');
    hist.forEach(h => {
      const d = parse(h.k);
      if (h.t === 'g') { const S = DB.ses[h.k]; const r = el(`<button class="li"><span class="dn">${fmt(d)}</span><span class="grow">🏋️ ${RUTINAS[S.r].n} · ${Math.round(S.dur)} min · ${num(S.vol / 1000)} t</span><span class="mut">›</span></button>`); r.onclick = () => resumen(h.k); l.append(r); }
      else if (h.t === 'i') { const S = h.s; l.append(el(`<div class="li"><span class="dn">${fmt(d)}</span><span class="grow">🚴 Indoor · ${esc(S.nombre)} · ${num(S.min, 0)} min${S.zona ? ' · Z' + esc(S.zona) : ''}</span></div>`)); }
      else { const S = DB.sal[h.k]; const r = el(`<button class="li"><span class="dn">${fmt(d)}</span><span class="grow">${S.tipo === 'monte' ? '🥾' : S.tipo === 'carrera' ? '🏁' : '🚵'} ${S.min} min${S.km ? ' · ' + num(S.km) + ' km' : ''}${S.des ? ' · ' + S.des + ' m' : ''}${S.pulso ? ' · ♥ ' + S.pulso : ''} · ${S.sens}</span><span class="mut">›</span></button>`); r.onclick = () => apuntarSalida(d); l.append(r); }
    });
    m.append(l);
  }
}
function linea(pts, obj) {
  const W = 320, H = 140, L = 30;
  const ys = pts.map(p => p.y).concat(obj != null ? [obj] : []); let y0 = Math.min(...ys), y1 = Math.max(...ys); if (y1 - y0 < 1) { y0 -= .5; y1 += .5; }
  const x0 = pts[0].x, x1 = pts[pts.length - 1].x;
  const X = x => L + (x - x0) / ((x1 - x0) || 1) * (W - L - 10), Y = y => 10 + (y1 - y) / (y1 - y0) * (H - 30);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${obj != null ? `<line x1="${L}" x2="${W - 10}" y1="${Y(obj)}" y2="${Y(obj)}" stroke="#ffb347" stroke-dasharray="4 4"/><text x="${W - 10}" y="${Y(obj) - 5}" text-anchor="end" class="cl" fill="#ffb347">objetivo</text>` : ''}
    <path d="${d}" fill="none" stroke="#c6ff3d" stroke-width="2.5"/>${pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3.5" fill="#c6ff3d"/>`).join('')}
    <text x="2" y="${Y(y1) + 4}" class="cl">${num(y1)}</text><text x="2" y="${Y(y0) + 4}" class="cl">${num(y0)}</text>
    <text x="${L}" y="${H - 4}" class="cl">${fmt(new Date(x0))}</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" class="cl">${fmt(new Date(x1))}</text></svg>`;
}
function barras(v, l, col, dec) {
  const W = 320, H = 120, mx = Math.max(...v, .001), bw = W / v.length;
  return `<svg viewBox="0 0 ${W} ${H + 16}" class="chart">${v.map((x, i) => { const h = x / mx * (H - 18); return `<rect x="${i * bw + 5}" y="${H - h}" width="${bw - 10}" height="${Math.max(h, 1)}" rx="4" fill="${col}" opacity="${i === v.length - 1 ? 1 : .55}"/>${x ? `<text x="${i * bw + bw / 2}" y="${H - h - 4}" text-anchor="middle" class="cv">${num(x, dec)}</text>` : ''}<text x="${i * bw + bw / 2}" y="${H + 13}" text-anchor="middle" class="cl">${l[i]}</text>`; }).join('')}</svg>`;
}
function spark(v) { const W = 64, H = 28, a = Math.min(...v), b = Math.max(...v) || 1; const X = i => i / (v.length - 1) * W, Y = y => H - 3 - (y - a) / ((b - a) || 1) * (H - 6); return `<svg viewBox="0 0 ${W} ${H}" width="64" height="28"><path d="${v.map((y, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(y).toFixed(1)}`).join('')}" fill="none" stroke="#c6ff3d" stroke-width="2"/></svg>`; }

// ---------- COMIDA ----------
let recCat = 'Todas', recQ = '';
function tipoDiaComida(d) {
  const p = planDia(d), m = planDia(addD(d, 1));
  if (p.t === 'salida' && p.s.h >= 2) return { n: 'Día de salida larga', t: 'Desayuno de salida (corn flakes, yogur y plátano). En ruta, cada hora un plátano o una barrita y medio bocadillo. Al volver, el doble de hidratos.', c: '#4cc9f0' };
  if (m.t === 'salida' && m.s.h >= 2) return { n: 'Víspera de salida', t: 'Cena de pasta: con atún o boloñesa (recetas 45 y 46). Más cantidad que otros días.', c: '#ffb347' };
  if (p.t === 'gym') return { n: 'Día de gimnasio', t: 'Desayuno con proteína al salir del gimnasio (sobre las 8:00).', c: '#c6ff3d' };
  return { n: 'Día tranquilo', t: 'Proteína en cada comida, verdura en comida y cena, y nada entre horas.', c: '#8a97a6' };
}
function vComida(m) {
  const t = hoy(), td = tipoDiaComida(t);
  m.append(el('<div class="top"><div><div class="lb">3 COMIDAS · SIN PICAR</div><h1>Comida</h1></div></div>'));
  m.append(el(`<div class="card" style="border-left:4px solid ${td.c}"><div class="lb">HOY · ${td.n.toUpperCase()}</div><div class="row"><div class="grow"><div class="big">${COMIDA.kcal}<small> kcal</small></div><div class="small mut">${COMIDA.prot} g de proteína</div></div></div><div class="small" style="margin-top:6px">${td.t}</div></div>`));
  const sug = el('<button class="btn big wide">🎲 ¿QUÉ CENO HOY?</button>'); sug.onclick = () => { const r = Math.floor(Math.random() * RECETAS.length); verReceta(r); }; m.append(sug);
  // método del plato
  m.append(el(`<div class="card"><div class="lb">CÓMO MEDIR: EL MÉTODO DEL PLATO</div><div class="row gap" style="align-items:center">
    <svg viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="56" fill="#1c2530" stroke="#2a3542" stroke-width="3"/><path d="M60 60 L60 6 A54 54 0 0 0 60 114 Z" fill="#7bd389"/><path d="M60 60 L60 6 A54 54 0 0 1 114 60 Z" fill="#ff8fab"/><path d="M60 60 L114 60 A54 54 0 0 1 60 114 Z" fill="#ffb347"/><text x="34" y="64" text-anchor="middle" class="pl">Verdura</text><text x="86" y="40" text-anchor="middle" class="pl">Proteína</text><text x="86" y="88" text-anchor="middle" class="pl">Hidratos</text></svg>
    <div class="grow small">${COMIDA.plato.map(([a, b, c]) => `<div><b>${a}</b> ${b} <span class="mut">· ${c}</span></div>`).join('')}</div></div>
    <div class="list" style="margin-top:8px">${COMIDA.medidas.map(([a, b]) => `<div class="li"><span class="grow">${a}</span><span class="mut small" style="text-align:right">${b}</span></div>`).join('')}</div></div>`));
  m.append(el(`<div class="card"><div class="lb">DESAYUNO · ELIGE UNO</div><div class="list">${COMIDA.desayunos.map((d, i) => `<div class="li"><span class="dn">${i + 1}</span><span class="grow">${d}</span></div>`).join('')}</div></div>`));
  // recetas
  m.append(el(`<div class="sec">RECETAS · ${RECETAS.length} PLATOS PARA CENA Y TUPPER</div>`));
  const q = el(`<input class="search" placeholder="Buscar: pollo, arroz, crema…" value="${recQ}">`); m.append(q);
  const cats = ['Todas', '★ Favoritas', ...new Set(RECETAS.map(r => r[0]))];
  const ch = el(`<div class="chips">${cats.map(c => `<button class="${c === recCat ? 'on' : ''}">${c}</button>`).join('')}</div>`);
  ch.querySelectorAll('button').forEach(b => b.onclick = () => { recCat = b.textContent; render(); }); m.append(ch);
  const box = el('<div></div>'); m.append(box);
  const pintaRec = () => {
    box.innerHTML = ''; const qq = recQ.toLowerCase();
    RECETAS.forEach((r, i) => {
      if (recCat === '★ Favoritas' ? !DB.fav.includes(i) : recCat !== 'Todas' && r[0] !== recCat) return;
      if (qq && !(r[1] + ' ' + r[3]).toLowerCase().includes(qq)) return;
      const c = el(`<button class="card rec"><span class="rn">${i + 1}</span><div class="grow"><b>${r[1]}</b><div class="small mut">${r[0]} · ${r[2]} min</div></div><span class="${DB.fav.includes(i) ? 'acc' : 'mut'}">${DB.fav.includes(i) ? '★' : '›'}</span></button>`);
      c.onclick = () => verReceta(i); box.append(c);
    });
    if (!box.children.length) box.append(el('<div class="card small mut">No hay recetas con ese filtro.</div>'));
  };
  q.oninput = () => { recQ = q.value; pintaRec(); }; pintaRec();
  m.append(el(`<div class="card"><div class="lb">DÍAS DE SALIDA</div><ul>${COMIDA.salida.map(x => `<li>${x}</li>`).join('')}</ul></div>`));
  m.append(el(`<div class="card"><div class="lb">SÁBADOS DE RESTAURANTE</div><div class="small">${COMIDA.restaurante}</div></div>`));
  m.append(el(`<div class="card"><div class="lb">CONTROL</div><div class="small">${COMIDA.control}</div><div class="small mut" style="margin-top:6px">Son estimaciones, no una pauta médica.</div></div>`));
}
function verReceta(i) {
  const r = RECETAS[i], fav = () => DB.fav.includes(i);
  const o = overlay(`${i + 1}. ${r[1]}`, `${r[0]} · ${r[2]} min · 2 raciones (cena y tupper)`, () => render());
  const pinta = () => {
    o.b.innerHTML = `<div class="card"><div class="lb">INGREDIENTES</div><div>${r[3]}</div></div><div class="card"><div class="lb">PASOS</div><ol>${r[4].map(s => `<li>${s}</li>`).join('')}</ol></div><div class="card small mut">En la cena, la mitad de hidratos que en el tupper.</div><button class="btn big wide ${fav() ? 'ghost' : ''}">${fav() ? '★ EN FAVORITAS' : '☆ AÑADIR A FAVORITAS'}</button>`;
    $('.btn', o.b).onclick = () => { DB.fav = fav() ? DB.fav.filter(x => x !== i) : [...DB.fav, i]; save(); pinta(); };
  };
  pinta();
}

// ---------- AJUSTES ----------
function ajustes() {
  const o = overlay('Ajustes', 'Monegros 27 · v1');
  o.b.innerHTML = `<div class="card"><div class="lb">COPIA DE SEGURIDAD</div><div class="small mut">Tus datos solo están en este móvil. Guarda una copia cada semana (la app te avisa en Hoy si pasan más de 7 días) y antes de cambiar de móvil.</div>
    <div class="small" style="margin-top:6px">${DB.ultimaCopia ? `Última copia: ${fmt(parse(DB.ultimaCopia))} (hace ${diasSinCopia()} días)` : 'Aún no has guardado ninguna copia.'}</div>
    <div class="row gap" style="margin-top:8px"><button class="btn sm" id="ex">⬇ Guardar copia</button><button class="btn ghost sm" id="im">⬆ Cargar copia</button></div></div>
    <div class="card"><div class="lb">PLAN</div><div class="small">Empieza el lunes 7 de diciembre de 2026. 🏁 Monegros: ${fmt(parse(MONEGROS))} de 2027 en Sariñena, fecha confirmada.</div></div>
    <button class="btn ghost wide danger" id="bo">Borrar todos mis datos</button>`;
  $('#ex', o.b).onclick = () => { exportarCopia(); ajustes(); o.close(); };
  $('#im', o.b).onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => i.files[0] && i.files[0].text().then(t => { try { const d = JSON.parse(t); if (!d.v || !d.ses) throw 0; if (!confirm('Esto sustituye tus datos por los de la copia. ¿Seguro?')) return; DB = Object.assign({ v: 1, ses: {}, hist: {}, sal: {}, car: {}, pesos: [], fav: [], draft: null, check: {}, adapt: {}, ultimaCopia: null }, d); save(); o.close(); render(); toast('Copia cargada'); } catch (e) { toast('Ese archivo no es una copia de esta app'); } }); i.click(); };
  $('#bo', o.b).onclick = () => { if (confirm('Se borran entrenos, pesos y salidas. No hay vuelta atrás. ¿Seguro?')) { localStorage.removeItem(KEY); location.reload(); } };
}

// ---------- confeti para cuando subes peso ----------
function confeti() {
  const c = document.createElement('canvas'); c.className = 'confeti'; const W = c.width = innerWidth, H = c.height = innerHeight; document.body.append(c);
  const x = c.getContext('2d'), col = ['#c6ff3d', '#4cc9f0', '#ffb347', '#ff8fab'];
  const ps = Array.from({ length: 110 }, () => ({ x: W / 2, y: H * .3, vx: (Math.random() - .5) * 13, vy: -Math.random() * 12 - 4, r: Math.random() * 6 + 4, c: col[Math.floor(Math.random() * 4)], a: Math.random() * 6 }));
  const t0 = performance.now();
  const f = t => { const e = t - t0; x.clearRect(0, 0, W, H); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - e / 2200); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (e < 2200) requestAnimationFrame(f); else c.remove(); };
  requestAnimationFrame(f);
}

// ---------- arranque ----------
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); window.scrollTo(0, 0); });
render();
if (DB.draft && DB.draft.k === key(hoy())) { const p = planDia(hoy()); if (p.t === 'gym' && p.r === DB.draft.r) entreno(p.r, hoy()); }
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('fotos'));
    reg.addEventListener('updatefound', () => { const n = reg.installing; n && n.addEventListener('statechange', () => { if (n.state === 'installed' && navigator.serviceWorker.controller) toast('App actualizada: ciérrala y ábrela para ver lo nuevo'); }); });
  }).catch(() => { });
}
