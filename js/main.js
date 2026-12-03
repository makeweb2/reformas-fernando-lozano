/* =========================================================
   Reformas Fernando Lozano — interacción y animaciones (GSAP)
   ========================================================= */

/* ---------------------------------------------------------
   TRABAJOS "ANTES Y DESPUÉS"
   Para añadir uno nuevo: guarda las dos fotos en img/obras/
   y añade un objeto a esta lista.
   ar  = proporción ancho/alto del marco (ej. 3/4 vertical, 2 apaisado)
   pos = encuadre de la foto dentro del marco (CSS object-position)
   --------------------------------------------------------- */
const PROYECTOS = [
  {
    titulo: 'Reparación de suelo de mármol',
    texto: 'Reconstruimos la zona levantada del portal, colocamos piezas nuevas y pulimos todo el suelo para que no se note la reparación.',
    servicio: 'Pulidos y cristalizados',
    antes: 'img/obras/marmol-antes.webp',
    despues: 'img/obras/marmol-despues.webp',
    ar: 497 / 707, pos: 'center center'
  },
  {
    titulo: 'Cambio a plato de ducha',
    texto: 'Retiramos el antiguo pie de ducha, preparamos la base e instalamos plato de ducha nuevo con mampara de cristal.',
    servicio: 'Fontanería',
    antes: 'img/obras/ducha-antes.webp',
    despues: 'img/obras/ducha-despues.webp',
    ar: 358 / 747, pos: 'center center'
  },
  {
    titulo: 'Pintura de suelo industrial',
    texto: 'Suelo de hormigón manchado y agrietado, reparado y pintado con un acabado brillante, resistente y fácil de limpiar.',
    servicio: 'Pintura de suelos',
    antes: 'img/obras/suelo-antes.webp',
    despues: 'img/obras/suelo-despues.webp',
    ar: 497 / 595, pos: 'center center'
  },
  {
    titulo: 'Rehabilitación de portal y zócalo',
    texto: 'Saneamos las paredes deterioradas de la entrada y colocamos un zócalo nuevo que protege y renueva toda la fachada.',
    servicio: 'Reformas en general',
    antes: 'img/obras/fachada-antes.webp',
    despues: 'img/obras/fachada-despues.webp',
    ar: 372 / 733, pos: 'center center'
  },
  {
    titulo: 'Pintura interior de iglesia',
    texto: 'Trabajo de pintura en altura: paredes y techos renovados en un espacio de gran volumen, protegiendo todo el mobiliario.',
    servicio: 'Pintura y alisados',
    antes: 'img/obras/iglesia-antes.webp',
    despues: 'img/obras/iglesia-despues.webp',
    ar: 2.6, pos: 'center center'
  }
];

const IMG_VERSION = 3; // súbelo si cambias alguna foto, para evitar la caché
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

/* ---------- Año del pie ---------- */
$('#year').textContent = new Date().getFullYear();

/* ---------- Cabecera: sombra al hacer scroll ---------- */
const header = $('.header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Desplazamiento suave a las anclas ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? document.body : (id.length > 1 && document.querySelector(id));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', id);
}));

/* ---------- Menú móvil ---------- */
const burger = $('#burger');
const nav = $('#nav');
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
  burger.setAttribute('aria-label', open ? 'Abrir menú' : 'Cerrar menú');
  nav.classList.toggle('is-open', !open);
});
$$('a', nav).forEach(a => a.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Abrir menú');
  nav.classList.remove('is-open');
}));

/* ---------- Construir diapositivas antes / después ---------- */
const stage = $('#baStage');
const textsBox = $('#baTexts');
const progress = $('#baProgress');
const ARROWS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 3 12l6 6M15 6l6 6-6 6"/></svg>';

