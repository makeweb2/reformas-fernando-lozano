/* =========================================================
   Panel de administración — Reformas Fernando Lozano
   Edita data/contenido.json, regenera la web y la publica
   en GitHub (GitHub Pages se actualiza solo).
   ========================================================= */
import { renderSite, ICONOS, ICONOS_SERVICIO, slugify } from './render.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const ea = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clone = o => JSON.parse(JSON.stringify(o));
const svg = (body, cls = '') => `<svg ${cls ? `class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const I = {
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', del: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="M6 9l6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>'
};

/* ---------- Configuración y sesión ---------- */
const CFG_KEY = 'rfl-admin-cfg';
const TOKEN_KEY = 'rfl-admin-token';
const DEF = { owner: 'makeweb2', repo: 'reformas-fernando-lozano', branch: 'main' };
let cfg = { ...DEF, ...safeJSON(localStorage.getItem(CFG_KEY)) };
let token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';

let state = null;      // contenido en edición
let original = null;   // último contenido publicado
let dataSha = null;    // sha de data/contenido.json en GitHub
const pending = new Map(); // ruta -> { b64, url } fotos nuevas sin publicar
const open = new Set();    // acordeones abiertos
let section = 'general';

function safeJSON(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }

/* ---------- API de GitHub ---------- */
const repoPath = () => `/repos/${cfg.owner}/${cfg.repo}`;
async function gh(path, opts = {}) {
  const r = await fetch(`https://api.github.com${path}`, {
    ...opts,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  if (!r.ok) {
    let msg = `Error ${r.status}`;
    try { msg = (await r.json()).message || msg; } catch { /* */ }
    const e = new Error(msg); e.status = r.status; throw e;
  }
  return r.status === 204 ? null : r.json();
}
const b64ToText = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));

/* ---------- Utilidades de interfaz ---------- */
let toastTimer;
function toast(html, err = false, ms = 5000) {
  const t = $('#toast');
  t.innerHTML = html;
  t.className = 'toast' + (err ? ' toast--err' : '');
  t.hidden = false;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
function loading(on, text = 'Cargando…') { $('#loading').hidden = !on; $('#loadingText').textContent = text; }

const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setP = (o, p, v) => {
  const ks = p.split('.'); const last = ks.pop();
  const t = ks.reduce((a, k) => a[k], o);
  t[last] = v;
};

/* ---------- Acceso ---------- */
// El token de GitHub se guarda cifrado con la contraseña en data/acceso.json
const ACCESS_PATH = 'data/acceso.json';
const ITER = 600000;
let access = null;      // token cifrado publicado
let setupMode = false;  // primera configuración o cambio de token/contraseña

const toB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptToken(value, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(pass, salt, ITER), new TextEncoder().encode(value));
  return { iter: ITER, salt: toB64(salt), iv: toB64(iv), data: toB64(data) };
}
async function decryptToken(a, pass) {
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(a.iv) }, await deriveKey(pass, fromB64(a.salt), a.iter), fromB64(a.data));
  return new TextDecoder().decode(data);
}
async function saveAccess(pass) {
  const next = await encryptToken(token, pass);
  let sha;
  try { sha = (await gh(`${repoPath()}/contents/${ACCESS_PATH}?ref=${cfg.branch}&t=${Date.now()}`)).sha; }
  catch (err) { if (err.status !== 404) throw err; }
  await gh(`${repoPath()}/contents/${ACCESS_PATH}`, {
    method: 'PUT',
    body: JSON.stringify({ message: 'Configurar acceso al panel', content: btoa(JSON.stringify(next)), branch: cfg.branch, ...(sha ? { sha } : {}) })
  });
  access = next;
}
function setMode(setup) {
  setupMode = setup;
  $('#tokenRow').hidden = $('#tokenHelp').hidden = !setup;
  $('#reconfig').hidden = setup;
  $('#passLabel').textContent = setup ? 'Contraseña que quieres usar' : 'Contraseña';
}
$('#reconfig').addEventListener('click', () => { setMode(true); $('#tokenInput').focus(); });
function showLogin(error) {
  $('#app').hidden = true;
  $('#login').hidden = false;
  $('#cfgOwner').value = cfg.owner;
  $('#cfgRepo').value = cfg.repo;
  $('#loginError').hidden = !error;
  if (error) $('#loginError').textContent = error;
  $(setupMode ? '#tokenInput' : '#passInput').focus();
}

