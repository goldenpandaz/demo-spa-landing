/* ============================================================
   ANIMACIONES — GSAP 3.12.5 + ScrollTrigger (spa: lento y fluido)
   Interruptor: pon false para desactivar todo (la página queda
   estática y completa).
   Reglas: el estado oculto lo pone GSAP en línea (nunca el CSS);
   si GSAP no cargó, hay prefers-reduced-motion o algo falla, todo
   se deshace y la página se ve completa. Funciona abriendo
   index.html con doble clic (file://): script clásico, sin fetch.
   ============================================================ */
const ANIMACIONES_ACTIVAS = true;

(function () {
  'use strict';
  if (!ANIMACIONES_ACTIVAS) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // main.js inyecta navbar/footer en DOMContentLoaded. Un script con defer corre ANTES de ese evento,
  // así que si el navbar aún no existe esperamos: este listener se registra después del de main.js.
  if (document.getElementById('navbar')) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });

  function start() {
    if (!window.gsap || !window.ScrollTrigger) return;          // CDN caído: sin animaciones

    const root = document.documentElement;
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    const conn = navigator.connection || {};
    const lowEnd = !!conn.saveData ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    const lite = mobile || lowEnd;               // sin parallax pesado ni desenfoque
    const D = mobile ? 0.7 : 1;                  // duraciones más cortas en celular

    const $  = (s, c) => (c || document).querySelector(s);
    const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
    const touched = new Set();                   // elementos animados, para restaurar
    const splits = [];                           // [elemento, htmlOriginal]
    const created = [];                          // nodos creados por este script
    const cleanups = [];                         // listeners a quitar
    const CLEAR = 'transform,opacity,willChange,filter,visibility,translate,scale';

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* Revela elementos una sola vez al entrar en pantalla (desde -> hasta).
       will-change solo mientras anima. */
    function reveal(targets, from, to, trigger, opts) {
      const els = gsap.utils.toArray(targets);
      if (!els.length) return null;
      opts = opts || {};
      els.forEach(e => touched.add(e));
      return gsap.fromTo(els, from, Object.assign({
        duration: 1.2 * D, ease: 'power3.out', overwrite: 'auto'
      }, to, {
        scrollTrigger: { trigger: trigger || els[0], start: opts.start || 'top 88%', once: true },
        onStart() { els.forEach(e => { e.style.willChange = 'transform, opacity'; }); },
        onComplete() { gsap.set(els, { clearProps: CLEAR }); }
      }));
    }

    /* Separa un título en palabras (conserva spans internos, p. ej. <span>para ti</span>) */
    function splitWords(el) {
      splits.push([el, el.innerHTML]);
      const words = [];
      (function walk(node) {
        Array.from(node.childNodes).forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              const w = document.createElement('span');
              w.className = 'sw';
              w.textContent = part;
              frag.appendChild(w);
              words.push(w);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      })(el);
      return words;
    }

    const wordFrom = () => lite ? { y: 22, opacity: 0 } : { y: 34, opacity: 0, filter: 'blur(7px)' };
    const wordTo = () => lite ? { y: 0, opacity: 1 } : { y: 0, opacity: 1, filter: 'blur(0px)' };

    function init() {
      root.classList.add('anim-on');

      /* ---------- Barra de progreso ---------- */
      const bar = document.createElement('div');
      bar.className = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
      created.push(bar);
      gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.25 } });

      /* ---------- Navegación: se oculta al bajar, reaparece al subir ---------- */
      const nav = $('#navbar');
      if (nav) {
        const links = $('#navbar-links');
        let lastY = window.scrollY, tick = false;
        const onScroll = () => {
          if (tick) return;
          tick = true;
          requestAnimationFrame(() => {
            tick = false;
            const y = window.scrollY, dy = y - lastY;
            const open = links && links.classList.contains('is-open');
            if (open || y < 160 || dy < -4) nav.classList.remove('is-hidden');
            else if (dy > 4) nav.classList.add('is-hidden');
            if (Math.abs(dy) > 4) lastY = y;
          });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        cleanups.push(() => window.removeEventListener('scroll', onScroll));
        const show = () => nav.classList.remove('is-hidden');
        nav.addEventListener('focusin', show);
        cleanups.push(() => nav.removeEventListener('focusin', show), () => nav.classList.remove('is-hidden'));
      }

      /* ---------- Hero ---------- */
      const hero = $('#inicio');
      if (hero) {
        const h1 = $('h1', hero);
        const words = h1 ? splitWords(h1) : [];
        const bg = $('.hero__bg', hero);
        const parts = [$('.badge', hero), $('.hero__divider', hero), $('.hero__inner > p', hero), $$('.hero__actions .btn', hero), $('.rings', hero), $$('.deco', hero)]
          .flat().filter(Boolean);
        [h1, bg].concat(words, parts).forEach(e => e && touched.add(e));

        gsap.set(words, wordFrom());
        gsap.set([$('.badge', hero), $('.hero__inner > p', hero)].filter(Boolean), { opacity: 0, y: 18 });
        gsap.set($$('.hero__actions .btn', hero), { opacity: 0, y: 22 });
        gsap.set($('.hero__divider', hero), { scaleX: 0, opacity: 0 });
        gsap.set($('.rings', hero), { opacity: 0 });
        gsap.set($$('.deco', hero), { opacity: 0 });
        if (bg) gsap.set(bg, { scale: 1.12 });

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.to($('.rings', hero), { opacity: 1, duration: 2.4 * D, ease: 'power2.out' }, 0)
          .to(bg, { scale: 1, duration: 3 * D, ease: 'power2.out' }, 0)
          .to($('.badge', hero), { opacity: 1, y: 0, duration: 1 * D }, 0.2)
          .to($('.hero__divider', hero), { scaleX: 1, opacity: 1, duration: 1.1 * D }, 0.45)
          .to(words, Object.assign({ duration: 1.5 * D, stagger: 0.16 * D }, wordTo()), 0.55)
          .to($('.hero__inner > p', hero), { opacity: 1, y: 0, duration: 1.2 * D }, '-=0.7')
          .to($$('.hero__actions .btn', hero), { opacity: 1, y: 0, duration: 1 * D, stagger: 0.14 }, '-=0.8')
          .to($$('.deco', hero), { opacity: 1, duration: 2 * D, stagger: 0.3 }, '-=1')
          .eventCallback('onComplete', () => {
            gsap.set([bg].concat(parts).filter(Boolean), { clearProps: 'opacity,transform,willChange,visibility' });
            // el parallax se arma después de limpiar la entrada, para no pisarse
            hero.dispatchEvent(new Event('fx-hero-ready'));
          });

        /* Parallax suave solo en pantallas grandes */
        if (!lite && bg) {
          const par = () => {
            gsap.to(bg, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
            $$('.deco', hero).forEach((d, i) => gsap.to(d, { y: (i + 1) * -50, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.2 } }));
            gsap.to($('.hero__inner', hero), { y: -40, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: hero, start: '55% top', end: 'bottom top', scrub: true } });
          };
          let armed = false;
          const arm = () => { if (!armed) { armed = true; par(); } };
          hero.addEventListener('fx-hero-ready', arm, { once: true });
          setTimeout(arm, 4500 * D);   // red de seguridad si la timeline se interrumpe
        }
      }

      /* ---------- Encabezados de sección ---------- */
      $$('.section-heading, .cta-banner__inner').forEach(h => {
        const orn = $('.ornament', h);
        if (orn) {
          const [l1, l2] = $$('.ornament__line', orn);
          reveal(l1, { scaleX: 0, opacity: 0, transformOrigin: '100% 50%' }, { scaleX: 1, opacity: 1, duration: 1.4 * D, ease: 'power2.out' }, h);
          reveal(l2, { scaleX: 0, opacity: 0, transformOrigin: '0% 50%' }, { scaleX: 1, opacity: 1, duration: 1.4 * D, ease: 'power2.out' }, h);
          reveal($$('.ornament__icon', orn), { scale: 0.2, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.1 * D, stagger: 0.2, ease: 'back.out(1.8)' }, h);
          reveal($('.eyebrow', orn), { opacity: 0, y: 10 }, { opacity: 1, y: 0, delay: 0.15 }, h);
        }
        const t = $('h2', h);
        if (t) {
          const w = splitWords(t);
          w.forEach(e => touched.add(e));
          reveal(w, wordFrom(), Object.assign({ duration: 1.3 * D, stagger: 0.09, delay: 0.2 }, wordTo()), h);
        }
        reveal($$('p, .btn', h), { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.15, delay: 0.5 }, h);
      });

      /* ---------- Paquetes: entrada lateral + profundidad ---------- */
      $$('.package').forEach(p => {
        const rev = p.classList.contains('package--reverse');
        const x = mobile ? 0 : (rev ? 50 : -50);
        reveal($('.package__media', p), { opacity: 0, x, y: 36, scale: 0.97 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.5 * D }, p, { start: 'top 82%' });
        reveal($$('.package__content > *', p), { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.14, duration: 1.1 * D, delay: 0.25 }, p, { start: 'top 82%' });
        const img = $('.package__media img', p);
        if (img && !lite) {
          touched.add(img);
          gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
        }
      });

      /* ---------- Servicios a la carta ---------- */
      reveal($$('.services-strip__item'), { opacity: 0, y: 26, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, stagger: 0.12, duration: 1 * D, ease: 'back.out(1.4)' }, $('.services-strip'));

      /* ---------- Galería: aparición escalonada + profundidad ---------- */
      const gal = $('.gallery');
      if (gal) {
        reveal($$('.gallery__item', gal), { opacity: 0, y: 60, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, stagger: 0.16, duration: 1.4 * D }, gal, { start: 'top 82%' });
        if (!lite) {
          $$('.gallery__item img', gal).forEach((img, i) => {
            touched.add(img);
            const amt = [8, 5, 7, 6, 4][i % 5];
            gsap.fromTo(img, { yPercent: -amt, scale: 1.16 }, { yPercent: amt, scale: 1.16, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
          });
        }
      }

      /* ---------- Beneficios y testimonios ---------- */
      $$('#beneficios .cards-grid').forEach(g => {
        reveal($$('.card', g), { opacity: 0, y: 50 }, { opacity: 1, y: 0, stagger: 0.18, duration: 1.2 * D }, g, { start: 'top 85%' });
        reveal($$('.card__icon', g), { scale: 0.4, rotation: -25, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, stagger: 0.18, duration: 1.1 * D, delay: 0.35, ease: 'back.out(1.8)' }, g, { start: 'top 85%' });
      });
      $$('#testimonios .cards-grid').forEach(g => {
        reveal($$('.card', g), { opacity: 0, y: 34, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, stagger: 0.28, duration: 1.7 * D, ease: 'power2.out' }, g, { start: 'top 85%' });
      });

      /* ---------- Hojas decorativas con parallax lento (solo escritorio) ---------- */
      if (!lite) {
        $$('.deco').filter(d => !d.closest('#inicio')).forEach((d, i) => {
          touched.add(d);
          gsap.fromTo(d, { y: 70 * (i % 2 ? 1 : -1) }, { y: -70 * (i % 2 ? 1 : -1), ease: 'none', scrollTrigger: { trigger: d.parentNode, start: 'top bottom', end: 'bottom top', scrub: 2 } });
        });
        $$('.cta-banner .rings').forEach(r => { touched.add(r); gsap.fromTo(r, { scale: 0.85 }, { scale: 1.12, ease: 'none', scrollTrigger: { trigger: r.parentNode, start: 'top bottom', end: 'bottom top', scrub: 1.5 } }); });
      }

      /* ---------- Contacto y pie ---------- */
      const c = $('.contact');
      if (c) {
        const kids = c.children;
        reveal(kids[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.3 * D }, c, { start: 'top 85%' });
        reveal(kids[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.3 * D, delay: 0.2 }, c, { start: 'top 85%' });
      }
      const foot = $('.footer__inner');
      if (foot) reveal($$('.footer__inner > *'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.14, duration: 1.1 * D }, foot, { start: 'top 95%' });

      /* ---------- Botón flotante de WhatsApp: entra con el hero (el pulso es CSS) ---------- */
      const fab = $('.whatsapp-fab');
      if (fab) reveal(fab, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 1 * D, delay: 1.2, ease: 'back.out(2)' }, document.body, { start: 'top top' });

      /* ---------- Recalcular cuando cambian imágenes/fuentes ---------- */
      let rt = 0;
      const queue = ms => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), ms || 150); };
      let lastW = innerWidth;
      const onSize = () => { if (innerWidth !== lastW) { lastW = innerWidth; queue(250); } };
      window.addEventListener('resize', onSize, { passive: true });
      cleanups.push(() => window.removeEventListener('resize', onSize));
      if (document.readyState === 'complete') queue(100);
      else window.addEventListener('load', () => queue(100), { once: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => queue(50));
      $$('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => queue(200), { once: true }); });
    }

    /* Deshace todo: la página vuelve a verse completa y estática */
    function undo(err) {
      try { cleanups.forEach(f => f()); } catch (e) { /* ignora */ }
      root.classList.remove('anim-on');
      try { ScrollTrigger.getAll().forEach(t => t.kill()); gsap.globalTimeline.clear(); } catch (e) { /* ignora */ }
      splits.forEach(s => { s[0].innerHTML = s[1]; });
      touched.forEach(e => { if (e.isConnected) { try { gsap.set(e, { clearProps: CLEAR + ',scaleX,scaleY,rotation' }); } catch (x) { /* ignora */ } e.style.cssText = ''; } });
      created.forEach(n => n.remove());
      console.warn('[animaciones] desactivadas por error:', err);
    }

    try { init(); } catch (err) { undo(err); }
  }
})();
