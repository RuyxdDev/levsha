/* ==========================================================
   LEVSHA.PRO — main.js
   ========================================================== */
(function () {
  'use strict';

  /* ── Helpers ──────────────────────────────────────────── */
  function qs(sel, ctx)  { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  /* ── Swiper: универсальный инициализатор ──────────────── */
  function initSwiper(attrName, options) {
    var wrap = qs('[' + attrName + ']');
    if (!wrap) return null;
    var container = qs('.swiper-container', wrap);
    if (!container) return null;

    var config = Object.assign({
      speed: 600,
      navigation: {
        prevEl: qs('.slider-prev-btn', wrap),
        nextEl: qs('.slider-next-btn', wrap),
      },
      pagination: {
        el: qs('.swiper-pagination', wrap),
        clickable: true,
      },
    }, options || {});

    return new Swiper(container, config);
  }

  /* ── Слайдеры ─────────────────────────────────────────── */
  initSwiper('examplesSlider_JS', {
    loop: false,
    slidesPerView: 1,
  });

  initSwiper('reviewsChatsSlider_JS', {
    loop: true,
    slidesPerView: 1,
  });

  initSwiper('reviewsCertsSlider_JS', {
    loop: true,
    slidesPerView: 1,
  });

  /* ── FAQ аккордеон ────────────────────────────────────── */
  qsa('.questions__item').forEach(function (item) {
    item.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      qsa('.questions__item.is-open').forEach(function (el) {
        el.classList.remove('is-open');
      });
      if (!isOpen) item.classList.add('is-open');
    });
  });

  /* ── Мобильная навигация ──────────────────────────────── */
  var header    = qs('.header');
  var headerBtn = qs('[headerBtn_JS]');

  if (headerBtn && header) {
    headerBtn.addEventListener('click', function () {
      header.classList.toggle('open');
      headerBtn.classList.toggle('open');
    });
  }

  // Закрыть при клике на пункт меню
  qsa('.header__nav .nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      if (header)    header.classList.remove('open');
      if (headerBtn) headerBtn.classList.remove('open');
    });
  });

  /* ── Popup система ────────────────────────────────────── */
  function getScrollbarWidth() {
    return window.innerWidth - document.documentElement.clientWidth;
  }

  function lockScroll() {
    var sbw = getScrollbarWidth();
    document.body.style.paddingRight = sbw + 'px';
    document.body.classList.add('no-scroll');
  }

  function unlockScroll() {
    document.body.classList.remove('no-scroll');
    document.body.style.paddingRight = '';
  }

  function openPopup(id) {
    var el = document.getElementById('popup-' + id);
    if (!el) return;
    lockScroll();
    el.classList.add('is-open');
  }

  function closePopup(id) {
    var el = document.getElementById('popup-' + id);
    if (!el) return;
    el.classList.remove('is-open');
    // Разблокируем только если больше нет открытых попапов
    var anyOpen = document.querySelector('.popup-overlay.is-open, .qmodal-overlay.is-open');
    if (!anyOpen) unlockScroll();
  }

  window.closePopup = closePopup;

  // Открытие по атрибуту
  qsa('[popupOpen], [popupopen]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var id = el.getAttribute('popupOpen') || el.getAttribute('popupopen');
      if (id) openPopup(id);
    });
  });

  // Закрытие по клику на оверлей
  qsa('.popup-overlay').forEach(function (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target !== overlay) return;
      var id = overlay.id.replace('popup-', '');
      closePopup(id);
    });
  });

  // Закрытие по Escape
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    qsa('.popup-overlay.is-open').forEach(function (overlay) {
      overlay.classList.remove('is-open');
    });
    qsa('.qmodal-overlay.is-open').forEach(function (overlay) {
      overlay.classList.remove('is-open');
    });
    document.body.classList.remove('no-scroll');
    document.body.style.overflow = '';
  });

  /* ── Отправка попап-форм ──────────────────────────────── */
  window.submitPopupForm = function (e, id) {
    e.preventDefault();
    var form = e.target;
    var btn = form.querySelector('[type="submit"]');
    if (btn) {
      btn.disabled = true;
      var span = btn.querySelector('span');
      if (span) span.textContent = 'Отправляем...';
    }
    // TODO: заменить на реальный AJAX / CF7 / webhook
    setTimeout(function () {
      form.innerHTML =
        '<div class="popup-success">' +
          '<div class="popup-success__icon">✓</div>' +
          '<p>Заявка отправлена!<br>Мы свяжемся с вами в ближайшее время.</p>' +
        '</div>';
    }, 800);
  };

  /* ── Кнопка «наверх» ──────────────────────────────────── */
  var toTopBtn = qs('.to-top');
  if (toTopBtn) {
    window.addEventListener('scroll', function () {
      toTopBtn.classList.toggle('visible', window.pageYOffset > 500);
    }, { passive: true });

    toTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Sticky header ────────────────────────────────────── */
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('is-sticky', window.pageYOffset > 100);
    }, { passive: true });
  }

  /* ── Плавный скролл к якорям ──────────────────────────── */
  qsa('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      var headerH = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ── Fade-in-up (IntersectionObserver) ───────────────── */
  if ('IntersectionObserver' in window) {
    var fadeEls = qsa('.fade-in-up');
    if (fadeEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      fadeEls.forEach(function (el) { io.observe(el); });
    }
  } else {
    qsa('.fade-in-up').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ── Загрузить ещё услуги ─────────────────────────────── */
  var loadMoreBtn = qs('.services__load-more .load-more-btn');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', function () {
      qsa('.services__container .swiper-slide:nth-child(n+5)').forEach(function (el) {
        el.style.display = '';
      });
      loadMoreBtn.closest('.services__load-more').style.display = 'none';
    });
  }

  /* ── Показать бургер-кнопку на мобилке ───────────────── */
  function syncHeader() {
    var isMobile = window.innerWidth <= 768;
    if (header) header.classList.toggle('is-mobile', isMobile);
  }
  syncHeader();
  window.addEventListener('resize', syncHeader, { passive: true });

})();