$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const pass = $('#passInput').value;
  cfg.owner = $('#cfgOwner').value.trim() || DEF.owner;
  cfg.repo = $('#cfgRepo').value.trim() || DEF.repo;
  localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  if (setupMode) {
    token = $('#tokenInput').value.trim();
    if (!token) { showLogin('Pega el token de GitHub.'); return; }
  } else {
    loading(true, 'Comprobando contraseña…');
    try { token = await decryptToken(access, pass); }
    catch { showLogin('Contraseña incorrecta.'); return; }
    finally { loading(false); }
  }
  if (!await start()) return;
  if (setupMode) {
    try {
      await saveAccess(pass);
      setMode(false);
      toast('Contraseña configurada. En 1–2 minutos podrás entrar con ella desde cualquier dispositivo.', false, 10000);
    } catch (err) {
      toast(`No se pudo guardar la contraseña: ${ea(err.message)}. Sal y vuelve a intentarlo.`, true, 10000);
    }
  }
  const store = $('#rememberInput').checked ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  $('#tokenInput').value = $('#passInput').value = '';
});

$('#logout').addEventListener('click', () => {
  if (isDirty() && !confirm('Tienes cambios sin publicar. ¿Salir igualmente?')) return;
  localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY);
  token = ''; state = null; pending.clear();
  showLogin();
});

async function start() {
  loading(true, 'Conectando con GitHub…');
  try {
    const repo = await gh(repoPath());
    if (!repo.permissions || !repo.permissions.push) throw Object.assign(new Error('La clave no tiene permiso de escritura en el repositorio.'), { status: 403 });
    cfg.branch = repo.default_branch || 'main';
    await loadContent();
    $('#login').hidden = true;
    $('#app').hidden = false;
    $('#viewSite').href = state.negocio.urlWeb;
    buildNav();
    render();
    return true;
  } catch (err) {
    const msg = err.status === 401 ? 'La clave no es válida o ha caducado.'
      : err.status === 404 ? 'No se encuentra el repositorio o la clave no tiene acceso a él.'
      : err.message;
    showLogin(msg);
    return false;
  } finally { loading(false); }
}

async function loadContent() {
  const f = await gh(`${repoPath()}/contents/data/contenido.json?ref=${cfg.branch}&t=${Date.now()}`);
  dataSha = f.sha;
  original = JSON.parse(b64ToText(f.content));
  state = clone(original);
  pending.clear();
  updateStatus();
}

