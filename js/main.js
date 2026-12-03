/* =========================================================
   Reformas Fernando Lozano — interacción
   Sin dependencias. Formularios, citas, trabajos y menú.
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE = 'rfl-cita';

  /* ---------- Año ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Cabecera con sombra al bajar ---------- */
  const header = $('.header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { header.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú móvil y desplegable de servicios ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  const drop = $('.nav__drop');
  const dropBtn = $('.nav__drop-btn');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  dropBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = !drop.classList.contains('is-open');
    drop.classList.toggle('is-open', open);
    dropBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (!drop.contains(e.target)) { drop.classList.remove('is-open'); dropBtn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { setMenu(false); drop.classList.remove('is-open'); dropBtn.setAttribute('aria-expanded', 'false'); }
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Desplazamiento suave a anclas de la misma página ---------- */
  const scrollToEl = el => el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = id === '#top' ? document.body : document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  }));

  /* ---------- Trabajos: pestañas caso por caso ---------- */
  const cases = $('[data-cases]');
  if (cases) {
    const tabs = $$('[role="tab"]', cases);
    const panels = $$('[role="tabpanel"]', cases);
    let current = 0;
    const show = (i, focus) => {
      i = (i + tabs.length) % tabs.length;
      if (i === current) return;
      tabs.forEach((t, k) => {
        const on = k === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels[current].hidden = true;
      panels[current].classList.remove('is-entering');
      const p = panels[i];
      p.hidden = false;
      $$('img', p).forEach(img => { img.loading = 'eager'; });
      p.classList.remove('is-entering');
      void p.offsetWidth; // reinicia la microanimación
      p.classList.add('is-entering');
      current = i;
      if (focus) tabs[i].focus();
      const list = tabs[i].parentElement;
      if (list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: tabs[i].offsetLeft - list.offsetLeft - 8, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      const next = panels[(i + 1) % panels.length];
      $$('img', next).forEach(img => { img.loading = 'eager'; }); // precarga el siguiente
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    $('.cases__tabs', cases).addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(current + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(current - 1, true); }
    });
    $$('.cases__arrow', cases).forEach(b => b.addEventListener('click', () => show(current + Number(b.dataset.dir))));

    // deslizar con el dedo sobre las fotos
    const stage = $('.cases__stage', cases);
    let x0 = null, y0 = null;
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
  }

  /* ---------- Mapa bajo demanda (rendimiento y privacidad) ---------- */
  $$('.map[data-map]').forEach(box => {
    $('.map__btn', box).addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = box.dataset.map;
      f.title = 'Mapa de la ubicación';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(f);
    }, { once: true });
  });

  /* =========================================================
     CITAS
     ========================================================= */
  const cform = $('#citasForm');
  if (!cform) return;

  const field = name => cform.elements[name];
  const phoneOk = v => v.replace(/\D/g, '').length >= 9;
  const nameOk = v => v.trim().length >= 2;

  /* Días disponibles */
  const daysBox = $('#days', cform);
  const closed = (cform.dataset.cerrados || '').split(',').filter(x => x !== '').map(Number);
  const howMany = Number(cform.dataset.dias) || 12;
  const fmtDia = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
  const fmtMes = new Intl.DateTimeFormat('es-ES', { month: 'short' });
  const fmtLargo = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  let added = 0, guard = 0;
  const frag = document.createDocumentFragment();
  while (added < howMany && guard++ < 60) {
    d.setDate(d.getDate() + 1);
    if (closed.includes(d.getDay())) continue;
    const label = document.createElement('label');
    label.className = 'day';
    const largo = fmtLargo.format(d);
    label.title = largo;
    label.innerHTML = `<input type="radio" name="dia" value="${largo}" aria-label="${largo}"><span><small>${fmtDia.format(d).replace('.', '')}</small><strong>${d.getDate()}</strong><small>${fmtMes.format(d).replace('.', '')}</small></span>`;
    frag.appendChild(label);
    added++;
  }
  daysBox.appendChild(frag);

  /* Estado de los bloques */
  const block = n => $(`[data-block="${n}"]`, cform);
  const refresh = () => {
    block(1).classList.toggle('is-done', nameOk(field('nombre').value) && phoneOk(field('telefono').value));
    block(2).classList.toggle('is-done', !!$('[name="dia"]:checked', cform) && !!$('[name="franja"]:checked', cform));
  };

  /* Validación en vivo */
  const liveValidate = (input, ok) => {
    const f = input.closest('.field');
    input.addEventListener('input', () => {
      f.classList.remove('is-invalid');
      f.classList.toggle('is-valid', ok(input.value));
    });
  };
  $$('form').forEach(form => {
    if (form.elements.nombre) liveValidate(form.elements.nombre, nameOk);
    if (form.elements.telefono) liveValidate(form.elements.telefono, phoneOk);
  });

  /* Recordar nombre y teléfono entre páginas (solo esta pestaña) */
  const save = () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ nombre: field('nombre').value, telefono: field('telefono').value }));
    } catch (_) { /* sin almacenamiento */ }
  };
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE) || 'null');
    if (s) {
      if (s.nombre) field('nombre').value = s.nombre;
      if (s.telefono) field('telefono').value = s.telefono;
    }
  } catch (_) { /* nada */ }
  cform.addEventListener('input', () => { save(); refresh(); });
  cform.addEventListener('change', refresh);
  refresh();

  const setService = val => {
    const sel = field('servicio');
    const opt = Array.from(sel.options).find(o => o.text === val);
    if (opt) sel.value = opt.value;
  };
  $$('[data-service]').forEach(el => el.addEventListener('click', () => setService(el.dataset.service)));

  const checkFields = pairs => {
    const bad = [];
    pairs.forEach(([el, ok, msg]) => {
      const f = el.closest('.field');
      f.classList.remove('is-invalid');
      if (!ok(el.value)) { void f.offsetWidth; f.classList.add('is-invalid'); bad.push([el, msg]); }
    });
    return bad;
  };

  /* Formulario del hero → bloque de citas */
  $$('[data-hero-form]').forEach(form => {
    const err = $('.form__error', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = form.elements.nombre, t = form.elements.telefono;
      const bad = checkFields([[n, nameOk, 'tu nombre'], [t, phoneOk, 'un teléfono válido']]);
      if (bad.length) {
        err.textContent = `Indica ${bad.map(b => b[1]).join(' y ')}.`;
        err.hidden = false;
        bad[0][0].focus();
        return;
      }
      err.hidden = true;
      field('nombre').value = n.value.trim();
      field('telefono').value = t.value.trim();
      setService(form.elements.servicio.value);
      $$('.field', block(1)).forEach(f => { if (f.querySelector('input')) f.classList.add('is-valid'); });
      save();
      refresh();
      $$('.qform__steps li', form).forEach((li, i) => li.classList.toggle('is-current', i <= 1));

      scrollToEl($('#citas'));
      const b2 = block(2);
      b2.classList.remove('is-flash');
      void b2.offsetWidth;
      b2.classList.add('is-flash');
      setTimeout(() => {
        const first = $('input[name="dia"]', cform);
        if (first) first.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 700);
    });
  });

  /* Envío por WhatsApp */
  const err = $('.form__error', cform);
  const done = $('.cform__done', cform);
  const openWA = url => {
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  };
  cform.addEventListener('submit', e => {
    e.preventDefault();
    const n = field('nombre'), t = field('telefono');
    const bad = checkFields([[n, nameOk, 'tu nombre'], [t, phoneOk, 'un teléfono válido']]);
    const problems = bad.map(b => b[1]);
    const dia = $('[name="dia"]:checked', cform);
    const franja = $('[name="franja"]:checked', cform);
    if (!dia) problems.push('el día de la visita');
    if (!franja) problems.push('la franja horaria');
    if (!field('privacidad').checked) problems.push('aceptar el uso de tus datos');
    if (problems.length) {
      err.textContent = `Falta: ${problems.join(', ')}.`;
      err.hidden = false;
      const first = bad.length ? bad[0][0]
        : !dia ? $('input[name="dia"]', cform)
        : !franja ? $('input[name="franja"]', cform)
        : field('privacidad');
      first.focus();
      return;
    }
    err.hidden = true;

    const lines = [
      'Hola, quiero pedir *cita para visita y presupuesto*.',
      '',
      `*Nombre:* ${n.value.trim()}`,
      `*Teléfono:* ${t.value.trim()}`,
      `*Servicio:* ${field('servicio').value}`,
      `*Día preferido:* ${dia.value}`,
      `*Franja:* ${franja.value}`
    ];
    const zona = field('zona').value.trim();
    const msg = field('mensaje').value.trim();
    if (zona) lines.push(`*Dirección/zona:* ${zona}`);
    if (msg) lines.push(`*Detalles:* ${msg}`);

    const url = `https://wa.me/${cform.dataset.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
    openWA(url);
    $('[data-wa-retry]', done).href = url;
    done.hidden = false;
    $$('.qform__steps li').forEach(li => li.classList.add('is-current'));
  });
})();
