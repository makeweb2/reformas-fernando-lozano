/* =========================================================
   Generador de la web (lo usan el panel de administración y
   _tools/generar.mjs). Recibe data/contenido.json y devuelve
   { 'ruta/archivo.html': 'contenido', ... }
   ========================================================= */

export const ICONOS = {
  casa: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  pulido: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  rodillo: '<rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h2.5v5.5H11V15"/><rect x="9.5" y="15" width="3" height="6" rx="1"/>',
  gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  capas: '<path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="m2 12.5 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
  paraguas: '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
  suelo: '<path d="M3 21 8 9h8l5 12z"/><path d="M12 9v12M5.6 15.5h12.8"/><path d="M9 3h6v3H9z"/>',
  puerta: '<path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="15" cy="12" r="1"/>',
  llave: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-4-4 8-8z"/><path d="M3 21l6-6"/>',
  ladrillo: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>',
  tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  wa: '<path d="M3.5 20.5l1.3-4.2A8.6 8.6 0 1 1 8 19.4z"/><path d="M9 8.6c0 3.2 2.9 6.2 6.2 6.4l1.3-1.4-1.9-1-1 .8a4.6 4.6 0 0 1-2.4-2.4l.8-1-1-1.9z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  izq: '<path d="M15 6l-6 6 6 6"/>',
  der: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  abajo: '<path d="M6 9l6 6 6-6"/>',
  mapa: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'
};

