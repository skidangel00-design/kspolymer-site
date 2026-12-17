/* =========================================================
   KS POLYMER — 접속 기기 언어 자동 번역 (Google 번역)
   ---------------------------------------------------------
   · 접속 기기의 navigator.languages 를 읽어, 한국어가 아니면
     같은 나라 언어로 페이지 전체를 보여 준다.
   · 한국어 사용자와 검색엔진 크롤러는 원문 그대로 본다(번역 안 함).
   · 사용자가 언어를 직접 고르면 localStorage 에 남겨
     다음 페이지에서도 그 선택을 지킨다. (?lang=xx 로도 지정 가능)
   head 에서 동기 실행되어, Google 번역 요소가 뜨기 전에
   googtrans 쿠키를 먼저 심는다.
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'ksp_lang_manual';

  /* Google 번역이 지원하는 언어 코드 (원문은 한국어) */
  var SUP = 'af sq am ar hy az eu be bn bs bg ca ceb zh-CN zh-TW co hr cs da nl en eo et fi fr fy gl ka de el gu ht ha haw iw hi hmn hu is ig id ga it ja jw kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no ny or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so es su sw sv tg ta te th ti tr tk uk ur ug uz vi cy xh yi yo zu tl';
  var SUP_LIST = SUP.split(' ');

  function isSup(code) { return SUP_LIST.indexOf(code) !== -1; }

  /* 브라우저 언어 태그 → Google 번역 코드 */
  function tag2code(tag) {
    var t = String(tag || '').toLowerCase().replace(/_/g, '-');
    if (!t) return '';
    if (t === 'cimode' || t === 'und' || t === 'zxx') return '';
    if (t.indexOf('zh') === 0) return /hant|tw|hk|mo|cn-hant/.test(t) ? 'zh-TW' : 'zh-CN';
    if (t.indexOf('nb') === 0 || t.indexOf('nn') === 0) return 'no';
    if (t.indexOf('in') === 0) return 'id';
    if (t.indexOf('he') === 0 || t.indexOf('iw') === 0) return 'iw';
    if (t.indexOf('fil') === 0 || t.indexOf('tl') === 0) return 'tl';
    if (/^(en|pt|es|fr|de|ar|ru|sv|da|fi|it|nl|pl|tr|vi|th|id|ms|ja|ko)(-|$)/.test(t)) {
      return t.split('-')[0];
    }
    var p = t.split('-')[0];
    return isSup(p) ? p : '';
  }

  /* 언어 목록에서 첫 번째로 지원되는 언어. 한국어가 먼저면 원문. */
  function pickLang(list) {
    list = list || [];
    for (var i = 0; i < list.length; i++) {
      var c = tag2code(list[i]);
      if (!c) continue;
      if (c === 'ko') return 'ko';
      if (isSup(c)) return c;
    }
    return 'en'; /* 미지원 외국어는 영어 */
  }

  function detectLang() {
    var list = [];
    try {
      if (navigator.languages && navigator.languages.length) list = navigator.languages;
      else if (navigator.language) list = [navigator.language];
      else if (navigator.userLanguage) list = [navigator.userLanguage];
    } catch (e) {}
    return pickLang(list);
  }

  /* 검색엔진·미리보기 봇은 원문(한국어)만 본다 */
  function isBot() {
    try {
      return /bot|crawler|spider|slurp|yandex|bingpreview|googlebot|baidu|duckduck|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|headlesschrome|lighthouse|pagespeed|gtmetrix|chrome-lighthouse|google-inspectiontool|apis-google|mediapartners-google|feedfetcher/i
        .test(navigator.userAgent || '');
    } catch (e) { return false; }
  }

  function readManual() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function saveManual(code) {
    try { localStorage.setItem(KEY, code); } catch (e) {}
  }

  function urlLang() {
    try {
      var m = location.search.match(/[?&]lang=([^&]*)/);
      if (!m) return '';
      var v = decodeURIComponent(m[1]).replace(/_/g, '-');
      if (v === 'ko' || v === 'kr') return 'ko';
      if (isSup(v)) return v;
      var mapped = tag2code(v);
      return mapped && isSup(mapped) ? mapped : '';
    } catch (e) { return ''; }
  }

  function stripUrlLang(href) {
    try {
      var u = new URL(href);
      u.searchParams.delete('lang');
      return u.toString();
    } catch (e) {
      return String(href).replace(/([?&])lang=[^&]*/g, '').replace(/[?&]$/, '');
    }
  }

  /* googtrans 쿠키 — 구글 번역 요소가 이 값을 읽어 자동 번역한다 */
  function setCookie(code) {
    if (!/^https?:/.test(location.protocol)) return; /* file:// 미리보기 등 */
    var host = location.hostname;
    var expire = ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var val = (code && code !== 'ko') ? '/ko/' + code : '';
    var domains = ['', ';domain=' + host, ';domain=.' + host];
    for (var i = 0; i < domains.length; i++) {
      document.cookie = 'googtrans=' + val + ';path=/' + domains[i] + (val ? ';max-age=31536000' : expire);
    }
  }

  /* ---------- 판정 ---------- */
  var code, manual = false;
  var fromUrl = urlLang();
  var stored = readManual();

  if (fromUrl) { code = fromUrl; manual = true; saveManual(code); }
  else if (stored && (stored === 'ko' || isSup(stored))) { code = stored; manual = true; }
  else if (isBot()) { code = 'ko'; }
  else { code = detectLang(); }

  setCookie(code);

  function setLang(next) {
    if (next !== 'ko' && !isSup(next)) next = 'en';
    saveManual(next);          /* 수동 선택은 다음 방문에도 유지 */
    setCookie(next);
    var href = location.href;
    if (/[?&]lang=/.test(href)) href = stripUrlLang(href);
    try { location.replace(href); } catch (e) { location.reload(); }
  }

  try {
    var root = document.documentElement;
    root.setAttribute('data-i18n', code);
    root.setAttribute('data-i18n-manual', manual ? '1' : '0');
  } catch (e) {}

  window.KSP_I18N = {
    lang: code,
    manual: manual,
    supported: SUP_LIST,
    detect: detectLang,
    detectFrom: pickLang,   /* 검증용: 임의의 언어 목록으로 판정 */
    map: tag2code,          /* 검증용: 브라우저 태그 → 번역 코드 */
    set: setLang,
    isSupported: isSup
  };
})();