/* ---------- Secciones ---------- */
const SECTIONS = [
  { id: 'general', t: 'Datos de contacto', h: 'Teléfono, dirección, horario y datos que aparecen en toda la web.', i: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>' },
  { id: 'portada', t: 'Portada', h: 'El texto principal que se ve nada más entrar.', i: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>' },
  { id: 'servicios', t: 'Servicios y precios', h: 'Cada servicio tiene su propia página con lo que incluye y su tabla de precios.', i: ICONOS.casa },
  { id: 'trabajos', t: 'Trabajos (antes y después)', h: 'Fotos reales de obras. Sube una foto de antes y otra de después.', i: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>' },
  { id: 'opiniones', t: 'Opiniones', h: 'Reseñas de clientes (copiadas de Google).', i: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>' },
  { id: 'empresa', t: 'Empresa y proceso', h: 'Presentación de la empresa y los pasos de trabajo.', i: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>' },
  { id: 'citas', t: 'Citas', h: 'Qué días y franjas pueden elegir los clientes al pedir cita.', i: ICONOS.cal }
];

function buildNav() {
  $('#sideNav').innerHTML = SECTIONS.map(s =>
    `<button type="button" data-section="${s.id}" class="${s.id === section ? 'is-on' : ''}">${svg(s.i)}<span>${s.t}</span></button>`).join('');
}
$('#sideNav').addEventListener('click', e => {
  const b = e.target.closest('[data-section]');
  if (!b) return;
  section = b.dataset.section;
  $$('#sideNav button').forEach(x => x.classList.toggle('is-on', x === b));
  render();
  window.scrollTo({ top: 0 });
});

/* ---------- Ayudantes de formulario ---------- */
const inp = (label, path, o = {}) => `<label class="f"><span class="f__l">${label}</span><input type="${o.type || 'text'}" data-path="${path}"${o.num ? ' data-num' : ''} value="${ea(getP(state, path))}" placeholder="${ea(o.ph || '')}"${o.min != null ? ` min="${o.min}"` : ''}${o.max != null ? ` max="${o.max}"` : ''}>${o.hint ? `<small>${o.hint}</small>` : ''}</label>`;
const ta = (label, path, o = {}) => `<label class="f"><span class="f__l">${label}</span><textarea rows="${o.rows || 3}" data-path="${path}" placeholder="${ea(o.ph || '')}">${ea(getP(state, path))}</textarea>${o.hint ? `<small>${o.hint}</small>` : ''}</label>`;
const sel = (label, path, opts, o = {}) => `<label class="f"><span class="f__l">${label}</span><select data-path="${path}">${opts.map(([v, t]) => `<option value="${ea(v)}"${String(getP(state, path) ?? '') === String(v) ? ' selected' : ''}>${ea(t)}</option>`).join('')}</select>${o.hint ? `<small>${o.hint}</small>` : ''}</label>`;
const moveBtns = (list, i, n) => `
  <button type="button" class="iconbtn" data-action="up" data-list="${list}" data-i="${i}" title="Subir"${i === 0 ? ' disabled' : ''}>${svg(I.up)}</button>
  <button type="button" class="iconbtn" data-action="down" data-list="${list}" data-i="${i}" title="Bajar"${i === n - 1 ? ' disabled' : ''}>${svg(I.down)}</button>`;
const delBtn = (list, i, confirmText) => `<button type="button" class="iconbtn iconbtn--del" data-action="del" data-list="${list}" data-i="${i}"${confirmText ? ` data-confirm="${ea(confirmText)}"` : ''} title="Eliminar">${svg(I.del)}</button>`;
const addBtn = (list, tpl, label) => `<button type="button" class="btn btn--ghost btn--sm add" data-action="add" data-list="${list}" data-new='${ea(JSON.stringify(tpl))}'>${svg(I.plus)} ${label}</button>`;

const strList = (label, path, o = {}) => {
  const arr = getP(state, path) || [];
  return `<div class="list"><span class="list__label">${label}</span>${arr.map((v, i) => `
    <div class="li"><input data-path="${path}.${i}" value="${ea(v)}" placeholder="${ea(o.ph || '')}"><div class="li__btns">${moveBtns(path, i, arr.length)}${delBtn(path, i)}</div></div>`).join('')}
    ${addBtn(path, '', o.add || 'Añadir')}</div>`;
};

const imgUrl = path => {
  if (!path) return '';
  if (pending.has(path)) return pending.get(path).url;
  return `${state.negocio.urlWeb}${path}?v=${state.assetVersion}`;
};
const photo = (label, path, uploadKey) => `
  <div class="photo">
    <span class="f__l">${label}</span>
    <div class="photo__img">${path ? `<img src="${ea(imgUrl(path))}" alt="">` : 'Sin foto'}${pending.has(path) ? '<span class="tag tag--new">Nueva</span>' : ''}</div>
    <div class="photo__btns">
      <label class="btn btn--ghost btn--sm upload">${path ? 'Cambiar foto' : 'Subir foto'}<input type="file" accept="image/*" data-upload="${uploadKey}"></label>
    </div>
  </div>`;

/* ---------- Render de cada sección ---------- */
function render() {
  const s = SECTIONS.find(x => x.id === section);
  $('#sectionTitle').textContent = s.t;
  $('#sectionHint').textContent = s.h;
  $('#content').innerHTML = VIEWS[section]();
  updateStatus();
}

const VIEWS = {
  general: () => `
    <div class="card">
      <h2>Contacto</h2>
      <div class="grid2">
        ${inp('Teléfono', 'negocio.telefono', { hint: 'Tal como quieres que se vea: 648 86 70 87' })}
        ${inp('WhatsApp', 'negocio.whatsapp', { hint: 'Con prefijo 34 y sin espacios: 34648867087' })}
      </div>
      <div class="grid3">
        ${inp('Calle y número', 'negocio.calle')}
        ${inp('Código postal', 'negocio.cp')}
        ${inp('Ciudad', 'negocio.ciudad')}
      </div>
      ${inp('Enlace de Google Maps', 'negocio.maps', { hint: 'Se usa en "Ver en Google Maps" y "Dejar una reseña".' })}
    </div>
    <div class="card">
      <h2>Horario y datos destacados</h2>
      <div class="grid2">
        ${inp('Aviso de la barra superior', 'negocio.aviso', { hint: 'Ej.: Atendemos hasta las 20:00' })}
        ${inp('Horario', 'negocio.horario', { hint: 'Ej.: Lunes a sábado de 8:00 a 20:00' })}
        ${inp('Años de experiencia', 'negocio.anios')}
        ${inp('Valoración en Google', 'negocio.nota', { hint: 'Ej.: 5,0' })}
      </div>
    </div>
    <div class="card">
      <h2>Avanzado</h2>
      ${inp('Dirección de la web', 'negocio.urlWeb', { hint: 'Cámbiala solo si la web pasa a tener dominio propio. Debe terminar en /' })}
    </div>`,

  portada: () => `
    <div class="card">
      ${inp('Texto pequeño sobre el título', 'hero.eyebrow')}
      ${ta('Título principal', 'hero.titulo', { rows: 2 })}
      ${ta('Texto de presentación', 'hero.lead', { rows: 3 })}
      ${strList('Puntos destacados (con ✓)', 'hero.checks', { add: 'Añadir punto' })}
    </div>`,

  servicios: () => {
    const casos = [['', '— Ninguno —'], ...state.casos.map(c => [c.id, c.titulo])];
    const n = state.servicios.length;
    return state.servicios.map((s, i) => {
      const key = `svc-${s.slug}`;
      const isOpen = open.has(key);
      const p = `servicios.${i}`;
      return `
      <div class="acc${isOpen ? ' is-open' : ''}">
        <div class="acc__head">
          <button type="button" class="acc__toggle" data-action="toggle" data-key="${key}" aria-expanded="${isOpen}">
            <span class="acc__ico">${svg(ICONOS[s.icon] || ICONOS.casa)}</span>
            <div><strong>${ea(s.corto) || 'Servicio sin nombre'}</strong><small>/servicios/${ea(s.slug)}.html · ${s.precios.length} precios</small></div>
            ${svg(I.chev, 'acc__chev')}
          </button>
          <div class="acc__tools">${moveBtns('servicios', i, n)}</div>
        </div>
        ${isOpen ? `<div class="acc__body">
          <div class="grid2">
            ${inp('Nombre corto (menú y tarjetas)', `${p}.corto`)}
            ${inp('Precio destacado', `${p}.precioDesde`, { hint: 'Ej.: Desde 18 €/m² · o "Por especificar"' })}
          </div>
          ${inp('Título de la página', `${p}.h1`)}
          ${ta('Texto de la tarjeta (página de inicio)', `${p}.tarjeta`, { rows: 2 })}
          ${ta('Presentación (arriba de la página)', `${p}.lead`, { rows: 3 })}
          <div class="list"><span class="list__label">Icono</span><div class="icons">${ICONOS_SERVICIO.map(k =>
            `<button type="button" data-action="set" data-path="${p}.icon" data-value="${k}" class="${s.icon === k ? 'is-on' : ''}" title="${k}">${svg(ICONOS[k])}</button>`).join('')}</div></div>
          ${strList('Qué incluye', `${p}.incluye`, { add: 'Añadir línea' })}
          <div class="list">
            <span class="list__label">Tabla de precios</span>
            <table class="ptable"><thead><tr><th>Concepto</th><th>Unidad</th><th>Precio</th><th></th></tr></thead><tbody>
              ${s.precios.map((r, j) => `<tr>
                <td><input data-path="${p}.precios.${j}.concepto" value="${ea(r.concepto)}" placeholder="Concepto"></td>
                <td><input data-path="${p}.precios.${j}.unidad" value="${ea(r.unidad)}" placeholder="€/m²"></td>
                <td><input data-path="${p}.precios.${j}.precio" value="${ea(r.precio)}" placeholder="Por especificar"></td>
                <td><div class="li__btns">${moveBtns(`${p}.precios`, j, s.precios.length)}${delBtn(`${p}.precios`, j)}</div></td>
              </tr>`).join('')}
            </tbody></table>
            ${addBtn(`${p}.precios`, { concepto: '', unidad: '€/m²', precio: 'Por especificar' }, 'Añadir precio')}
          </div>
          <div class="photos">
            ${photo('Foto del servicio', s.img, `svc:${i}`)}
            <div class="stack">
              ${inp('Descripción de la foto', `${p}.imgAlt`, { hint: 'Para Google y personas con discapacidad visual.' })}
              ${s.img ? `<button type="button" class="btn btn--ghost btn--sm add" data-action="set" data-path="${p}.img" data-value="">Quitar foto (se verá el icono)</button>` : ''}
            </div>
          </div>
          ${sel('Trabajo antes/después que se muestra', `${p}.caso`, casos)}
          ${ta('Descripción para Google', `${p}.desc`, { rows: 2, hint: 'Una o dos frases. Aparece en los resultados de búsqueda.' })}
          ${inp('Texto en el desplegable del formulario', `${p}.opcion`)}
          <div><button type="button" class="btn btn--danger btn--sm" data-action="del" data-list="servicios" data-i="${i}" data-confirm="¿Eliminar el servicio «${ea(s.corto)}» y su página?">Eliminar servicio</button></div>
        </div>` : ''}
      </div>`;
    }).join('') + `
    <div class="card">
      <h2>Añadir un servicio</h2>
      <div class="li"><input id="newSvc" placeholder="Nombre del servicio, p. ej. Cocinas"><button type="button" class="btn btn--primary" data-action="new-service">Añadir</button></div>
    </div>`;
  },

  trabajos: () => {
    const svcs = state.servicios.map(s => [s.slug, s.corto]);
    const n = state.casos.length;
    return state.casos.map((c, i) => {
      const key = `case-${c.id}`;
      const isOpen = open.has(key);
      const p = `casos.${i}`;
      const antes = `img/obras/${c.id}-antes.webp`, despues = `img/obras/${c.id}-despues.webp`;
      const pa = c.antes || antes, pd = c.despues || despues;
      return `
      <div class="acc${isOpen ? ' is-open' : ''}">
        <div class="acc__head">
          <button type="button" class="acc__toggle" data-action="toggle" data-key="${key}" aria-expanded="${isOpen}">
            <span class="acc__ico"><img src="${ea(imgUrl(pd))}" alt=""></span>
            <div><strong>${ea(c.titulo) || 'Trabajo sin título'}</strong><small>${ea((state.servicios.find(s => s.slug === c.servicio) || {}).corto || '')}</small></div>
            ${svg(I.chev, 'acc__chev')}
          </button>
          <div class="acc__tools">${moveBtns('casos', i, n)}</div>
        </div>
        ${isOpen ? `<div class="acc__body">
          <div class="grid2">
            ${inp('Título', `${p}.titulo`)}
            ${sel('Servicio', `${p}.servicio`, svcs)}
          </div>
          ${ta('Descripción', `${p}.texto`, { rows: 2 })}
          ${sel('Forma de las fotos', `${p}.forma`, [['v', 'Verticales (una al lado de otra)'], ['h', 'Apaisadas (una encima de otra)']])}
          <div class="photos">
            ${photo('Foto ANTES', pa, `case:${i}:antes`)}
            ${photo('Foto DESPUÉS', pd, `case:${i}:despues`)}
          </div>
          <div><button type="button" class="btn btn--danger btn--sm" data-action="del" data-list="casos" data-i="${i}" data-confirm="¿Eliminar el trabajo «${ea(c.titulo)}»?">Eliminar trabajo</button></div>
        </div>` : ''}
      </div>`;
    }).join('') + `
    <div class="card">
      <h2>Añadir un trabajo</h2>
      <p class="card__sub">Después de añadirlo, sube la foto de antes y la de después.</p>
      <div class="li"><input id="newCase" placeholder="Título, p. ej. Reforma de cocina"><button type="button" class="btn btn--primary" data-action="new-case">Añadir</button></div>
    </div>`;
  },

  opiniones: () => {
    const n = state.resenas.length;
    const colors = [['#2a9d7f', 'Verde'], ['#16324f', 'Azul marino'], ['#1e4266', 'Azul'], ['#b7791f', 'Ocre'], ['#7a4b9d', 'Morado']];
    return state.resenas.map((r, i) => `
      <div class="card">
        <div class="card__head"><h2>${ea(r.nombre) || 'Nueva opinión'}</h2><div class="li__btns">${moveBtns('resenas', i, n)}${delBtn('resenas', i, '¿Eliminar esta opinión?')}</div></div>
        <div class="grid3">
          ${inp('Nombre', `resenas.${i}.nombre`)}
          ${inp('Fecha', `resenas.${i}.fecha`, { ph: 'Hace un mes' })}
          ${sel('Color del círculo', `resenas.${i}.color`, colors)}
        </div>
        ${ta('Texto de la opinión', `resenas.${i}.texto`, { rows: 3 })}
      </div>`).join('') + `<div>${addBtn('resenas', { nombre: '', inicial: '', color: '#2a9d7f', texto: '', fecha: 'Hace un mes' }, 'Añadir opinión')}</div>`;
  },

  empresa: () => `
    <div class="card">
      <h2>La empresa</h2>
      ${inp('Título', 'empresa.titulo')}
      ${(state.empresa.parrafos || []).map((_, i) => `<div class="li" style="align-items:flex-start">${ta(`Párrafo ${i + 1}`, `empresa.parrafos.${i}`, { rows: 3 })}<div class="li__btns" style="margin-top:1.6rem">${delBtn('empresa.parrafos', i)}</div></div>`).join('')}
      ${addBtn('empresa.parrafos', '', 'Añadir párrafo')}
    </div>
    <div class="card">
      <h2>Cómo trabajamos</h2>
      ${state.pasos.map((p, i) => `
        <div class="grid2" style="align-items:end">
          ${inp(`Paso ${i + 1}`, `pasos.${i}.titulo`)}
          <div class="li">${`<label class="f" style="flex:1"><span class="f__l">Descripción</span><input data-path="pasos.${i}.texto" value="${ea(p.texto)}"></label>`}<div class="li__btns" style="align-self:flex-end">${moveBtns('pasos', i, state.pasos.length)}${delBtn('pasos', i)}</div></div>
        </div>`).join('')}
      ${addBtn('pasos', { titulo: '', texto: '' }, 'Añadir paso')}
    </div>`,

  citas: () => {
    const dias = [[1, 'Lun'], [2, 'Mar'], [3, 'Mié'], [4, 'Jue'], [5, 'Vie'], [6, 'Sáb'], [0, 'Dom']];
    const cerrados = state.citas.diasCerrados || [];
    return `
    <div class="card">
      <h2>Días que se pueden elegir</h2>
      <p class="card__sub">Marca los días en los que <strong>no</strong> hacéis visitas.</p>
      <div class="weekdays">${dias.map(([v, t]) => `<label><input type="checkbox" data-closed="${v}"${cerrados.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>
      ${inp('Cuántos días se muestran', 'citas.diasVista', { type: 'number', num: true, min: 3, max: 30, hint: 'Empezando por mañana.' })}
    </div>
    <div class="card">
      <h2>Franjas horarias</h2>
      ${state.citas.franjas.map((f, i) => `
        <div class="grid2" style="align-items:end">
          ${inp('Nombre', `citas.franjas.${i}.nombre`, { ph: 'Mañana' })}
          <div class="li"><label class="f" style="flex:1"><span class="f__l">Detalle</span><input data-path="citas.franjas.${i}.detalle" value="${ea(f.detalle)}" placeholder="De 9:00 a 14:00"></label><div class="li__btns">${moveBtns('citas.franjas', i, state.citas.franjas.length)}${delBtn('citas.franjas', i)}</div></div>
        </div>`).join('')}
      ${addBtn('citas.franjas', { nombre: '', detalle: '' }, 'Añadir franja')}
    </div>
    <div class="card">
      <h2>¿Dónde llegan las citas?</h2>
      <p class="card__sub" style="margin:0">Al número de WhatsApp de <em>Datos de contacto</em> (ahora: <strong>${ea(state.negocio.whatsapp)}</strong>). El cliente envía el mensaje con su nombre, teléfono, servicio, día y franja.</p>
    </div>`;
  }
};

/* ---------- Edición ---------- */
const content = $('#content');
content.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.path) {
    let v = el.value;
    if ('num' in el.dataset) v = Number(v) || 0;
    setP(state, el.dataset.path, v);
    updateStatus();
  }
});
content.addEventListener('change', async e => {
  const el = e.target;
  if (el.matches('select[data-path]')) { setP(state, el.dataset.path, el.value); render(); return; }
  if (el.dataset.closed !== undefined) {
    const set = new Set(state.citas.diasCerrados || []);
    const v = Number(el.dataset.closed);
    el.checked ? set.add(v) : set.delete(v);
    state.citas.diasCerrados = [...set].sort();
    updateStatus();
    return;
  }
  if (el.dataset.upload && el.files[0]) await handleUpload(el.dataset.upload, el.files[0]);
});

content.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const a = b.dataset.action;
  if (a === 'toggle') {
    const k = b.dataset.key;
    open.has(k) ? open.delete(k) : open.add(k);
    render();
    return;
  }
  if (a === 'set') { setP(state, b.dataset.path, b.dataset.value); render(); return; }
  if (['add', 'del', 'up', 'down'].includes(a)) {
    const list = getP(state, b.dataset.list);
    const i = Number(b.dataset.i);
    if (a === 'add') list.push(JSON.parse(b.dataset.new));
    if (a === 'del') {
      if (b.dataset.confirm && !confirm(b.dataset.confirm)) return;
      const removed = list.splice(i, 1)[0];
      if (b.dataset.list === 'casos') state.servicios.forEach(s => { if (s.caso === removed.id) s.caso = ''; });
    }
    if (a === 'up' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
    if (a === 'down' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
    render();
    if (a === 'add') {
      const inputs = $$(`[data-path^="${b.dataset.list}.${list.length - 1}"]`);
      if (inputs[0]) inputs[0].focus();
    }
    return;
  }
  if (a === 'new-service') {
    const name = $('#newSvc').value.trim();
    if (!name) { $('#newSvc').focus(); return; }
    let slug = slugify(name); let k = 2;
    while (state.servicios.some(s => s.slug === slug)) slug = `${slugify(name)}-${k++}`;
    state.servicios.push({
      slug, icon: 'casa', corto: name, h1: `${name} en ${state.negocio.ciudad}`, opcion: name, tarjeta: '', lead: '',
      incluye: [], precios: [{ concepto: name, unidad: 'según trabajo', precio: 'Por especificar' }],
      img: '', imgAlt: '', caso: '', desc: `${name} en ${state.negocio.ciudad}. Pide cita para visita y presupuesto.`, precioDesde: 'Por especificar'
    });
    open.add(`svc-${slug}`);
    render();
    toast(`Servicio «${ea(name)}» añadido. Completa sus textos y precios.`);
    return;
  }
  if (a === 'new-case') {
    const name = $('#newCase').value.trim();
    if (!name) { $('#newCase').focus(); return; }
    let id = slugify(name); let k = 2;
    while (state.casos.some(c => c.id === id)) id = `${slugify(name)}-${k++}`;
    state.casos.push({ id, titulo: name, servicio: state.servicios[0] ? state.servicios[0].slug : '', forma: 'v', texto: '' });
    open.add(`case-${id}`);
    render();
    toast('Trabajo añadido. Sube ahora la foto de antes y la de después.');
  }
});

/* ---------- Fotos ---------- */
async function processImage(file) {
  const bmp = await createImageBitmap(file);
  const max = 1400;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  let blob = await new Promise(r => c.toBlob(r, 'image/webp', .84));
  if (!blob || blob.type !== 'image/webp') blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
  const url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  return { url, b64: url.split(',')[1], ext: blob.type === 'image/webp' ? 'webp' : 'jpg' };
}
async function handleUpload(key, file) {
  if (!file.type.startsWith('image/')) { toast('El archivo no es una imagen.', true); return; }
  loading(true, 'Preparando foto…');
  try {
    const img = await processImage(file);
    const [kind, idx, side] = key.split(':');
    const i = Number(idx);
    let path;
    if (kind === 'svc') {
      const s = state.servicios[i];
      path = `img/servicios/${s.slug}.${img.ext}`;
      s.img = path;
      if (!s.imgAlt) s.imgAlt = s.corto;
    } else {
      const c = state.casos[i];
      path = `img/obras/${c.id}-${side}.${img.ext}`;
      if (img.ext !== 'webp') c[side] = path; else delete c[side];
    }
    pending.set(path, { b64: img.b64, url: img.url });
    render();
    toast('Foto preparada. Se subirá al pulsar <strong>Publicar cambios</strong>.');
  } catch (err) {
    toast('No se pudo leer la foto. Prueba con JPG o PNG.', true);
  } finally { loading(false); }
}

/* ---------- Estado de cambios ---------- */
function isDirty() { return !!state && (pending.size > 0 || JSON.stringify(state) !== JSON.stringify(original)); }
function updateStatus(override) {
  const st = $('#status');
  const dirty = isDirty();
  if (override) { st.dataset.state = override[0]; st.textContent = override[1]; }
  else { st.dataset.state = dirty ? 'dirty' : 'clean'; st.textContent = dirty ? 'Cambios sin publicar' : 'Todo publicado'; }
  $('#btnPublish').disabled = !dirty;
  $('#btnDiscard').disabled = !dirty;
}
window.addEventListener('beforeunload', e => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

$('#btnDiscard').addEventListener('click', () => {
  if (!confirm('¿Descartar todos los cambios sin publicar?')) return;
  state = clone(original);
  pending.clear();
  render();
  toast('Cambios descartados.');
});

/* ---------- Comprobaciones antes de publicar ---------- */
function validate() {
  const errs = [];
  if (String(state.negocio.telefono).replace(/\D/g, '').length < 9) errs.push('El teléfono parece incompleto.');
  if (!/^\d{10,15}$/.test(String(state.negocio.whatsapp))) errs.push('El WhatsApp debe ser solo números con prefijo (34…).');
  if (!/^https?:\/\/.+\/$/.test(state.negocio.urlWeb)) errs.push('La dirección de la web debe empezar por https:// y terminar en /.');
  state.servicios.forEach(s => { if (!s.corto.trim()) errs.push('Hay un servicio sin nombre.'); });
  state.casos.forEach(c => { if (!c.titulo.trim()) errs.push('Hay un trabajo sin título.'); });
  if (!state.citas.franjas.length) errs.push('Debe haber al menos una franja horaria.');
  return errs;
}

/* ---------- Vista previa ---------- */
function previewHtml(path) {
  const files = renderSite(state);
  let html = files[path];
  const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  html = html.replace('<head>', `<head><base href="${state.negocio.urlWeb}${dir}">`);
  for (const [p, img] of pending) {
    const rx = new RegExp(`(\\.\\./)?${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d+`, 'g');
    html = html.replace(rx, img.url);
  }
  return html;
}
function openPreview() {
  const selEl = $('#previewPage');
  selEl.innerHTML = `<option value="index.html">Portada</option>` + state.servicios.map(s => `<option value="servicios/${s.slug}.html">Servicio: ${ea(s.corto)}</option>`).join('');
  $('#preview').hidden = false;
  $('#previewFrame').srcdoc = previewHtml('index.html');
}
$('#btnPreview').addEventListener('click', openPreview);
$('#previewPage').addEventListener('change', e => { $('#previewFrame').srcdoc = previewHtml(e.target.value); });
$('#previewClose').addEventListener('click', () => { $('#preview').hidden = true; $('#previewFrame').srcdoc = ''; });
$$('.seg button').forEach(b => b.addEventListener('click', () => {
  $$('.seg button').forEach(x => x.classList.toggle('is-on', x === b));
  $('.modal__stage').classList.toggle('is-mobile', b.dataset.device === 'mobile');
}));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#preview').hidden) $('#previewClose').click(); });

/* ---------- Publicar ---------- */
$('#btnPublish').addEventListener('click', publish);
async function publish() {
  const errs = validate();
  if (errs.length) { toast(errs.map(ea).join('<br>'), true, 8000); return; }
  const btn = $('#btnPublish');
  btn.disabled = true;
  updateStatus(['busy', 'Publicando…']);
  loading(true, 'Publicando cambios…');
  try {
    // ¿Alguien ha cambiado el contenido mientras tanto?
    const current = await gh(`${repoPath()}/contents/data/contenido.json?ref=${cfg.branch}&t=${Date.now()}`);
    if (current.sha !== dataSha && !confirm('El contenido se ha cambiado desde otro sitio mientras editabas. ¿Sobrescribir con tus cambios?')) {
      throw new Error('Publicación cancelada.');
    }

    const next = clone(state);
    next.assetVersion = (Number(next.assetVersion) || 1) + 1;
    const files = renderSite(next);
    files['data/contenido.json'] = JSON.stringify(next, null, 2) + '\n';

    const ref = await gh(`${repoPath()}/git/ref/heads/${cfg.branch}`);
    const baseSha = ref.object.sha;
    const baseCommit = await gh(`${repoPath()}/git/commits/${baseSha}`);
    const baseTree = await gh(`${repoPath()}/git/trees/${baseCommit.tree.sha}?recursive=1`);

    const blobs = [
      ...Object.entries(files).map(([path, text]) => ({ path, content: text, encoding: 'utf-8' })),
      ...[...pending].map(([path, img]) => ({ path, content: img.b64, encoding: 'base64' }))
    ];
    const tree = await Promise.all(blobs.map(async b => {
      const r = await gh(`${repoPath()}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: b.content, encoding: b.encoding }) });
      return { path: b.path, mode: '100644', type: 'blob', sha: r.sha };
    }));
    // páginas de servicios eliminados
    baseTree.tree
      .filter(t => t.type === 'blob' && /^servicios\/[^/]+\.html$/.test(t.path) && !(t.path in files))
      .forEach(t => tree.push({ path: t.path, mode: '100644', type: 'blob', sha: null }));

    const newTree = await gh(`${repoPath()}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: baseCommit.tree.sha, tree }) });
    const commit = await gh(`${repoPath()}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Actualización desde el panel de administración', tree: newTree.sha, parents: [baseSha] })
    });
    await gh(`${repoPath()}/git/refs/heads/${cfg.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });

    state = next;
    original = clone(next);
    pending.clear();
    const after = await gh(`${repoPath()}/contents/data/contenido.json?ref=${cfg.branch}&t=${Date.now()}`);
    dataSha = after.sha;
    render();
    loading(false);
    updateStatus(['busy', 'Actualizando la web…']);
    toast('Cambios guardados. La web se actualiza en 1–2 minutos.', false, 0);
    waitForPages(commit.sha);
  } catch (err) {
    loading(false);
    updateStatus();
    toast(ea(err.status === 409 ? 'Conflicto al guardar: vuelve a intentarlo.' : err.message), true, 8000);
  }
}

async function waitForPages(sha) {
  const url = state.negocio.urlWeb;
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 6000));
    try {
      const b = await gh(`${repoPath()}/pages/builds/latest`);
      if (b.commit === sha && b.status === 'built') {
        updateStatus(['ok', 'Publicado ✓']);
        toast(`¡Publicado! <a href="${ea(url)}" target="_blank" rel="noopener">Ver la web ↗</a>`, false, 10000);
        setTimeout(() => updateStatus(), 6000);
        return;
      }
      if (b.commit === sha && b.status === 'errored') {
        toast('GitHub Pages ha dado un error al publicar. Inténtalo de nuevo.', true, 10000);
        updateStatus();
        return;
      }
    } catch (err) {
      // sin permiso "Pages: Read": no se puede seguir el estado
      if (err.status === 403 || err.status === 404) {
        toast(`Cambios guardados. Estarán visibles en 1–2 minutos. <a href="${ea(url)}" target="_blank" rel="noopener">Ver la web ↗</a>`, false, 10000);
        updateStatus();
        return;
      }
    }
  }
  updateStatus();
}

/* ---------- Inicio ---------- */
async function init() {
  let failed = '';
  try {
    const r = await fetch(`../${ACCESS_PATH}?t=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) access = await r.json();
    else if (r.status !== 404) failed = 'No se pudo cargar el acceso. Recarga la página.';
  } catch { failed = 'No se pudo cargar el acceso. Recarga la página.'; }
  setMode(!access && !failed);
  if (token && await start()) return;
  if (!token) showLogin(failed);
}
init();
