/* =========================================================
   KS POLYMER — 공통 스크립트
   헤더 · 모바일 메뉴 · 리빌 · 카운트업 · 언어(번역) · 아코디언 · 섹션 내비
   ========================================================= */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더 상태 ---------- */
  var hd = document.getElementById('hd');
  function onScroll() {
    if (!hd) return;
    if (window.scrollY > 24) hd.classList.add('is-solid');
    else hd.classList.remove('is-solid');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 모바일 메뉴 ---------- */
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
      var open = document.body.classList.contains('nav-open');
      burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      document.documentElement.style.overflow = open ? 'hidden' : '';
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        document.body.classList.remove('nav-open');
        document.documentElement.style.overflow = '';
      }
    });
  }

  /* ---------- 스크롤 리빌 ---------- */
  var items = [].slice.call(document.querySelectorAll('.rv'));
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 숫자 카운트업 ---------- */
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1100, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); io2.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io2.observe(el); });
  }

  /* ---------- 아코디언 ---------- */
  document.addEventListener('click', function (e) {
    var h = e.target.closest('.acc__hd');
    if (!h) return;
    var acc = h.closest('.acc');
    var open = acc.classList.contains('is-open');
    acc.classList.toggle('is-open', !open);
    h.setAttribute('aria-expanded', String(!open));
  });

  /* ---------- 섹션 내비 하이라이트 (스크롤 기준) ---------- */
  var navGroups = [].slice.call(document.querySelectorAll('[data-spy]'));
  if (navGroups.length) {
    var spyMap = [];
    navGroups.forEach(function (nav) {
      nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
        var id = a.getAttribute('href').slice(1);
        var sec = document.getElementById(id);
        if (sec) spyMap.push({ a: a, sec: sec });
      });
    });
    var spyTick = false;
    function updateSpy() {
      spyTick = false;
      var y = window.scrollY + 170;
      var active = null;
      spyMap.forEach(function (it) {
        if (it.sec.offsetTop <= y) active = it;
      });
      spyMap.forEach(function (it) { it.a.classList.remove('is-on'); });
      if (!active && spyMap.length) active = spyMap[0];
      if (active) {
        active.a.classList.add('is-on');
        if (active.a.parentNode.scrollWidth > active.a.parentNode.clientWidth && active.a.scrollIntoView) {
          var box = active.a.parentNode;
          var left = active.a.offsetLeft - box.clientWidth / 2 + active.a.clientWidth / 2;
          if (Math.abs(box.scrollLeft - left) > 40) box.scrollTo({ left: left, behavior: 'smooth' });
        }
      }
    }
    window.addEventListener('scroll', function () {
      if (!spyTick) { spyTick = true; requestAnimationFrame(updateSpy); }
    }, { passive: true });
    window.addEventListener('resize', updateSpy);
    updateSpy();
  }

  /* ---------- 견적 폼 → 메일 앱 (문의 분야에 따라 sales / info) ---------- */
  var quoteForm = document.querySelector('form.js-quote');
  if (quoteForm) {
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      function val(n) {
        var el = quoteForm.elements[n];
        return el && el.value ? String(el.value).trim() : '';
      }
      var sel = quoteForm.elements['field'];
      var opt = sel ? sel.options[sel.selectedIndex] : null;
      var to = (opt && opt.getAttribute('data-mail')) || 'info@kspolymer.com';
      var fieldName = opt ? opt.textContent.replace(/\s+/g, ' ').trim() : '';
      var name = val('name');
      var subject = '[홈페이지 견적문의] ' + (fieldName || '문의') + (name ? ' — ' + name : '');
      var body = [
        '성함/상호: ' + name,
        '연락처: ' + val('phone'),
        '현장 주소: ' + val('address'),
        '문의 분야: ' + fieldName,
        '',
        '문의 내용:',
        val('message')
      ].join('\r\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      var fine = quoteForm.querySelector('.fine');
      if (fine) fine.textContent = '메일 앱이 열리지 않으면 ' + to + ' 으로 보내주세요.';
    });
  }

  /* =========================================================
     언어 — Google Translate Element + 전화번호 스위처
     ========================================================= */
  var KR = { label: '010-6759-0806', href: 'tel:01067590806', intl: '+82-10-6759-0806', intlHref: 'tel:+821067590806' };
  var LANGS = { ko: 'KR', en: 'EN', 'zh-CN': 'CN', 'zh-TW': 'TW', vi: 'VI', ja: 'JA', fr: 'FR', es: 'ES', de: 'DE', ru: 'RU', ar: 'AR', th: 'TH', id: 'ID' };

  function currentLang() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=\/ko\/([^;]+)/);
    if (m) return decodeURIComponent(m[1]);
    return 'ko';
  }

  function applyLang(code) {
    var ko = !code || code === 'ko';
    document.querySelectorAll('[data-tel]').forEach(function (a) { a.href = ko ? KR.href : KR.intlHref; });
    document.querySelectorAll('[data-tel-label]').forEach(function (el) { el.textContent = ko ? KR.label : KR.intl; });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-lang') === code);
    });
    document.querySelectorAll('[data-lang-cur]').forEach(function (el) {
      el.textContent = LANGS[code] || String(code).slice(0, 2).toUpperCase();
    });
    document.documentElement.setAttribute('data-lang-active', code || 'ko');
  }

  function setLang(code) {
    var host = location.hostname;
    var expire = ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var domains = ['', ';domain=' + host, ';domain=.' + host];
    if (code === 'ko') {
      domains.forEach(function (d) { document.cookie = 'googtrans=' + d + ';path=/' + expire; });
    } else {
      domains.forEach(function (d) { document.cookie = 'googtrans=/ko/' + code + ';path=/' + d; });
    }
    try { location.reload(); } catch (e) { applyLang(code); }
  }

  window.KSP = { applyLang: applyLang, setLang: setLang, currentLang: currentLang };

  /* 언어 드롭다운 */
  document.querySelectorAll('.lang').forEach(function (box) {
    var btn = box.querySelector('.lang__btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = box.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.lang')) {
      document.querySelectorAll('.lang.is-open').forEach(function (b) {
        b.classList.remove('is-open');
        var btn = b.querySelector('.lang__btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    e.preventDefault();
    setLang(b.getAttribute('data-lang'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.lang.is-open').forEach(function (b) { b.classList.remove('is-open'); });
    }
  });

  applyLang(currentLang());

  /* Google Translate Element (번역 엔진) — 배포 도메인에서만 로드 */
  window.googleTranslateElementInit = function () {
    try {
      new google.translate.TranslateElement({
        pageLanguage: 'ko',
        includedLanguages: 'en,zh-CN,zh-TW,vi,ja,fr,es,de,ru,ar,th,id',
        autoDisplay: false
      }, 'google_translate_element');
    } catch (err) { /* 번역 엔진을 못 불러와도 자체 선택기는 동작 */ }
  };
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    var gt = document.createElement('script');
    gt.async = true;
    gt.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    gt.onerror = function () { /* 오프라인 미리보기 등 */ };
    document.head.appendChild(gt);
  }

  /* 번역 엔진의 select 가 바뀌면 전화번호 표기를 따라 바꾼다 */
  document.addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('goog-te-combo')) {
      var v = e.target.value || 'ko';
      applyLang(v || 'ko');
    }
  });
})();