/* Iconos que se pueden elegir para un servicio en el panel */
export const ICONOS_SERVICIO = ['casa', 'pulido', 'rodillo', 'gota', 'capas', 'paraguas', 'suelo', 'puerta', 'llave', 'ladrillo'];

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ico = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ICONOS.casa}</svg>`;
const arrow = () => ico('flecha', 'ico ico--arrow');
const pad = n => String(n).padStart(2, '0');

const SHIELD = `<svg class="brand__shield" viewBox="0 0 64 64" aria-hidden="true">
          <defs><linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16324f"/><stop offset="1" stop-color="#2a9d7f"/></linearGradient></defs>
          <path d="M32 3 57 11v19c0 16-11 27-25 31C18 57 7 46 7 30V11z" fill="url(#shieldGrad)"/>
          <path d="M32 7.5 53 14.2V30c0 13.6-9.2 23-21 26.6C20.2 53 11 43.6 11 30V14.2z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
          <g transform="rotate(-45 32 32)"><rect x="29.5" y="30" width="5" height="18" rx="2.5" fill="#fff"/><rect x="28" y="24.5" width="8" height="6" rx="1" fill="#d6efe8"/><path d="M27 25V17a5 5 0 0 1 10 0v8z" fill="#5fd0a9"/></g>
          <g transform="rotate(45 32 32)"><rect x="29.8" y="26" width="4.4" height="22" rx="2.2" fill="#fff"/><path d="M26 17a6 6 0 0 0 12 0v-4h-3.2v4.3h-5.6V13H26z" fill="#fff"/></g>
        </svg>`;

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%2316324f'/%3E%3Cstop offset='1' stop-color='%232a9d7f'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M32 3 57 11v19c0 16-11 27-25 31C18 57 7 46 7 30V11z' fill='url(%23g)'/%3E%3Cpath d='M22 42 42 22M22 22l6 6M36 36l6 6' stroke='%23fff' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E";

export function renderSite(D) {
  const N = D.negocio;
  const V = D.assetVersion || 1;
  const digits = String(N.telefono).replace(/\D/g, '');
  const TEL = esc(N.telefono);
  const TEL_HREF = `tel:+34${digits}`;
  const WA = esc(N.whatsapp);
  const DIRECCION = esc(`${N.calle}, ${N.cp} ${N.ciudad}`);
  const MAPS = esc(N.maps);
  const SV = Object.fromEntries(D.servicios.map(s => [s.slug, s]));
  const CS = Object.fromEntries(D.casos.map(c => [c.id, c]));
  const ver = p => `${p}?v=${V}`;

  /* Rutas según la página (raíz o servicios/) */
  const ctx = (isIndex) => {
    const base = isIndex ? '' : '../';
    return {
      isIndex,
      a: p => base + p,
      home: (anchor = '') => isIndex ? (anchor ? `#${anchor}` : '#top') : `${base}index.html${anchor ? '#' + anchor : ''}`,
      svc: slug => `${base}servicios/${slug}.html`
    };
  };

  const head = (c, title, desc, extra = '') => `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#0e2238">
  <meta name="format-detection" content="telephone=no">
  <link rel="icon" href="${FAVICON}">
  <link rel="canonical" href="${esc(N.urlWeb)}${c.isIndex ? '' : esc(c.path)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${esc(N.urlWeb)}img/esencia.jpg">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_ES">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&display=swap"></noscript>
  <link rel="stylesheet" href="${c.a(ver('css/styles.css'))}">
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: N.nombre,
    telephone: `+34 ${N.telefono}`, url: N.urlWeb, image: `${N.urlWeb}img/esencia.jpg`,
    address: { '@type': 'PostalAddress', streetAddress: N.calle, postalCode: N.cp, addressLocality: N.ciudad, addressRegion: 'Alicante', addressCountry: 'ES' },
    areaServed: N.ciudad, ...extra
  }).replace(/</g, '\\u003c')}</script>
</head>`;

  const topbar = () => `
  <div class="topbar">
    <div class="container topbar__inner">
      <span class="topbar__item"><span class="dot-live" aria-hidden="true"></span> ${esc(N.aviso)}</span>
      <a class="topbar__item topbar__hide-sm" href="${MAPS}" target="_blank" rel="noopener">${ico('pin')} ${DIRECCION}</a>
      <a class="topbar__item topbar__phone" href="${TEL_HREF}">${ico('tel')} ${TEL}</a>
    </div>
  </div>`;

  const header = (c, active) => {
    const items = D.servicios.map(s =>
      `<li><a href="${c.svc(s.slug)}"${active === s.slug ? ' aria-current="page"' : ''}>${ico(s.icon)}<span>${esc(s.corto)}</span></a></li>`).join('');
    return `
  <header class="header" id="top">
    <div class="container header__inner">
      <a class="brand" href="${c.home()}" aria-label="${esc(N.nombre)}, inicio">
        ${SHIELD}
        <span class="brand__text"><strong>REFORMAS</strong><em>Fernando Lozano</em></span>
      </a>
      <nav class="nav" id="nav" aria-label="Principal">
        <div class="nav__drop">
          <button class="nav__drop-btn" type="button" aria-expanded="false" aria-controls="navServicios">Servicios ${ico('abajo')}</button>
          <ul class="nav__menu" id="navServicios">${items}</ul>
        </div>
        <a href="${c.home('trabajos')}">Trabajos</a>
        <a href="${c.home('empresa')}">Empresa</a>
        <a href="${c.home('opiniones')}">Opiniones</a>
        <a href="#citas">Citas</a>
        <a class="btn btn--primary nav__cta-mobile" href="#citas">${ico('cal')} Pedir cita</a>
      </nav>
      <div class="header__actions">
        <a class="header__phone" href="${TEL_HREF}">${ico('tel')}<span><small>Llámanos</small>${TEL}</span></a>
        <a class="btn btn--primary header__cta" href="#citas">${ico('cal')} Pedir cita</a>
        <button class="burger" id="burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>`;
  };

  const options = sel => D.servicios.map(s =>
    `<option${sel === s.opcion ? ' selected' : ''}>${esc(s.opcion)}</option>`).join('') + '<option>Otro</option>';

  const heroForm = (sel, titulo = 'Pide cita para visita y presupuesto') => `
          <form class="qform" data-hero-form novalidate>
            <div class="qform__head">
              <p class="qform__title">${esc(titulo)}</p>
              <ol class="qform__steps" aria-label="Pasos">
                <li class="is-current"><span>1</span> Tus datos</li>
                <li><span>2</span> Día de visita</li>
                <li><span>3</span> Enviar</li>
              </ol>
            </div>
            <div class="field">
              <label for="q-nombre">Nombre</label>
              <input id="q-nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre" required>
            </div>
            <div class="field">
              <label for="q-tel">Teléfono</label>
              <input id="q-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" placeholder="600 000 000" required>
            </div>
            <div class="field">
              <label for="q-servicio">¿Qué necesitas?</label>
              <select id="q-servicio" name="servicio">${options(sel)}</select>
            </div>
            <p class="form__error" role="alert" hidden></p>
            <button class="btn btn--primary btn--block btn--lg" type="submit">Elegir día de visita ${arrow()}</button>
            <p class="qform__alt">o llama al <a href="${TEL_HREF}">${TEL}</a></p>
          </form>`;

  const citas = (sel, conMapa) => {
    const franjas = (D.citas.franjas || []).map(f =>
      `<label class="slot"><input type="radio" name="franja" value="${esc(f.nombre)}"><span><strong>${esc(f.nombre)}</strong><small>${esc(f.detalle)}</small></span></label>`).join('');
    const mapa = conMapa ? `
          <div class="map" data-map="https://www.google.com/maps?q=${encodeURIComponent(`${N.calle}, ${N.cp} ${N.ciudad}`)}&amp;output=embed">
            <button type="button" class="map__btn">${ico('mapa')} Ver mapa</button>
            <span class="map__addr">${DIRECCION}</span>
          </div>` : '';
    return `
    <section class="section citas" id="citas">
      <div class="container citas__grid">
        <div class="citas__info">
          <p class="eyebrow">Citas</p>
          <h2>Pide cita para visita y presupuesto</h2>
          <p class="section__sub">Elige el día y la franja que mejor te vengan. Recibimos tu solicitud por WhatsApp y te confirmamos la cita.</p>
          <ul class="contact__list">
            <li><span class="contact__ico">${ico('tel')}</span><div><small>Teléfono y WhatsApp</small><a href="${TEL_HREF}">${TEL}</a></div></li>
            <li><span class="contact__ico">${ico('pin')}</span><div><small>Dirección</small><a href="${MAPS}" target="_blank" rel="noopener">${DIRECCION}</a></div></li>
            <li><span class="contact__ico">${ico('reloj')}</span><div><small>Horario</small><span>${esc(N.horario)}</span></div></li>
          </ul>${mapa}
        </div>

        <form class="cform" id="citasForm" novalidate data-wa="${WA}" data-cerrados="${(D.citas.diasCerrados || []).join(',')}" data-dias="${Number(D.citas.diasVista) || 12}">
          <fieldset class="cform__block" data-block="1">
            <legend><span class="cform__num">1</span> Tus datos <span class="cform__ok" aria-hidden="true">${ico('check')}</span></legend>
            <div class="cform__row">
              <div class="field"><label for="c-nombre">Nombre *</label><input id="c-nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre" required></div>
              <div class="field"><label for="c-tel">Teléfono *</label><input id="c-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" placeholder="600 000 000" required></div>
            </div>
            <div class="field"><label for="c-servicio">Servicio</label><select id="c-servicio" name="servicio">${options(sel)}</select></div>
          </fieldset>

          <fieldset class="cform__block" data-block="2">
            <legend><span class="cform__num">2</span> Día y franja para la visita <span class="cform__ok" aria-hidden="true">${ico('check')}</span></legend>
            <div class="days" id="days" role="radiogroup" aria-label="Día preferido"></div>
            <div class="slots" role="radiogroup" aria-label="Franja horaria">${franjas}</div>
          </fieldset>

          <fieldset class="cform__block" data-block="3">
            <legend><span class="cform__num">3</span> Detalles de la obra</legend>
            <div class="field"><label for="c-zona">Dirección o zona</label><input id="c-zona" name="zona" type="text" autocomplete="street-address" placeholder="Ej.: Alicante centro, San Vicente…"></div>
            <div class="field"><label for="c-msg">Cuéntanos qué necesitas</label><textarea id="c-msg" name="mensaje" rows="3" placeholder="Medidas aproximadas, estado actual, plazos…"></textarea></div>
            <label class="check"><input type="checkbox" name="privacidad" required><span>Acepto que se usen mis datos solo para gestionar esta cita.</span></label>
          </fieldset>

          <p class="form__error" role="alert" hidden></p>
          <button class="btn btn--wa btn--block btn--lg" type="submit">${ico('wa')} Solicitar cita por WhatsApp</button>
          <p class="cform__note">La cita queda pendiente hasta que te la confirmemos. ¿Prefieres hablar? <a href="${TEL_HREF}">Llama al ${TEL}</a></p>

          <div class="cform__done" hidden>
            <span class="cform__done-ico">${ico('check')}</span>
            <p class="cform__done-title">Solicitud preparada</p>
            <p>Se ha abierto WhatsApp con los datos de tu cita. Pulsa <strong>enviar</strong> en WhatsApp para que la recibamos.</p>
            <a class="btn btn--ghost" href="https://wa.me/${WA}" target="_blank" rel="noopener" data-wa-retry>Abrir WhatsApp otra vez</a>
          </div>
        </form>
      </div>
    </section>`;
  };

  const footer = c => `
  <footer class="footer">
    <div class="container footer__grid">
      <div>
        <p class="footer__brand">REFORMAS <span>Fernando Lozano</span></p>
        <p>Construcción · Pintura · Suelos y pulidos · Reformas en general.<br>${esc(N.anios)} años de experiencia en ${esc(N.ciudad)}.</p>
        <a class="btn btn--primary" href="#citas">${ico('cal')} Pedir cita</a>
      </div>
      <div><h4>Servicios</h4><ul>${D.servicios.map(s => `<li><a href="${c.svc(s.slug)}">${esc(s.corto)}</a></li>`).join('')}</ul></div>
      <div>
        <h4>Contacto</h4>
        <ul>
          <li><a href="${TEL_HREF}">${TEL}</a></li>
          <li><a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="${MAPS}" target="_blank" rel="noopener">${esc(N.calle)}<br>${esc(N.cp)} ${esc(N.ciudad)}</a></li>
          <li>${esc(N.horario)}</li>
        </ul>
      </div>
    </div>
    <div class="container footer__bottom">
      <span>© <span data-year>${new Date().getFullYear()}</span> ${esc(N.nombre)}</span>
      <a href="#top">Volver arriba ↑</a>
    </div>
  </footer>

  <nav class="mobilebar" aria-label="Contacto rápido">
    <a href="${TEL_HREF}" class="mobilebar__call">${ico('tel')} Llamar</a>
    <a href="https://wa.me/${WA}" target="_blank" rel="noopener" class="mobilebar__wa">${ico('wa')} WhatsApp</a>
    <a href="#citas" class="mobilebar__quote">${ico('cal')} Cita</a>
  </nav>

  <script src="${c.a(ver('js/main.js'))}" defer></script>
</body>
</html>
`;

  const ruler = '<div class="ruler" aria-hidden="true"></div>';

  const casoFigs = (c, k, eager) => {
    const load = eager ? 'eager' : 'lazy';
    return `
              <div class="case__imgs case__imgs--${k.forma === 'h' ? 'h' : 'v'}">
                <figure class="case__fig">
                  <img src="${c.a(ver(k.antes || `img/obras/${k.id}-antes.webp`))}" alt="Antes: ${esc(k.titulo)}" loading="${load}" decoding="async">
                  <figcaption class="case__label case__label--antes">Antes</figcaption>
                </figure>
                <figure class="case__fig">
                  <img src="${c.a(ver(k.despues || `img/obras/${k.id}-despues.webp`))}" alt="Después: ${esc(k.titulo)}" loading="${load}" decoding="async">
                  <figcaption class="case__label case__label--despues">Después</figcaption>
                </figure>
              </div>`;
  };

  const pasos = () => D.pasos.map((p, i) => `
          <li class="step"><span class="step__num">${pad(i + 1)}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join('');

  const resenas = () => D.resenas.map(r => `
            <figure class="review">
              <div class="review__top">
                <span class="avatar" style="--c:${esc(r.color || '#16324f')}">${esc((r.inicial || r.nombre || '?').charAt(0))}</span>
                <div><figcaption class="review__name">${esc(r.nombre)}</figcaption><span class="review__meta">Reseña de Google${r.fecha ? ' · ' + esc(r.fecha) : ''}</span></div>
                <span class="stars" aria-label="5 de 5 estrellas">★★★★★</span>
              </div>
              <blockquote>“${esc(r.texto)}”</blockquote>
            </figure>`).join('');

  /* ---------------- INICIO ---------------- */
  const pageIndex = () => {
    const c = ctx(true);
    const cards = D.servicios.map((s, i) => `
          <a class="svc-card" href="${c.svc(s.slug)}">
            <span class="svc-card__top"><span class="svc-card__icon">${ico(s.icon)}</span><span class="svc-card__num">${pad(i + 1)}</span></span>
            <h3>${esc(s.corto)}</h3>
            <p>${esc(s.tarjeta)}</p>
            <span class="svc-card__more">Ver servicio y precios ${arrow()}</span>
          </a>`).join('');

    const casos = D.casos;
    const tabs = casos.map((k, i) => `
              <button class="cases__tab${i === 0 ? ' is-active' : ''}" type="button" role="tab" id="tab-${esc(k.id)}" aria-controls="panel-${esc(k.id)}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>
                <span class="cases__tab-num">${pad(i + 1)}</span>
                <span><strong>${esc(k.titulo)}</strong><small>${esc(SV[k.servicio] ? SV[k.servicio].corto : '')}</small></span>
              </button>`).join('');

    const panels = casos.map((k, i) => `
            <div class="case" role="tabpanel" id="panel-${esc(k.id)}" aria-labelledby="tab-${esc(k.id)}"${i === 0 ? '' : ' hidden'}>${casoFigs(c, k, i === 0)}
              <div class="case__foot">
                <div>
                  <p class="case__count">Trabajo ${pad(i + 1)} / ${pad(casos.length)}</p>
                  <h3>${esc(k.titulo)}</h3>
                  <p>${esc(k.texto)}</p>
                </div>
                <div class="case__actions">
                  ${SV[k.servicio] ? `<a class="btn btn--ghost" href="${c.svc(k.servicio)}">Ver servicio</a>
                  <a class="btn btn--primary" href="#citas" data-service="${esc(SV[k.servicio].opcion)}">Pedir cita</a>` : `<a class="btn btn--primary" href="#citas">Pedir cita</a>`}
                </div>
              </div>
            </div>`).join('');

    const thumbs = casos.slice(0, 3).map(k =>
      `<a class="hero__thumb" href="#trabajos" aria-label="Ver trabajo: ${esc(k.titulo)}"><img src="${c.a(ver(k.despues || `img/obras/${k.id}-despues.webp`))}" alt="" width="56" height="56" decoding="async" fetchpriority="low"></a>`).join('');

    return head(c, `Reformas en ${N.ciudad} | ${N.nombre} · ${N.anios} años de experiencia`,
      `Empresa de reformas en ${N.ciudad} con ${N.anios} años de experiencia: reformas integrales, pulido de mármol y terrazo, pintura, fontanería, pladur, impermeabilización y carpintería. Pide cita: ${N.telefono}.`) + `
<body>
${topbar()}
${header(c)}

  <main>
    <section class="hero">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="eyebrow eyebrow--light">${esc(D.hero.eyebrow)}</p>
          <h1>${esc(D.hero.titulo)}</h1>
          <p class="hero__lead">${esc(D.hero.lead)}</p>
          <ul class="hero__checks">${D.hero.checks.map(t => `<li>${ico('check')} ${esc(t)}</li>`).join('')}</ul>
          <div class="hero__proof">
            <div class="hero__thumbs">${thumbs}</div>
            <div class="hero__rating">
              <span class="stars" aria-hidden="true">★★★★★</span>
              <span><strong>${esc(N.nota)}</strong> en Google · <a href="#trabajos">ver trabajos</a></span>
            </div>
          </div>
        </div>
        <div class="hero__form">${heroForm()}
        </div>
      </div>
    </section>
    ${ruler}

    <section class="trust" aria-label="Datos de la empresa">
      <div class="container trust__grid">
        <div class="trust__item"><strong>${esc(N.anios)}</strong><span>años de experiencia</span></div>
        <div class="trust__item"><strong>${esc(N.nota)}</strong><span>valoración en Google</span></div>
        <div class="trust__item"><strong>${D.servicios.length}</strong><span>especialidades, un solo equipo</span></div>
        <div class="trust__item"><strong>${esc(N.ciudad)}</strong><span>${esc(N.calle)}</span></div>
      </div>
    </section>

    <section class="section" id="servicios">
      <div class="container">
        <header class="section__head section__head--split">
          <div><p class="eyebrow">Servicios</p><h2>Qué hacemos</h2></div>
          <p class="section__sub">Cada servicio tiene su página con lo que incluye y sus precios. Elige el tuyo.</p>
        </header>
        <div class="svc-grid">${cards}
        </div>
      </div>
    </section>

    <section class="section section--alt" id="trabajos">
      <div class="container">
        <header class="section__head section__head--split">
          <div><p class="eyebrow">Trabajos realizados</p><h2>Antes y después, caso por caso</h2></div>
          <p class="section__sub">Fotos reales de nuestras obras. Elige un trabajo para ver cómo estaba y cómo quedó.</p>
        </header>
        <div class="cases" data-cases>
          <div class="cases__tabs" role="tablist" aria-label="Trabajos">${tabs}
          </div>
          <div class="cases__stage">${panels}
            <div class="cases__nav">
              <button type="button" class="cases__arrow" data-dir="-1" aria-label="Trabajo anterior">${ico('izq')}</button>
              <button type="button" class="cases__arrow" data-dir="1" aria-label="Trabajo siguiente">${ico('der')}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="empresa">
      <div class="container about">
        <figure class="about__media">
          <img src="${c.a(ver('img/esencia.webp'))}" alt="Equipo de ${esc(N.nombre)} pintando y puliendo un suelo de mármol" width="756" height="427" loading="lazy" decoding="async">
        </figure>
        <div class="about__body">
          <p class="eyebrow">La empresa</p>
          <h2>${esc(D.empresa.titulo)}</h2>
          ${D.empresa.parrafos.map(p => `<p>${esc(p)}</p>`).join('\n          ')}
          <dl class="about__facts">
            <div><dt>Experiencia</dt><dd>${esc(N.anios)} años</dd></div>
            <div><dt>Especialidades</dt><dd>${D.servicios.length} oficios</dd></div>
            <div><dt>Ubicación</dt><dd>${esc(N.ciudad)}</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="section section--alt" id="proceso">
      <div class="container">
        <header class="section__head section__head--split">
          <div><p class="eyebrow">Cómo trabajamos</p><h2>Tu reforma, sin sorpresas</h2></div>
          <p class="section__sub">Un proceso claro para que sepas en todo momento qué se hace, cuándo y cuánto cuesta.</p>
        </header>
        <ol class="steps">${pasos()}
        </ol>
      </div>
    </section>

    <section class="section" id="opiniones">
      <div class="container reviews__layout">
        <aside class="rating-card">
          <p class="eyebrow">Opiniones</p>
          <h2>Lo que dicen nuestros clientes</h2>
          <div class="rating-card__score">
            <span class="rating-card__big">${esc(N.nota)}</span>
            <div><span class="stars stars--lg" aria-label="5 de 5 estrellas">★★★★★</span><span class="rating-card__count">Reseñas en Google</span></div>
          </div>
          <a class="btn btn--ghost" href="${MAPS}" target="_blank" rel="noopener">Ver en Google Maps ${arrow()}</a>
        </aside>
        <div class="reviews">${resenas()}
          <div class="review review--cta">
            <p><strong>¿Ya has trabajado con nosotros?</strong> Tu opinión ayuda a otros vecinos de ${esc(N.ciudad)}.</p>
            <a class="link-arrow" href="${MAPS}" target="_blank" rel="noopener">Dejar una reseña ${arrow()}</a>
          </div>
        </div>
      </div>
    </section>
${citas(null, true)}
  </main>
${footer(c)}`;
  };

  /* ---------------- SERVICIO ---------------- */
  const pageServicio = (s, idx) => {
    const c = ctx(false);
    c.path = `servicios/${s.slug}.html`;
    const n = D.servicios.length;
    const media = s.img
      ? `<figure class="svc-media"><img src="${c.a(ver(s.img))}" alt="${esc(s.imgAlt)}" loading="lazy" decoding="async"><figcaption>Trabajo real</figcaption></figure>`
      : `<div class="svc-media svc-media--icon" aria-hidden="true">${ico(s.icon)}<span>${esc(s.corto)}</span></div>`;
    const incluye = s.incluye.map(x => `<li>${ico('check')}<span>${esc(x)}</span></li>`).join('');
    const filas = s.precios.map(p => `
                <tr><th scope="row">${esc(p.concepto)}</th><td>${esc(p.unidad)}</td><td class="price">${esc(p.precio || 'Por especificar')}</td></tr>`).join('');
    const precioDesde = s.precioDesde || 'Por especificar';

    let casoHtml = '';
    const k = s.caso && CS[s.caso];
    if (k) {
      casoHtml = `
    <section class="section section--alt">
      <div class="container">
        <header class="section__head section__head--split">
          <div><p class="eyebrow">Trabajo realizado</p><h2>${esc(k.titulo)}</h2></div>
          <p class="section__sub">${esc(k.texto)}</p>
        </header>
        <div class="case case--single">${casoFigs(c, k, false)}
        </div>
        <p class="more-link"><a class="link-arrow" href="${c.home('trabajos')}">Ver más trabajos antes y después ${arrow()}</a></p>
      </div>
    </section>`;
    }
    const otros = D.servicios.filter(o => o.slug !== s.slug).map(o => `
          <a class="other" href="${c.svc(o.slug)}">${ico(o.icon)}<span>${esc(o.corto)}</span>${arrow()}</a>`).join('');
    const prev = D.servicios[(idx - 1 + n) % n];
    const next = D.servicios[(idx + 1) % n];

    return head(c, `${s.h1} | ${N.nombre}`, s.desc,
      { makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.corto } } }) + `
<body data-servicio="${esc(s.opcion)}">
${topbar()}
${header(c, s.slug)}

  <main>
    <section class="hero hero--svc">
      <div class="container">
        <nav class="crumbs" aria-label="Ruta"><a href="${c.home()}">Inicio</a><span aria-hidden="true">/</span><a href="${c.home('servicios')}">Servicios</a><span aria-hidden="true">/</span><span aria-current="page">${esc(s.corto)}</span></nav>
      </div>
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="eyebrow eyebrow--light">Servicio ${pad(idx + 1)} · ${esc(s.corto)}</p>
          <h1>${esc(s.h1)}</h1>
          <p class="hero__lead">${esc(s.lead)}</p>
          <div class="price-pill">
            <span class="price-pill__label">Precio</span>
            <span class="price-pill__value">${esc(precioDesde)}</span>
            <a href="#precios">Ver tarifas</a>
          </div>
          <div class="hero__ctas">
            <a class="btn btn--white" href="${TEL_HREF}">${ico('tel')} ${TEL}</a>
            <a class="btn btn--outline-white" href="https://wa.me/${WA}" target="_blank" rel="noopener">${ico('wa')} WhatsApp</a>
          </div>
        </div>
        <div class="hero__form">${heroForm(s.opcion, 'Pide cita para este servicio')}
        </div>
      </div>
    </section>
    ${ruler}

    <section class="section">
      <div class="container svc-detail">
        <div class="svc-detail__main">
          ${media}
          <h2>Qué incluye</h2>
          <ul class="incl">${incluye}</ul>
        </div>
        <aside class="price-card" id="precios">
          <p class="eyebrow">Precios</p>
          <h2>Tarifas orientativas</h2>
          <div class="table-wrap">
            <table class="price-table">
              <thead><tr><th scope="col">Concepto</th><th scope="col">Unidad</th><th scope="col">Precio</th></tr></thead>
              <tbody>${filas}
              </tbody>
            </table>
          </div>
          <p class="price-card__note">El precio final depende de las medidas, los materiales y el estado actual. Te lo detallamos por partidas tras la visita.</p>
          <a class="btn btn--primary btn--block" href="#citas">${ico('cal')} Pedir cita para presupuesto</a>
        </aside>
      </div>
    </section>
${casoHtml}
    <section class="section${k ? '' : ' section--alt'}">
      <div class="container">
        <header class="section__head"><p class="eyebrow">Cómo trabajamos</p><h2>Del primer contacto a la entrega</h2></header>
        <ol class="steps">${pasos()}
        </ol>
      </div>
    </section>

    <section class="section${k ? ' section--alt' : ''}">
      <div class="container">
        <header class="section__head section__head--split">
          <div><p class="eyebrow">Opiniones</p><h2>${esc(N.nota)} en Google</h2></div>
          <a class="link-arrow" href="${MAPS}" target="_blank" rel="noopener">Ver en Google Maps ${arrow()}</a>
        </header>
        <div class="reviews reviews--2">${resenas()}
        </div>
      </div>
    </section>
${citas(s.opcion, false)}

    <section class="section section--tight section--alt">
      <div class="container">
        <header class="section__head"><p class="eyebrow">Otros servicios</p><h2>También hacemos</h2></header>
        <div class="others">${otros}
        </div>
        <nav class="pager" aria-label="Servicio anterior y siguiente">
          <a href="${c.svc(prev.slug)}">${ico('izq')}<span><small>Anterior</small>${esc(prev.corto)}</span></a>
          <a href="${c.svc(next.slug)}"><span><small>Siguiente</small>${esc(next.corto)}</span>${ico('der')}</a>
        </nav>
      </div>
    </section>
  </main>
${footer(c)}`;
  };

  const files = { 'index.html': pageIndex() };
  D.servicios.forEach((s, i) => { files[`servicios/${s.slug}.html`] = pageServicio(s, i); });
  const urls = [N.urlWeb, ...D.servicios.map(s => `${N.urlWeb}servicios/${s.slug}.html`)];
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
  files['robots.txt'] = `User-agent: *\nDisallow: /admin/\nSitemap: ${N.urlWeb}sitemap.xml\n`;
  return files;
}

/* Convierte un título en un identificador para la URL */
export function slugify(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
}
