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

  window.openPopup  = openPopup;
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

/* ==========================================================
   КВИЗ-КАЛЬКУЛЯТОР
   ========================================================== */
(function () {
  var quizEl = document.getElementById('quiz-widget');
  if (!quizEl) return;

  var PRICES = {
    heating:         { standard:4500,  comfort:6500,  premium:9000  },
    water:           { standard:2000,  comfort:3000,  premium:4500  },
    sewerage:        { standard:1500,  comfort:2200,  premium:3500  },
    electric:        { standard:4000,  comfort:6000,  premium:8500  },
    rough_finish:    { standard:9000,  comfort:12000, premium:16000 },
    finish:          { standard:14000, comfort:20000, premium:30000 },
    external_finish: { standard:8000,  comfort:12000, premium:18000 },
    turnkey:         { standard:43000, comfort:61000, premium:89500 }
  };
  var MAT_COEF  = { frame:1.00, sip:1.05, gas_block:1.10, brick:1.15 };
  var MAT_NAMES = { frame:'Каркасный дом', sip:'Дом из СИП-панелей', gas_block:'Дом из газобетона', brick:'Кирпичный дом' };
  var SVC_NAMES = { heating:'Отопление', water:'Водоснабжение', sewerage:'Канализация', electric:'Электрика', rough_finish:'Черновая отделка', finish:'Чистовая отделка', external_finish:'Внешняя отделка', turnkey:'Всё под ключ' };
  var LVL_NAMES = { standard:'Стандарт', comfort:'Комфорт', premium:'Премиум' };

  var state = { step:1, material:'', area:100, services:[], level:'comfort' };

  var stepLabel    = document.getElementById('quiz-step-label');
  var progressFill = document.getElementById('quiz-progress-fill');
  var btnBack      = document.getElementById('quiz-back');
  var btnNext      = document.getElementById('quiz-next');

  /* ── Прогресс ── */
  function updateProgress() {
    if (stepLabel)    stepLabel.textContent = 'Шаг ' + state.step + ' из 5';
    if (progressFill) progressFill.style.width = (state.step / 5 * 100) + '%';
    if (btnBack) btnBack.style.display = state.step === 1 ? 'none' : '';
    if (btnNext) btnNext.style.display = state.step === 5 ? 'none' : '';
  }

  /* ── Показать шаг ── */
  function showStep(n) {
    quizEl.querySelectorAll('.quiz__step').forEach(function (s) {
      s.classList.toggle('is-active', parseInt(s.dataset.step) === n);
    });
    state.step = n;
    updateProgress();
    if (n === 5) buildResult();
  }

  /* ── Валидация ── */
  function validate() {
    if (state.step === 1 && !state.material) {
      var err = document.getElementById('err-1');
      if (err) err.classList.add('is-visible');
      return false;
    }
    if (state.step === 3 && !state.services.length) {
      var err3 = document.getElementById('err-3');
      if (err3) err3.classList.add('is-visible');
      return false;
    }
    return true;
  }

  /* ── Шаг 1: материал ── */
  quizEl.querySelectorAll('.quiz__card--material').forEach(function (card) {
    card.addEventListener('click', function () {
      quizEl.querySelectorAll('.quiz__card--material').forEach(function (c) { c.classList.remove('is-active'); });
      card.classList.add('is-active');
      state.material = card.querySelector('input').value;
      var err = document.getElementById('err-1');
      if (err) err.classList.remove('is-visible');
    });
  });

  /* ── Шаг 2: ползунок ── */
  var slider = document.getElementById('area-slider');
  var areaVal = document.getElementById('area-val');
  if (slider) {
    slider.addEventListener('input', function () {
      state.area = parseInt(this.value);
      if (areaVal) areaVal.textContent = state.area;
      var pct = (slider.value - slider.min) / (slider.max - slider.min) * 100;
      slider.style.background = 'linear-gradient(to right,#a2ad33 ' + pct + '%,#e0e0e0 ' + pct + '%)';
    });
    var initPct = (slider.value - slider.min) / (slider.max - slider.min) * 100;
    slider.style.background = 'linear-gradient(to right,#a2ad33 ' + initPct + '%,#e0e0e0 ' + initPct + '%)';
  }

  /* ── Шаг 3: работы ── */
  quizEl.querySelectorAll('.quiz__card--service').forEach(function (card) {
    card.addEventListener('click', function () {
      var val = card.dataset.value;
      var inp = card.querySelector('input');
      if (val === 'turnkey') {
        var wasOn = inp.checked;
        quizEl.querySelectorAll('.quiz__card--service').forEach(function (c) {
          c.classList.remove('is-active');
          c.querySelector('input').checked = false;
        });
        if (!wasOn) {
          card.classList.add('is-active');
          inp.checked = true;
          state.services = ['turnkey'];
        } else {
          state.services = [];
        }
      } else {
        var tk = quizEl.querySelector('[data-value="turnkey"]');
        if (tk) { tk.classList.remove('is-active'); tk.querySelector('input').checked = false; }
        state.services = state.services.filter(function (s) { return s !== 'turnkey'; });
        if (inp.checked) {
          inp.checked = false; card.classList.remove('is-active');
          state.services = state.services.filter(function (s) { return s !== val; });
        } else {
          inp.checked = true; card.classList.add('is-active');
          if (state.services.indexOf(val) === -1) state.services.push(val);
        }
      }
      var err3 = document.getElementById('err-3');
      if (err3) err3.classList.remove('is-visible');
    });
  });

  /* ── Шаг 4: уровень ── */
  quizEl.querySelectorAll('.quiz__card--level').forEach(function (card) {
    card.addEventListener('click', function () {
      quizEl.querySelectorAll('.quiz__card--level').forEach(function (c) { c.classList.remove('is-active'); });
      card.classList.add('is-active');
      state.level = card.dataset.value;
    });
  });

  /* ── Расчёт цены ── */
  function calcPrice() {
    var ppm = 0;
    if (state.services.indexOf('turnkey') !== -1) {
      ppm = PRICES.turnkey[state.level];
    } else {
      state.services.forEach(function (s) { ppm += (PRICES[s] || {})[state.level] || 0; });
    }
    var base = state.area * ppm * (MAT_COEF[state.material] || 1);
    return {
      low:  Math.round(base * 0.95 / 10000) * 10000,
      high: Math.round(base * 1.10 / 10000) * 10000
    };
  }

  function fmtMoney(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + '&nbsp;млн ₽';
    return Math.round(n / 1000) + '&nbsp;тыс ₽';
  }

  /* ── Результат ── */
  function buildResult() {
    var range   = calcPrice();
    var svcList = state.services.map(function (s) { return SVC_NAMES[s] || s; }).join(', ');

    var summary = document.getElementById('quiz-summary');
    if (summary) {
      summary.innerHTML =
        '<div class="quiz__summary-row"><span>Материал:</span><b>' + (MAT_NAMES[state.material] || '—') + '</b></div>' +
        '<div class="quiz__summary-row"><span>Площадь:</span><b>' + state.area + ' м²</b></div>' +
        '<div class="quiz__summary-row"><span>Работы:</span><b>' + (svcList || '—') + '</b></div>' +
        '<div class="quiz__summary-row"><span>Уровень:</span><b>' + (LVL_NAMES[state.level] || '—') + '</b></div>';
    }
    var priceEl = document.getElementById('quiz-price');
    if (priceEl) priceEl.innerHTML = 'от ' + fmtMoney(range.low) + ' до ' + fmtMoney(range.high);

    var dataStr = JSON.stringify({
      material: MAT_NAMES[state.material] || '',
      area: state.area + ' м²',
      services: svcList,
      level: LVL_NAMES[state.level] || '',
      price: 'от ' + fmtMoney(range.low).replace(/&nbsp;/g, ' ') + ' до ' + fmtMoney(range.high).replace(/&nbsp;/g, ' ')
    });
    ['estimate', 'project', 'visit'].forEach(function (id) {
      var el = document.getElementById('qd-' + id);
      if (el) el.value = dataStr;
    });
  }

  /* ── Навигация ── */
  if (btnNext) {
    btnNext.addEventListener('click', function () {
      if (!validate()) return;
      if (state.step < 5) showStep(state.step + 1);
    });
  }
  if (btnBack) {
    btnBack.addEventListener('click', function () {
      if (state.step > 1) showStep(state.step - 1);
    });
  }

  /* ── Загрузка файла ── */
  var fileInput = document.getElementById('file-input');
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      var nameEl = document.getElementById('file-name');
      if (nameEl) nameEl.textContent = this.files[0] ? this.files[0].name : '';
    });
  }

  /* ── Инициализация ── */
  showStep(1);

})();