PROYECTOS.forEach((p, i) => {
  const slide = document.createElement('figure');
  slide.className = 'ba-slide';
  slide.innerHTML = `
    <div class="ba-slide__frame${p.ar > 1 ? ' is-wide' : ''}" style="--ar:${p.ar}">
      <div class="ba-slide__img ba-slide__before">
        <img src="${p.antes}?v=${IMG_VERSION}" alt="Antes: ${p.titulo}" loading="${i === 0 ? 'eager' : 'lazy'}" style="object-position:${p.pos}">
        <span class="ba-slide__tag ba-slide__tag--before">Antes</span>
      </div>
      <div class="ba-slide__img ba-slide__after">
        <img src="${p.despues}?v=${IMG_VERSION}" alt="Después: ${p.titulo}" loading="${i === 0 ? 'eager' : 'lazy'}" style="object-position:${p.pos}">
        <span class="ba-slide__tag ba-slide__tag--after">Después</span>
      </div>
      <div class="ba-slide__divider"><span class="ba-slide__knob">${ARROWS}</span></div>
    </div>`;
  stage.appendChild(slide);

  const t = document.createElement('div');
  t.className = 'ba__text';
  t.innerHTML = `
    <span class="ba__num">${String(i + 1).padStart(2, '0')} / ${String(PROYECTOS.length).padStart(2, '0')}</span>
    <h3>${p.titulo}</h3>
    <p>${p.texto}</p>
    <span class="ba__chip">${p.servicio}</span>`;
  textsBox.appendChild(t);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Ver trabajo ${i + 1}: ${p.titulo}`);
  dot.innerHTML = '<i></i>';
  progress.appendChild(dot);
});

/* ---------- Formulario: preselección de servicio ---------- */
const select = $('#f-service');
$$('[data-service]').forEach(el => el.addEventListener('click', () => {
  const val = el.dataset.service;
  const opt = Array.from(select.options).find(o => o.text === val);
  if (opt) select.value = opt.value;
}));

/* ---------- Formulario: envío por WhatsApp ---------- */
const form = $('#quoteForm');
const errorBox = $('#formError');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#f-name');
  const phone = $('#f-phone');
  const privacy = $('#f-privacy');
  const errors = [];

  $$('.field', form).forEach(f => f.classList.remove('is-invalid'));
  if (name.value.trim().length < 2) { errors.push('tu nombre'); name.closest('.field').classList.add('is-invalid'); }
  if (phone.value.replace(/\D/g, '').length < 9) { errors.push('un teléfono válido'); phone.closest('.field').classList.add('is-invalid'); }

  if (errors.length || !privacy.checked) {
    let msg = errors.length ? `Por favor, indica ${errors.join(' y ')}.` : '';
    if (!privacy.checked) msg += (msg ? ' ' : '') + 'Debes aceptar el uso de tus datos.';
    errorBox.textContent = msg;
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;

  const lines = [
    'Hola Fernando, quiero pedir presupuesto.',
    '',
    `*Nombre:* ${name.value.trim()}`,
    `*Teléfono:* ${phone.value.trim()}`,
    `*Servicio:* ${select.value}`
  ];
  const zone = $('#f-zone').value.trim();
  const msg = $('#f-msg').value.trim();
  if (zone) lines.push(`*Zona:* ${zone}`);
  if (msg) lines.push(`*Proyecto:* ${msg}`);

  const url = 'https://wa.me/34648867087?text=' + encodeURIComponent(lines.join('\n'));
  const win = window.open(url, '_blank', 'noopener');
  if (!win) window.location.href = url;
});

/* =========================================================
   ANIMACIONES
   ========================================================= */
function showAllStatic() {
  root.classList.remove('js-anim');
  $('#antes-despues').classList.add('ba--static');
}

if (!hasGSAP) {
  showAllStatic();
} else {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  /* ----- Movimiento reducido: todo visible, sin pin ----- */
  mm.add('(prefers-reduced-motion: reduce)', () => {
    showAllStatic();
  });

  /* ----- Animaciones completas ----- */
  mm.add('(prefers-reduced-motion: no-preference)', () => {

    /* Hero */
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .fromTo('[data-hero]', { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .11 })
      .fromTo('[data-hero-media]', { autoAlpha: 0, x: 40, rotate: 3 }, { autoAlpha: 1, x: 0, rotate: 0, duration: 1.1 }, .15)
      .fromTo('[data-float]', { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, duration: .6, stagger: .15, ease: 'back.out(1.8)' }, .7);

    gsap.to('.float-card--rating', { y: -10, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 });
    gsap.to('.float-card--years', { y: 10, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 });

    gsap.to('.hero__frame', {
      yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* Apariciones al hacer scroll */
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: els => gsap.fromTo(els,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .08, overwrite: true })
    });

    /* Contadores */
    $$('.count').forEach(el => {
      const end = +el.dataset.count;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => { el.textContent = Math.round(obj.v); }
      });
    });

    /* Imágenes de servicios: ligero parallax */
    $$('.srv__media img').forEach(img => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* ----- ANTES / DESPUÉS: timeline fijado al scroll ----- */
    const slides = $$('.ba-slide', stage);
    const frames = slides.map(s => $('.ba-slide__frame', s));
    const texts = $$('.ba__text', textsBox);
    const dots = $$('button', progress);
    const n = slides.length;

    gsap.set(slides, { '--p': '0%' });
    gsap.set(frames.slice(1), { yPercent: 40, rotate: 4, scale: .92, autoAlpha: 0 });
    gsap.set(texts.slice(1), { autoAlpha: 0, y: 24 });
    gsap.set(slides, { zIndex: i => i + 1 });

    const baTl = gsap.timeline({ defaults: { ease: 'none' } });
    const starts = [];

    slides.forEach((slide, i) => {
      starts.push(baTl.duration());
      baTl.to({}, { duration: .25 });                                   // ver el "antes"
      baTl.to(slide, { '--p': '100%', duration: 1, ease: 'power1.inOut' }); // barrido al "después"
      baTl.to({}, { duration: .35 });                                   // ver el "después"

      if (i < n - 1) {
        const at = baTl.duration();
        baTl.to(frames[i], { scale: .86, autoAlpha: 0, duration: .7, ease: 'power2.in' }, at);
        baTl.to(frames[i + 1], { yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: .8, ease: 'power3.out' }, at + .1);
        baTl.to(texts[i], { autoAlpha: 0, y: -24, duration: .35 }, at);
        baTl.to(texts[i + 1], { autoAlpha: 1, y: 0, duration: .45, ease: 'power2.out' }, at + .35);
      }
    });
    baTl.to({}, { duration: .3 });

    const setActive = time => {
      let idx = 0;
      starts.forEach((s, i) => { if (time >= s - .55) idx = i; }); // coincide con el cambio de texto
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
        d.classList.toggle('is-done', i < idx);
      });
    };
    setActive(0);

    const st = ScrollTrigger.create({
      trigger: '#antes-despues',
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * n * 1.15),
      pin: '.ba__pin',
      scrub: .7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      animation: baTl,
      onUpdate: () => setActive(baTl.time())
    });

    dots.forEach((d, i) => d.addEventListener('click', () => {
      const t = (starts[i] + .25 + 1) / baTl.duration(); // posición con el "después" ya revelado
      window.scrollTo({ top: st.start + (st.end - st.start) * t, behavior: 'smooth' });
    }));

    return () => { root.classList.add('js-anim'); };
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}
