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

  /* =========================================================
     언어 — Google Translate Element + 전화번호 스위처
     ========================================================= */
  var KR = { label: '010-6759-0806', href: 'tel:01067590806', intl: '+82-10-6759-0806', intlHref: 'tel:+821067590806' };
  var LANGS = { ko: 'KR', en: 'EN', 'zh-CN': 'CN', 'zh-TW': 'TW', ja: 'JA', vi: 'VI', th: 'TH', id: 'ID', ms: 'MY', ru: 'RU', es: 'ES', fr: 'FR', de: 'DE', it: 'IT', pt: 'PT', ar: 'AR', hi: 'IN', tr: 'TR', mn: 'MN', uz: 'UZ', kk: 'KZ', nl: 'NL', pl: 'PL', uk: 'UA', fa: 'IR', he: 'IL', iw: 'IL', tl: 'PH', sv: 'SE', my: 'MM', km: 'KH', ne: 'NP', ur: 'PK', bn: 'BD' };

  function currentLang() {
    if (window.KSP_I18N && window.KSP_I18N.lang) return window.KSP_I18N.lang;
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
    /* 수동 선택 — localStorage 에 저장해 다음 페이지에서도 유지한다 */
    if (window.KSP_I18N && window.KSP_I18N.set) {
      try { window.KSP_I18N.set(code); return; } catch (e) {}
    }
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
      try { localStorage.setItem('ksp_lang_manual', v || 'ko'); } catch (err) {}
      applyLang(v || 'ko');
    }
  });

  /* =========================================================
     견적 폼 — 문자(SMS) · 메일 두 가지로 보내기
     ========================================================= */
  var SMS_TO = '01067590806';
  var SMS_LABEL = '010-6759-0806';
  var quoteForm = document.querySelector('form.js-quote');
  if (quoteForm) {
    var qStatus = quoteForm.querySelector('.status');
    var qSmsBtn = quoteForm.querySelector('#q-sms');
    var qMailBtn = quoteForm.querySelector('#q-mail');
    var F = quoteForm.elements;
    var fName = F['name'], fTel = F['phone'], fAddr = F['address'], fField = F['field'], fMsg = F['message'];

    function val(el) { return el && el.value ? String(el.value).trim() : ''; }
    function digits(s) { return String(s || '').replace(/[^0-9]/g, ''); }

    /* 연락처 자동 하이픈 (끝에서 입력할 때만) */
    function formatTel(raw) {
      var d = digits(raw);
      if (d.length === 11) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
      if (d.length === 10 && d.slice(0, 2) === '02') return '02-' + d.slice(2, 6) + '-' + d.slice(6);
      if (d.length === 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
      if (d.length === 9 && d.slice(0, 2) === '02') return '02-' + d.slice(2, 5) + '-' + d.slice(5);
      return digits(raw).length > 11 ? raw : d;
    }
    if (fTel) {
      fTel.addEventListener('input', function () {
        if (fTel.selectionStart !== null && fTel.selectionStart !== fTel.value.length) return;
        var next = formatTel(fTel.value);
        if (next !== fTel.value) fTel.value = next;
      });
    }

    function fieldInfo() {
      var opt = fField ? fField.options[fField.selectedIndex] : null;
      return {
        name: opt ? opt.textContent.replace(/\s+/g, ' ').trim() : '',
        mail: (opt && opt.getAttribute('data-mail')) || 'info@kspolymer.com'
      };
    }

    function payload() {
      var fi = fieldInfo();
      return {
        name: val(fName), phone: val(fTel), address: val(fAddr),
        field: fi.name, mail: fi.mail, message: val(fMsg)
      };
    }

    function smsBody(p) {
      return [
        '[KS POLYMER 견적문의]',
        '성함: ' + p.name,
        '연락처: ' + p.phone,
        '현장/지역: ' + p.address,
        '분야: ' + p.field,
        '내용: ' + p.message
      ].join('\n');
    }

    function smsUrl(p) {
      return 'sms:' + SMS_TO + '?body=' + encodeURIComponent(smsBody(p));
    }

    function mailUrl(p) {
      var subject = '[홈페이지 견적문의] ' + (p.field || '문의') + (p.name ? ' — ' + p.name : '');
      var body = [
        '성함/상호: ' + p.name,
        '연락처: ' + p.phone,
        '현장 주소: ' + p.address,
        '문의 분야: ' + p.field,
        '',
        '문의 내용:',
        p.message
      ].join('\r\n');
      return 'mailto:' + p.mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }

    function note(html, tone) {
      if (!qStatus) return;
      if (!html) { qStatus.className = 'status'; qStatus.textContent = ''; return; }
      qStatus.className = 'status is-on ' + (tone || 'is-info');
      qStatus.innerHTML = html;
    }

    function markErr(el, on) {
      var box = el && el.closest ? el.closest('.f') : null;
      if (box) box.classList.toggle('is-err', !!on);
    }

    /* 빈 값 · 연락처 형식 확인 */
    function validate() {
      [fName, fTel].forEach(function (el) { markErr(el, false); });
      var bad = [];
      if (!val(fName)) bad.push({ el: fName, label: '성함/상호' });
      var d = digits(val(fTel));
      if (!val(fTel)) bad.push({ el: fTel, label: '연락처' });
      else if (d.length < 8 || d.length > 12) bad.push({ el: fTel, label: '연락처 형식' });
      if (!bad.length) return true;
      bad.forEach(function (b) { markErr(b.el, true); });
      if (bad.length === 1) {
        note(bad[0].label === '성함/상호' ? '성함(상호)을 입력해 주세요.'
          : bad[0].label === '연락처' ? '연락처를 입력해 주세요.'
          : '연락처를 정확히 입력해 주세요. (예: 010-1234-5678)', 'is-err');
      } else {
        note(bad.map(function (b) { return b.label; }).join(' · ') + '를 확인해 주세요.', 'is-err');
      }
      try { bad[0].el.focus(); } catch (e) { /* noop */ }
      return false;
    }

    function isMobile() {
      var ua = navigator.userAgent || '';
      if (/Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(ua)) return true;
      /* 터치 기기 + 작은 화면 (PC 터치 노트북은 아래 확인 절차에서 바로잡음) */
      return navigator.maxTouchPoints > 0 && window.innerWidth <= 1024;
    }

    var PC_SMS_NOTE = 'PC에서는 문자 앱이 열리지 않을 수 있습니다. <b>✉️ 메일로 보내기</b>를 사용하시거나 <a href="tel:' + SMS_TO + '">' + SMS_LABEL + '</a>으로 전화·문자 주세요.';
    var MOBILE_SMS_NOTE = '휴대폰 문자 앱에 내용이 채워집니다. 전송 버튼을 눌러 보내 주세요. 앱이 열리지 않으면 <a href="sms:' + SMS_TO + '">' + SMS_LABEL + '</a>으로 문자 주세요.';

    function sendSms(p) {
      note(isMobile() ? MOBILE_SMS_NOTE : PC_SMS_NOTE, isMobile() ? 'is-ok' : 'is-warn');
      /* 앱이 열려 페이지가 가려지면 그대로, 1.5초 뒤에도 그대로면 PC 안내로 보정 */
      var left = false;
      function onVis() {
        if (document.visibilityState === 'hidden') {
          left = true;
          document.removeEventListener('visibilitychange', onVis);
        }
      }
      document.addEventListener('visibilitychange', onVis);
      if (window.blur) window.addEventListener('blur', function () { left = true; }, { once: true });
      window.location.href = smsUrl(p);
      setTimeout(function () {
        document.removeEventListener('visibilitychange', onVis);
        if (!left && document.visibilityState === 'visible') note(PC_SMS_NOTE, 'is-warn');
      }, 1500);
    }

    function send(kind) {
      if (!validate()) return;
      var p = payload();
      if (kind === 'sms') {
        sendSms(p);
      } else {
        note('메일 앱이 열립니다. 열리지 않으면 <a href="mailto:' + p.mail + '">' + p.mail + '</a>으로 보내 주세요.', 'is-ok');
        window.location.href = mailUrl(p);
      }
    }

    if (qSmsBtn) qSmsBtn.addEventListener('click', function () { send('sms'); });
    if (qMailBtn) qMailBtn.addEventListener('click', function (e) { e.preventDefault(); send('mail'); });
    quoteForm.addEventListener('submit', function (e) { e.preventDefault(); send('mail'); });

    /* 진단기(#diagnostic) 등 다른 스크립트가 폼을 채울 때 쓰는 공개 함수 */
    function prefill(opts) {
      if (!opts) return false;
      if (fField && opts.field) {
        var want = String(opts.field).replace(/\s+/g, ' ').trim();
        for (var i = 0; i < fField.options.length; i++) {
          var label = fField.options[i].textContent.replace(/\s+/g, ' ').trim();
          if (label === want) { fField.selectedIndex = i; break; }
        }
      }
      if (fMsg && opts.summary) {
        var cur = val(fMsg);
        if (!cur) fMsg.value = opts.summary;
        else if (cur.indexOf('[스마트 진단]') >= 0) fMsg.value = opts.summary;
        else fMsg.value = cur.replace(/\s+$/, '') + '\n\n' + opts.summary;
      }
      note('진단 결과가 <b>문의 분야</b>와 <b>문의 내용</b>에 채워졌습니다. 성함 · 연락처 · 현장 주소만 확인해 주세요.', 'is-info');
      return true;
    }

    window.KSP = window.KSP || {};
    window.KSP.quote = { payload: payload, smsBody: smsBody, smsUrl: smsUrl, mailUrl: mailUrl, prefill: prefill };
  }
})();
