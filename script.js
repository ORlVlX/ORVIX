/* ==========================================================================
   ORVIX — script.js
   JavaScript nativo, sin dependencias. Toda la lógica del sitio parte de
   ORVIX_CONFIG: precios, promoción, WhatsApp, servicio futuro y condiciones.
   ========================================================================== */
(function () {
  'use strict';

  /* 1. Configuración única ------------------------------------------------ */
  var ORVIX_CONFIG = Object.freeze({
    brand: 'ORVIX',
    slogan: 'We build digital growth.',
    currency: 'S/',
    prices: Object.freeze({
      landing: Object.freeze({
        key: 'landing',
        name: 'Landing Page',
        quoteName: 'Landing Page',
        intro: 'Estoy interesado/a en contratar una Landing Page.',
        regular: 1100,
        promo: 999,
        delivery: '5 a 7 días hábiles',
        totalNote: 'Incluye dominio .pe durante el primer año.',
        fineprint: 'El dominio .pe está incluido durante el primer año. La renovación desde el segundo año corresponde al cliente.'
      }),
      shopify: Object.freeze({
        key: 'shopify',
        name: 'Tienda Online Shopify',
        quoteName: 'Tienda Online Shopify',
        intro: 'Estoy interesado/a en contratar una Tienda Online con Shopify.',
        regular: 2811,
        promo: 1811,
        delivery: '10 a 15 días hábiles',
        totalNote: 'No incluye la suscripción de Shopify ni costos de terceros.',
        fineprint: 'El dominio .pe está incluido durante el primer año. La suscripción de Shopify y los costos de terceros no están incluidos; la renovación del dominio desde el segundo año corresponde al cliente.'
      })
    }),
    promo: Object.freeze({
      endIso: '2027-01-10T23:59:59-05:00',
      endLabel: '10 de enero de 2027'
    }),
    whatsapp: Object.freeze({
      number: '51947889627',
      display: '+51 947 889 627'
    }),
    social: Object.freeze({
      tiktok: ''
    }),
    future: Object.freeze({
      name: 'Videos publicitarios',
      price: '2 videos publicitarios por S/150.',
      unlockClients: 20,
      condition: 'Este servicio se desbloqueará cuando ORVIX alcance sus primeros 20 clientes.'
    }),
    limits: Object.freeze({
      productsMin: 1,
      productsMax: 500,
      contactDescriptionMin: 12
    })
  });

  /* 2. Utilidades generales ----------------------------------------------- */
  var $ = function (selector, scope) { return (scope || document).querySelector(selector); };
  var $$ = function (selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); };
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function prefersReducedMotion() { return !!(reduceMotionQuery && reduceMotionQuery.matches); }

  function formatPrice(value) {
    return ORVIX_CONFIG.currency + Number(value).toLocaleString('en-US');
  }

  function formatNumber(value) {
    return Number(value).toLocaleString('en-US');
  }

  function cleanText(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function cleanMultiline(value) {
    return String(value == null ? '' : value)
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(function (line) { return line.replace(/[ \t]+/g, ' ').trim(); })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function isPromoActive() {
    var end = Date.parse(ORVIX_CONFIG.promo.endIso);
    return Number.isFinite(end) && Date.now() <= end;
  }

  function getQuote(serviceKey) {
    var service = ORVIX_CONFIG.prices[serviceKey];
    if (!service) return null;
    var active = isPromoActive();
    var finalPrice = active ? service.promo : service.regular;
    return {
      service: service,
      promoActive: active,
      regular: service.regular,
      promo: service.promo,
      final: finalPrice,
      savings: Math.max(0, service.regular - finalPrice)
    };
  }

  function buildWhatsAppUrl(text) {
    var base = 'https://wa.me/' + ORVIX_CONFIG.whatsapp.number;
    if (text == null || text === '') return base;
    return base + '?text=' + encodeURIComponent(text);
  }

  function isSafeHttpUrl(value) {
    if (typeof value !== 'string') return false;
    try {
      var url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (error) {
      return false;
    }
  }

  function slugify(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'proyecto';
  }

  function pad2(number) { return String(number).padStart(2, '0'); }

  function localIsoDate(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function formatLongDate(isoDate) {
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
    if (!parts) return isoDate || '';
    var date = new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
    try {
      return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
    } catch (error) {
      return parts[3] + '/' + parts[2] + '/' + parts[1];
    }
  }

  /* 3. Notificaciones accesibles (toasts) --------------------------------- */
  var toastRegion = document.getElementById('toast-region');
  function showToast(message, variant) {
    if (!toastRegion) return;
    var type = variant === 'error' ? 'error' : 'success';
    while (toastRegion.children.length >= 3) {
      toastRegion.removeChild(toastRegion.firstElementChild);
    }
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    var iconWrap = document.createElement('span');
    iconWrap.className = 'toast__icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', type === 'error' ? '#i-info' : '#i-check');
    svg.appendChild(use);
    iconWrap.appendChild(svg);
    var text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(iconWrap);
    toast.appendChild(text);
    toastRegion.appendChild(toast);
    window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, 3600);
  }

  /* 4. Copiar al portapapeles con alternativas ---------------------------- */
  var copyTimers = new WeakMap();

  function resetCopyButtonLater(button, labelEl, defaultLabel) {
    if (!button || !labelEl) return;
    var existing = copyTimers.get(button);
    if (existing) window.clearTimeout(existing);
    button.classList.add('is-copied');
    labelEl.textContent = '¡Mensaje copiado!';
    var timer = window.setTimeout(function () {
      button.classList.remove('is-copied');
      labelEl.textContent = defaultLabel;
      copyTimers.delete(button);
    }, 2400);
    copyTimers.set(button, timer);
  }

  async function writeToClipboard(text) {
    var copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (error) {
        copied = false;
      }
    }
    if (!copied) {
      var helper = null;
      var previousFocus = document.activeElement;
      try {
        helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.setAttribute('aria-hidden', 'true');
        helper.style.cssText = 'position:fixed;top:0;left:-9999px;width:1px;height:1px;opacity:0;';
        document.body.appendChild(helper);
        helper.focus({ preventScroll: true });
        helper.select();
        helper.setSelectionRange(0, helper.value.length);
        copied = document.execCommand('copy') === true;
      } catch (error) {
        copied = false;
      }
      if (helper && helper.parentNode) helper.parentNode.removeChild(helper);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus({ preventScroll: true }); } catch (error) {}
      }
    }
    return copied;
  }

  async function copyWithFeedback(options) {
    var text = options.text;
    var button = options.button;
    var labelEl = options.labelEl;
    var defaultLabel = options.defaultLabel || 'Copiar mensaje';
    var statusEl = options.statusEl;
    var fallbackEl = options.fallbackEl;
    var fallbackTextEl = options.fallbackTextEl;

    if (!text) {
      showToast('Primero genera tu mensaje para poder copiarlo.', 'error');
      return false;
    }

    var ok = await writeToClipboard(text);
    if (ok) {
      if (fallbackEl) fallbackEl.hidden = true;
      resetCopyButtonLater(button, labelEl, defaultLabel);
      if (statusEl) statusEl.textContent = 'Mensaje copiado al portapapeles. Consérvalo con sus saltos de línea.';
      showToast('Mensaje copiado. Ya puedes pegarlo en WhatsApp.', 'success');
      return true;
    }

    if (fallbackEl && fallbackTextEl) {
      fallbackTextEl.value = text;
      fallbackEl.hidden = false;
      fallbackTextEl.focus({ preventScroll: false });
      fallbackTextEl.select();
      try { fallbackTextEl.setSelectionRange(0, fallbackTextEl.value.length); } catch (error) {}
    }
    if (statusEl) statusEl.textContent = 'No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.';
    showToast('No pudimos copiar automáticamente. Copia el texto manualmente.', 'error');
    return false;
  }

  /* 5. Tema claro / oscuro ------------------------------------------------ */
  var THEME_KEY = 'orvix-theme';
  var themeToggle = document.getElementById('theme-toggle');
  var themeColorMeta = document.getElementById('theme-color-meta');

  function applyTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    if (themeToggle) {
      var label = next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
      themeToggle.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
    }
    if (themeColorMeta) themeColorMeta.setAttribute('content', next === 'light' ? '#F6F6F3' : '#080808');
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (error) {}
    }
  }

  function initTheme() {
    var current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(current, false);
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next, true);
      });
    }
    window.addEventListener('storage', function (event) {
      if (event.key === THEME_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
        applyTheme(event.newValue, false);
      }
    });
  }

  /* 6. Hidratación de contenido desde la configuración -------------------- */
  function hydrateStaticContent() {
    var promoActive = isPromoActive();
    var endLabel = ORVIX_CONFIG.promo.endLabel;

    $$('[data-promo-end-label]').forEach(function (el) { el.textContent = endLabel; });

    $$('[data-price]').forEach(function (el) {
      var key = el.dataset.price;
      var type = el.dataset.priceType;
      var quote = getQuote(key);
      if (!quote) return;
      if (type === 'regular') {
        el.textContent = formatPrice(quote.regular);
      } else if (type === 'promo') {
        el.textContent = formatPrice(quote.promoActive ? quote.promo : quote.regular);
      } else if (type === 'savings') {
        el.textContent = formatPrice(quote.regular - quote.promo);
      } else if (type === 'savings-label') {
        el.textContent = 'Ahorras ' + formatPrice(quote.regular - quote.promo);
      }
    });

    $$('[data-promo-label]').forEach(function (el) {
      el.textContent = promoActive ? 'Precio promocional' : 'Precio vigente';
    });

    $$('.promo-banner').forEach(function (el) { el.hidden = !promoActive; });
    $$('[data-savings-wrap]').forEach(function (el) { el.hidden = !promoActive; });
    $$('.price-card__regular').forEach(function (el) { el.hidden = !promoActive; });
    $$('.service-option__prices s').forEach(function (el) { el.hidden = !promoActive; });
    $$('.service-option__tag').forEach(function (el) { el.hidden = !promoActive; });

    $$('[data-service-price]').forEach(function (el) {
      var quote = getQuote(el.dataset.servicePrice);
      if (!quote) return;
      el.textContent = quote.promoActive ? 'Promo ' + formatPrice(quote.promo) : formatPrice(quote.regular);
    });

    $$('[data-wa-link]').forEach(function (link) { link.href = buildWhatsAppUrl(''); });
    $$('[data-wa-display]').forEach(function (el) { el.textContent = ORVIX_CONFIG.whatsapp.display; });

    $$('[data-future="condition"]').forEach(function (el) { el.textContent = ORVIX_CONFIG.future.condition; });
    $$('[data-future="price"]').forEach(function (el) { el.textContent = ORVIX_CONFIG.future.price; });

    var tiktokLinks = $$('[data-social="tiktok"]');
    tiktokLinks.forEach(function (link) {
      if (isSafeHttpUrl(ORVIX_CONFIG.social.tiktok)) {
        link.href = ORVIX_CONFIG.social.tiktok;
        link.hidden = false;
      } else {
        link.hidden = true;
        link.removeAttribute('href');
      }
    });

    if (!promoActive) {
      var expiredFaq = {
        'faq-a1': 'El precio regular es <strong>' + formatPrice(ORVIX_CONFIG.prices.landing.regular) + '</strong>. Incluye dominio .pe durante el primer año, diseño personalizado, WhatsApp, SEO básico y adaptación a celulares. Puedes confirmar el monto en el cotizador.',
        'faq-a2': 'El precio regular es <strong>' + formatPrice(ORVIX_CONFIG.prices.shopify.regular) + '</strong>. Incluye dominio .pe el primer año, configuración de Shopify, diseño responsive y la carga inicial de hasta 20 productos. La suscripción de Shopify no está incluida.'
      };
      Object.keys(expiredFaq).forEach(function (id) {
        var answer = document.getElementById(id);
        if (answer) answer.innerHTML = '<p>' + expiredFaq[id] + '</p>';
      });
    }
  }

  /* 7. Cabecera, progreso, navegación activa y desplazamiento ------------ */
  var header = document.getElementById('site-header');
  var progressBar = document.getElementById('scroll-progress-bar');
  var backToTopButton = document.getElementById('back-to-top');
  var navSections = ['inicio', 'servicios', 'proceso', 'precios', 'faq', 'contacto']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function headerHeight() {
    return header ? header.offsetHeight : 0;
  }

  function focusWithoutScroll(element) {
    if (!element) return;
    if (!element.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(element.tagName)) {
      element.setAttribute('tabindex', '-1');
    }
    try { element.focus({ preventScroll: true }); } catch (error) { element.focus(); }
  }

  function scrollToElement(element, options) {
    if (!element) return;
    var settings = options || {};
    var top = element.getBoundingClientRect().top + window.pageYOffset - headerHeight() - 16;
    if (element.id === 'inicio') top = 0;
    window.scrollTo({
      top: Math.max(0, Math.round(top)),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
    if (settings.focus !== false) focusWithoutScroll(element);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function updateActiveNav() {
    var probe = window.pageYOffset + headerHeight() + window.innerHeight * 0.32;
    var activeId = navSections.length ? navSections[0].id : 'inicio';
    navSections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.pageYOffset;
      if (top <= probe) activeId = section.id;
    });
    $$('[data-nav]').forEach(function (link) {
      var isActive = link.dataset.nav === activeId;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function updateScrollUI() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    if (backToTopButton) backToTopButton.hidden = y < 640;
    updateActiveNav();
  }

  var scrollTicking = false;
  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateScrollUI();
    });
  }

  /* 8. Menú móvil accesible ----------------------------------------------- */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var menuOpen = false;
  var lastFocusedBeforeMenu = null;
  var MENU_BREAKPOINT = 1180;

  function isElementVisible(element) {
    return !!(element && element.getClientRects().length > 0 && window.getComputedStyle(element).visibility !== 'hidden');
  }

  function getMenuFocusable() {
    var scope = [header, mobileMenu].filter(Boolean);
    var selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    var list = [];
    scope.forEach(function (root) {
      $$(selector, root).forEach(function (element) {
        if (element.closest('[hidden]')) return;
        if (!isElementVisible(element)) return;
        if (!list.includes(element)) list.push(element);
      });
    });
    return list;
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle || menuOpen) return;
    menuOpen = true;
    lastFocusedBeforeMenu = document.activeElement;
    mobileMenu.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Cerrar menú');
    document.body.classList.add('menu-open');
    var scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
    window.requestAnimationFrame(function () {
      var firstLink = $('.mobile-link', mobileMenu);
      if (firstLink) firstLink.focus();
    });
  }

  function closeMenu(returnFocus) {
    if (!mobileMenu || !menuToggle || !menuOpen) return;
    menuOpen = false;
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('menu-open');
    document.body.style.paddingRight = '';
    if (returnFocus) {
      var target = lastFocusedBeforeMenu && isElementVisible(lastFocusedBeforeMenu) ? lastFocusedBeforeMenu : menuToggle;
      target.focus();
    }
  }

  function onDocumentKeydown(event) {
    if (!menuOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== 'Tab') return;
    var focusable = getMenuFocusable();
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    var active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !focusable.includes(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !focusable.includes(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  function initMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.addEventListener('click', function () {
      if (menuOpen) closeMenu(true);
      else openMenu();
    });
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('click', function (event) {
      if (!menuOpen) return;
      if (mobileMenu.contains(event.target) || (header && header.contains(event.target))) return;
      closeMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > MENU_BREAKPOINT && menuOpen) closeMenu(false);
      requestScrollUpdate();
    });
  }

  /* 9. Enlaces internos --------------------------------------------------- */
  function initAnchors() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a[href]') : null;
      if (!link) return;
      if (link.hasAttribute('data-select-service')) return;
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#' || href === '#') return;
      var id;
      try { id = decodeURIComponent(href.slice(1)); } catch (error) { id = href.slice(1); }
      var target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      var menuWasOpen = menuOpen;
      if (menuWasOpen) closeMenu(false);
      var go = function () {
        scrollToElement(target);
        if (window.history && typeof window.history.pushState === 'function') {
          try { window.history.pushState(null, '', '#' + id); } catch (error) {}
        }
      };
      if (menuWasOpen) window.requestAnimationFrame(go);
      else go();
    });

    window.addEventListener('popstate', function () {
      var id = window.location.hash ? window.location.hash.slice(1) : '';
      if (!id) return;
      var target = document.getElementById(decodeURIComponent(id));
      if (target) scrollToElement(target, { focus: false });
    });
  }

  function initBackToTop() {
    $$('[data-back-to-top]').forEach(function (button) {
      button.addEventListener('click', scrollToTop);
    });
    if (backToTopButton) backToTopButton.addEventListener('click', scrollToTop);
  }

  /* 10. Animaciones de entrada -------------------------------------------- */
  function initReveal() {
    var elements = $$('.reveal');
    if (!elements.length) return;
    var showAll = function () {
      elements.forEach(function (element) { element.classList.add('is-visible'); });
    };
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    elements.forEach(function (element) { observer.observe(element); });
    if (reduceMotionQuery && typeof reduceMotionQuery.addEventListener === 'function') {
      reduceMotionQuery.addEventListener('change', function (event) {
        if (event.matches) {
          observer.disconnect();
          showAll();
        }
      });
    }
  }

  /* 11. Proceso interactivo (4 etapas) ------------------------------------ */
  function initProcess() {
    var widget = $('[data-process]');
    if (!widget) return;
    var tabs = $$('.process-step', widget);
    var panels = $$('.process-panel', widget);
    var railFill = $('#process-rail-fill', widget);
    if (!tabs.length || !panels.length) return;

    function activate(index, moveFocus) {
      var safeIndex = Math.max(0, Math.min(tabs.length - 1, index));
      tabs.forEach(function (tab, i) {
        var active = i === safeIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (panel, i) {
        var active = i === safeIndex;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
      if (railFill) railFill.style.width = ((safeIndex + 1) / tabs.length * 100) + '%';
      if (moveFocus) tabs[safeIndex].focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { activate(index, false); });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(next, true);
      });
    });

    activate(0, false);
  }

  /* 12. Preguntas frecuentes (acordeón) + datos estructurados ------------ */
  function initFaq() {
    var questions = $$('.faq-question');
    if (!questions.length) return;

    function setItem(button, open) {
      var answer = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (answer) answer.hidden = !open;
      var item = button.closest('.faq-item');
      if (item) item.classList.toggle('is-open', open);
    }

    questions.forEach(function (button, index) {
      button.addEventListener('click', function () {
        var isOpen = button.getAttribute('aria-expanded') === 'true';
        questions.forEach(function (other) {
          if (other !== button) setItem(other, false);
        });
        setItem(button, !isOpen);
      });
      button.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowDown') next = (index + 1) % questions.length;
        else if (event.key === 'ArrowUp') next = (index - 1 + questions.length) % questions.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = questions.length - 1;
        if (next === null) return;
        event.preventDefault();
        questions[next].focus();
      });
    });

    var faqList = $('[data-faq]');
    if (faqList) {
      var items = questions.map(function (button) {
        var answer = document.getElementById(button.getAttribute('aria-controls'));
        var questionTextEl = $('.faq-question__text', button);
        return {
          '@type': 'Question',
          name: questionTextEl ? questionTextEl.textContent.trim() : button.textContent.trim(),
          acceptedAnswer: { '@type': 'Answer', text: answer ? answer.textContent.trim() : '' }
        };
      });
      var ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items };
      try {
        var script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(ld).replace(/</g, '\\u003c');
        document.head.appendChild(script);
      } catch (error) {}
    }
  }

  /* 13. Cotizador + mensaje de WhatsApp ----------------------------------- */
  function initCalculator() {
    var form = document.getElementById('quote-form');
    var calcSection = document.getElementById('cotizador');
    if (!form || !calcSection) return;

    var radios = $$('input[name="calc-service"]', form);
    var cards = $$('.service-option', form);
    var nameEl = $('[data-calc-field="name"]', form);
    var businessEl = $('[data-calc-field="business"]', form);
    var typeEl = $('[data-calc-field="type"]', form);
    var productsEl = $('[data-calc-field="products"]', form);
    var productsField = document.getElementById('calc-products-field');
    var productsError = document.getElementById('calc-products-error');
    var descriptionEl = $('[data-calc-field="description"]', form);
    var extrasEl = $('[data-calc-field="extras"]', form);
    var descriptionCount = document.getElementById('calc-description-count');
    var extrasCount = document.getElementById('calc-extras-count');

    var quoteEmpty = document.getElementById('quote-empty');
    var quoteContent = document.getElementById('quote-content');
    var quoteStatus = document.getElementById('quote-status');
    var quoteStatusText = document.getElementById('quote-status-text');
    var quoteTitle = document.getElementById('quote-title');
    var quoteServiceName = document.getElementById('quote-service-name');
    var quoteServiceDelivery = document.getElementById('quote-service-delivery');
    var quoteServiceBadge = document.getElementById('quote-service-badge');
    var quoteIconLanding = document.getElementById('quote-icon-landing');
    var quoteIconShopify = document.getElementById('quote-icon-shopify');
    var quoteRowService = document.getElementById('quote-row-service');
    var quoteRegular = document.getElementById('quote-regular');
    var quotePromoLabel = document.getElementById('quote-promo-label');
    var quotePromo = document.getElementById('quote-promo');
    var quoteSavingsRow = document.getElementById('quote-savings-row');
    var quoteSavings = document.getElementById('quote-savings');
    var quoteProjectList = document.getElementById('quote-project-list');
    var quoteProjectEmpty = document.getElementById('quote-project-empty');
    var quoteTotal = document.getElementById('quote-total');
    var quoteTotalNote = document.getElementById('quote-total-note');
    var quoteFineprint = document.getElementById('quote-fineprint');
    var resetButton = document.getElementById('calc-reset');

    var requestPanel = document.getElementById('solicitud');
    var requestTitle = document.getElementById('request-title');
    var waMessage = document.getElementById('wa-message');
    var waLink = document.getElementById('wa-link');
    var copyButton = document.getElementById('copy-message');
    var copyLabel = document.getElementById('copy-message-label');
    var copyStatus = document.getElementById('copy-status');
    var copyFallback = document.getElementById('copy-fallback');
    var copyFallbackText = document.getElementById('copy-fallback-text');
    var copyFallbackSelect = document.getElementById('copy-fallback-select');

    var state = { service: null, message: '' };

    function updateCounters() {
      if (descriptionCount && descriptionEl) descriptionCount.textContent = descriptionEl.value.length + '/400';
      if (extrasCount && extrasEl) extrasCount.textContent = extrasEl.value.length + '/300';
    }

    function readProducts() {
      var raw = productsEl ? productsEl.value.trim() : '';
      if (!raw) return { provided: false, valid: true, value: null };
      var isInteger = /^\d+$/.test(raw);
      var number = Number(raw);
      var valid = isInteger && number >= ORVIX_CONFIG.limits.productsMin && number <= ORVIX_CONFIG.limits.productsMax;
      return { provided: true, valid: valid, value: valid ? number : null };
    }

    function setProductsValidity(valid, showError) {
      if (!productsEl) return;
      if (valid) {
        productsEl.removeAttribute('aria-invalid');
        if (productsError) productsError.hidden = true;
      } else if (showError) {
        productsEl.setAttribute('aria-invalid', 'true');
        if (productsError) productsError.hidden = false;
      }
    }

    function readProject(serviceKey) {
      var project = {
        name: cleanText(nameEl ? nameEl.value : ''),
        business: cleanText(businessEl ? businessEl.value : ''),
        type: cleanText(typeEl ? typeEl.value : ''),
        description: cleanMultiline(descriptionEl ? descriptionEl.value : ''),
        extras: cleanMultiline(extrasEl ? extrasEl.value : ''),
        products: null,
        productsInvalid: false
      };
      if (serviceKey === 'shopify') {
        var productInfo = readProducts();
        project.products = productInfo.value;
        project.productsInvalid = productInfo.provided && !productInfo.valid;
      }
      return project;
    }

    function buildQuoteMessage(serviceKey, project) {
      var quote = getQuote(serviceKey);
      if (!quote) return '';
      var lines = [quote.service.intro, ''];
      lines.push('- Servicio: ' + quote.service.quoteName);
      if (project.name) lines.push('- Nombre: ' + project.name);
      if (project.business) lines.push('- Negocio: ' + project.business);
      if (project.type) lines.push('- Tipo de negocio: ' + project.type);
      if (serviceKey === 'shopify' && project.products !== null) {
        lines.push('- Productos iniciales: ' + formatNumber(project.products));
      }
      lines.push('- ' + (quote.promoActive ? 'Precio promocional: ' : 'Precio: ') + formatPrice(quote.final));
      if (project.description) {
        lines.push('', 'Descripción de mi proyecto:', project.description);
      }
      if (project.extras) {
        lines.push('', 'Necesidades adicionales:', project.extras);
      }
      lines.push('', 'Me gustaría recibir más información sobre el proceso de contratación y los siguientes pasos.', '', '¡Gracias!');
      return lines.join('\n');
    }

    function buildProjectRows(serviceKey, project) {
      var rows = [];
      if (project.name) rows.push(['Nombre', project.name, false]);
      if (project.business) rows.push(['Negocio', project.business, false]);
      if (project.type) rows.push(['Tipo', project.type, false]);
      if (serviceKey === 'shopify' && project.products !== null) {
        rows.push(['Productos', formatNumber(project.products), false]);
      }
      if (project.description) rows.push(['Descripción', project.description, true]);
      if (project.extras) rows.push(['Adicionales', project.extras, true]);
      return rows;
    }

    function renderProjectList(rows) {
      if (!quoteProjectList) return;
      while (quoteProjectList.firstChild) quoteProjectList.removeChild(quoteProjectList.firstChild);
      rows.forEach(function (row) {
        var wrapper = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = row[0];
        dd.textContent = row[1];
        if (row[2]) dd.className = 'quote-project__block';
        wrapper.appendChild(dt);
        wrapper.appendChild(dd);
        quoteProjectList.appendChild(wrapper);
      });
      if (quoteProjectEmpty) quoteProjectEmpty.hidden = rows.length > 0;
    }

    function renderQuote(serviceKey) {
      var quote = getQuote(serviceKey);
      if (!quote) {
        state.message = '';
        if (quoteEmpty) quoteEmpty.hidden = false;
        if (quoteContent) quoteContent.hidden = true;
        if (quoteStatus) quoteStatus.classList.remove('is-ready');
        if (quoteStatusText) quoteStatusText.textContent = 'Esperando servicio';
        if (requestPanel) requestPanel.hidden = true;
        if (waMessage) waMessage.textContent = '';
        if (waLink) waLink.href = buildWhatsAppUrl('');
        if (copyFallback) copyFallback.hidden = true;
        if (copyStatus) copyStatus.textContent = '';
        return;
      }

      var project = readProject(serviceKey);
      var message = buildQuoteMessage(serviceKey, project);
      state.message = message;

      if (quoteEmpty) quoteEmpty.hidden = true;
      if (quoteContent) quoteContent.hidden = false;
      if (quoteStatus) quoteStatus.classList.add('is-ready');
      if (quoteStatusText) quoteStatusText.textContent = 'Cotización lista';
      if (quoteServiceName) quoteServiceName.textContent = quote.service.quoteName;
      if (quoteServiceDelivery) quoteServiceDelivery.textContent = 'Entrega estimada: ' + quote.service.delivery;
      if (quoteServiceBadge) quoteServiceBadge.textContent = quote.promoActive ? 'Promo' : 'Regular';
      if (quoteIconLanding) quoteIconLanding.hidden = serviceKey !== 'landing';
      if (quoteIconShopify) quoteIconShopify.hidden = serviceKey !== 'shopify';
      if (quoteRowService) quoteRowService.textContent = quote.service.quoteName;
      if (quoteRegular) {
        quoteRegular.textContent = formatPrice(quote.regular);
        var regularRow = quoteRegular.closest('div');
        if (regularRow) regularRow.hidden = !quote.promoActive;
      }
      if (quotePromoLabel) quotePromoLabel.textContent = quote.promoActive ? 'Precio promocional' : 'Precio vigente';
      if (quotePromo) quotePromo.textContent = formatPrice(quote.final);
      if (quoteSavingsRow) quoteSavingsRow.hidden = !quote.promoActive || quote.savings <= 0;
      if (quoteSavings) quoteSavings.textContent = '− ' + formatPrice(quote.savings);
      if (quoteTotal) quoteTotal.textContent = formatPrice(quote.final);
      if (quoteTotalNote) quoteTotalNote.textContent = quote.service.totalNote;
      if (quoteFineprint) quoteFineprint.textContent = quote.service.fineprint;
      renderProjectList(buildProjectRows(serviceKey, project));

      if (waMessage) waMessage.textContent = message;
      if (waLink) waLink.href = buildWhatsAppUrl(message);
      if (requestPanel) requestPanel.hidden = false;
      if (copyFallback) copyFallback.hidden = true;
      if (copyStatus) copyStatus.textContent = '';
    }

    function syncServiceCards(serviceKey) {
      cards.forEach(function (card) {
        card.classList.toggle('is-selected', card.dataset.serviceCard === serviceKey);
      });
    }

    function applyService(serviceKey) {
      if (!ORVIX_CONFIG.prices[serviceKey]) return;
      state.service = serviceKey;
      syncServiceCards(serviceKey);
      if (productsField) productsField.hidden = serviceKey !== 'shopify';
      if (serviceKey !== 'shopify' && productsEl) {
        productsEl.value = '';
        setProductsValidity(true, false);
      }
      if (serviceKey === 'shopify') {
        setProductsValidity(readProducts().valid, false);
      }
      renderQuote(serviceKey);
    }

    function onFormChanged(event) {
      if (event && event.target && event.target.name === 'calc-service') return;
      if (productsEl) {
        var info = readProducts();
        setProductsValidity(info.valid, info.provided && !info.valid);
      }
      updateCounters();
      if (state.service) renderQuote(state.service);
    }

    radios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (radio.checked) applyService(radio.value);
      });
    });

    form.addEventListener('input', onFormChanged);
    form.addEventListener('change', onFormChanged);

    $$('[data-select-service]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var serviceKey = link.dataset.selectService;
        if (!ORVIX_CONFIG.prices[serviceKey]) return;
        event.preventDefault();
        var wasInMenu = menuOpen;
        if (wasInMenu) closeMenu(false);
        applyService(serviceKey);
        var radio = document.getElementById(serviceKey === 'landing' ? 'calc-landing' : 'calc-shopify');
        if (radio) radio.checked = true;
        var go = function () {
          scrollToElement(calcSection, { focus: false });
          if (radio) {
            try { radio.focus({ preventScroll: true }); } catch (error) { radio.focus(); }
          }
          if (window.history && typeof window.history.pushState === 'function') {
            try { window.history.pushState(null, '', '#cotizador'); } catch (error) {}
          }
        };
        if (wasInMenu) window.requestAnimationFrame(go);
        else go();
      });
    });

    if (copyButton && copyLabel) {
      copyButton.addEventListener('click', function () {
        copyWithFeedback({
          text: state.message,
          button: copyButton,
          labelEl: copyLabel,
          defaultLabel: 'Copiar mensaje',
          statusEl: copyStatus,
          fallbackEl: copyFallback,
          fallbackTextEl: copyFallbackText
        });
      });
    }

    if (copyFallbackSelect && copyFallbackText) {
      copyFallbackSelect.addEventListener('click', function () {
        copyFallbackText.focus();
        copyFallbackText.select();
        try { copyFallbackText.setSelectionRange(0, copyFallbackText.value.length); } catch (error) {}
        showToast('Texto seleccionado. Cópialo con Ctrl+C o mantén pulsado para copiar.', 'success');
      });
    }

    if (resetButton) {
      resetButton.addEventListener('click', function () {
        form.reset();
        state.service = null;
        state.message = '';
        syncServiceCards(null);
        if (productsField) productsField.hidden = true;
        setProductsValidity(true, false);
        updateCounters();
        renderQuote(null);
        scrollToElement(calcSection, { focus: false });
        focusWithoutScroll(quoteTitle);
        showToast('Cotización reiniciada. Puedes empezar de nuevo cuando quieras.', 'success');
      });
    }

    // Estado inicial: sin servicio seleccionado.
    updateCounters();
    syncServiceCards(null);
    renderQuote(null);
  }

  /* 14. Formulario de contacto: validación, .txt y WhatsApp -------------- */
  function initContact() {
    var form = document.getElementById('contact-form');
    var result = document.getElementById('contact-result');
    if (!form || !result) return;

    var nameEl = document.getElementById('contact-name');
    var emailEl = document.getElementById('contact-email');
    var businessEl = document.getElementById('contact-business');
    var projectEl = document.getElementById('contact-project');
    var budgetEl = document.getElementById('contact-budget');
    var dateEl = document.getElementById('contact-date');
    var descriptionEl = document.getElementById('contact-description');
    var descriptionCount = document.getElementById('contact-description-count');

    var errorSummary = document.getElementById('contact-error-summary');
    var errorList = document.getElementById('contact-error-list');
    var resultTitle = document.getElementById('contact-result-title');
    var preview = document.getElementById('contact-message-preview');
    var downloadButton = document.getElementById('download-request');
    var copyButton = document.getElementById('contact-copy');
    var copyLabel = document.getElementById('contact-copy-label');
    var copyStatus = document.getElementById('contact-copy-status');
    var waContactLink = document.getElementById('contact-wa-link');
    var copyFallback = document.getElementById('contact-copy-fallback');
    var copyFallbackText = document.getElementById('contact-copy-fallback-text');
    var copyFallbackSelect = document.getElementById('contact-copy-fallback-select');
    var resultClose = document.getElementById('contact-result-close');
    var formTitle = document.getElementById('contact-form-title');

    var state = { message: '', data: null };

    var fields = [
      { key: 'name', el: nameEl, errorEl: document.getElementById('contact-name-error'), label: 'Nombre completo' },
      { key: 'email', el: emailEl, errorEl: document.getElementById('contact-email-error'), label: 'Correo electrónico' },
      { key: 'project', el: projectEl, errorEl: document.getElementById('contact-project-error'), label: 'Tipo de proyecto' },
      { key: 'budget', el: budgetEl, errorEl: document.getElementById('contact-budget-error'), label: 'Presupuesto aproximado' },
      { key: 'date', el: dateEl, errorEl: document.getElementById('contact-date-error'), label: 'Fecha estimada de lanzamiento' },
      { key: 'description', el: descriptionEl, errorEl: document.getElementById('contact-description-error'), label: 'Descripción del proyecto' }
    ];

    if (dateEl) {
      dateEl.min = localIsoDate(new Date());
    }

    function updateDescriptionCounter() {
      if (descriptionCount && descriptionEl) descriptionCount.textContent = descriptionEl.value.length + '/600';
    }

    function validateField(key) {
      var today = localIsoDate(new Date());
      if (key === 'name') {
        var name = cleanText(nameEl.value);
        if (!name) return 'Ingresa tu nombre completo.';
        if (name.length < 3) return 'Escribe tu nombre completo (mínimo 3 caracteres).';
        return '';
      }
      if (key === 'email') {
        var email = cleanText(emailEl.value);
        if (!email) return 'Ingresa tu correo electrónico.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Ingresa un correo válido, por ejemplo nombre@correo.com.';
        return '';
      }
      if (key === 'project') {
        return projectEl.value ? '' : 'Selecciona el tipo de proyecto.';
      }
      if (key === 'budget') {
        return budgetEl.value ? '' : 'Selecciona un presupuesto aproximado.';
      }
      if (key === 'date') {
        if (!dateEl.value) return '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateEl.value)) return 'Ingresa una fecha válida.';
        if (dateEl.value < today) return 'La fecha estimada no puede ser anterior a hoy.';
        return '';
      }
      if (key === 'description') {
        var description = cleanMultiline(descriptionEl.value);
        if (!description) return 'Cuéntanos brevemente sobre tu proyecto.';
        if (description.length < ORVIX_CONFIG.limits.contactDescriptionMin) {
          return 'Agrega un poco más de detalle (mínimo ' + ORVIX_CONFIG.limits.contactDescriptionMin + ' caracteres).';
        }
        return '';
      }
      return '';
    }

    function paintField(field, message) {
      if (!field.el || !field.errorEl) return;
      if (message) {
        field.el.setAttribute('aria-invalid', 'true');
        field.errorEl.textContent = message;
        field.errorEl.hidden = false;
      } else {
        field.el.removeAttribute('aria-invalid');
        field.errorEl.textContent = '';
        field.errorEl.hidden = true;
      }
    }

    function validateFieldAndPaint(key) {
      var field = fields.filter(function (item) { return item.key === key; })[0];
      if (!field) return '';
      var message = validateField(key);
      paintField(field, message);
      return message;
    }

    function readContactData() {
      return {
        name: cleanText(nameEl.value),
        email: cleanText(emailEl.value),
        business: cleanText(businessEl.value),
        project: cleanText(projectEl.value),
        budget: cleanText(budgetEl.value),
        date: dateEl.value || '',
        description: cleanMultiline(descriptionEl.value)
      };
    }

    function buildContactMessage(data) {
      var lines = ['Hola, quiero solicitar una propuesta a ORVIX.', ''];
      lines.push('- Nombre completo: ' + data.name);
      lines.push('- Correo electrónico: ' + data.email);
      if (data.business) lines.push('- Nombre del negocio: ' + data.business);
      lines.push('- Tipo de proyecto: ' + data.project);
      lines.push('- Presupuesto aproximado: ' + data.budget);
      if (data.date) lines.push('- Fecha estimada de lanzamiento: ' + formatLongDate(data.date));
      lines.push('', 'Descripción del proyecto:', data.description);
      lines.push('', 'Quedo atento/a a los siguientes pasos.', '', '¡Gracias!');
      return lines.join('\n');
    }

    function clearErrorSummary() {
      if (errorSummary) errorSummary.hidden = true;
      if (errorList) {
        while (errorList.firstChild) errorList.removeChild(errorList.firstChild);
      }
    }

    function showErrorSummary(invalidFields) {
      if (!errorSummary || !errorList) return;
      while (errorList.firstChild) errorList.removeChild(errorList.firstChild);
      invalidFields.forEach(function (field) {
        var li = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + field.el.id;
        link.textContent = field.errorEl.textContent;
        li.appendChild(link);
        errorList.appendChild(li);
      });
      errorSummary.hidden = false;
      try { errorSummary.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' }); } catch (error) {}
      focusWithoutScroll(errorSummary);
    }

    function resetResultUi() {
      if (copyLabel) copyLabel.textContent = 'Copiar mensaje';
      if (copyButton) copyButton.classList.remove('is-copied');
      if (copyStatus) copyStatus.textContent = '';
      if (copyFallback) copyFallback.hidden = true;
    }

    function onFormLiveChange(event) {
      var target = event.target;
      if (descriptionEl && target === descriptionEl) updateDescriptionCounter();
      if (!target || !target.id) return;
      var map = {
        'contact-name': 'name',
        'contact-email': 'email',
        'contact-project': 'project',
        'contact-budget': 'budget',
        'contact-date': 'date',
        'contact-description': 'description'
      };
      var key = map[target.id];
      if (!key) return;
      validateFieldAndPaint(key);
      clearErrorSummary();
    }

    form.addEventListener('input', onFormLiveChange);
    form.addEventListener('change', onFormLiveChange);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = [];
      fields.forEach(function (field) {
        var message = validateField(field.key);
        paintField(field, message);
        if (message) invalid.push(field);
      });

      if (invalid.length) {
        showErrorSummary(invalid);
        showToast('Revisa los campos marcados antes de continuar.', 'error');
        return;
      }

      clearErrorSummary();
      var data = readContactData();
      var message = buildContactMessage(data);
      state.data = data;
      state.message = message;

      if (preview) preview.textContent = message;
      if (waContactLink) waContactLink.href = buildWhatsAppUrl(message);
      resetResultUi();
      form.hidden = true;
      result.hidden = false;
      scrollToElement(result, { focus: false });
      focusWithoutScroll(resultTitle);
      showToast('Solicitud lista. Aún no se ha enviado: elige descargarla o abrir WhatsApp.', 'success');
    });

    if (resultClose) {
      resultClose.addEventListener('click', function () {
        result.hidden = true;
        form.hidden = false;
        resetResultUi();
        scrollToElement(form, { focus: false });
        focusWithoutScroll(formTitle);
      });
    }

    if (downloadButton) {
      downloadButton.addEventListener('click', function () {
        if (!state.message) {
          showToast('Primero genera tu solicitud para descargarla.', 'error');
          return;
        }
        var base = state.data && (state.data.business || state.data.name) ? (state.data.business || state.data.name) : 'proyecto';
        var fileName = 'solicitud-orvix-' + slugify(base) + '.txt';
        try {
          var blob = new Blob([state.message + '\r\n'], { type: 'text/plain;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = fileName;
          anchor.style.display = 'none';
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          showToast('Descargando tu solicitud como archivo .txt.', 'success');
        } catch (error) {
          showToast('No se pudo generar la descarga. Copia el mensaje manualmente.', 'error');
        }
      });
    }

    if (copyButton && copyLabel) {
      copyButton.addEventListener('click', function () {
        copyWithFeedback({
          text: state.message,
          button: copyButton,
          labelEl: copyLabel,
          defaultLabel: 'Copiar mensaje',
          statusEl: copyStatus,
          fallbackEl: copyFallback,
          fallbackTextEl: copyFallbackText
        });
      });
    }

    if (copyFallbackSelect && copyFallbackText) {
      copyFallbackSelect.addEventListener('click', function () {
        copyFallbackText.focus();
        copyFallbackText.select();
        try { copyFallbackText.setSelectionRange(0, copyFallbackText.value.length); } catch (error) {}
        showToast('Texto seleccionado. Cópialo con Ctrl+C o mantén pulsado para copiar.', 'success');
      });
    }

    updateDescriptionCounter();
    if (waContactLink) waContactLink.href = buildWhatsAppUrl('');
  }

  /* 15. Inicialización ---------------------------------------------------- */
  function initFooterYear() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function initInitialHash() {
    if (!window.location.hash) return;
    var id;
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (error) { id = window.location.hash.slice(1); }
    var target = document.getElementById(id);
    if (!target) return;
    window.setTimeout(function () {
      scrollToElement(target, { focus: false });
      requestScrollUpdate();
    }, 80);
  }

  function init() {
    hydrateStaticContent();
    initTheme();
    initMenu();
    initAnchors();
    initBackToTop();
    initProcess();
    initFaq();
    initCalculator();
    initContact();
    initFooterYear();
    initReveal();

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate);
    window.addEventListener('load', function () {
      initInitialHash();
      requestScrollUpdate();
    });
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(requestScrollUpdate).catch(function () {});
    }
    updateScrollUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
