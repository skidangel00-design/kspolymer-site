/* =========================================================
   KS POLYMER — 시공사례 (365건) 필터 · 페이지네이션 · 라이트박스
   데이터: assets/data/cases.js  (window.KSP_DATA)
   ========================================================= */
(function () {
  var D = window.KSP_DATA;
  if (!D) return;

  var PER = 24;
  var grid = document.getElementById('cgrid');
  var pager = document.getElementById('pager');
  var countEl = document.getElementById('fcount');
  var chips = document.getElementById('mchips');
  var search = document.getElementById('fsearch');
  var citySel = document.getElementById('fcity');
  var sortSel = document.getElementById('fsort');

  var state = { m: 'all', city: 'all', q: '', sort: 'desc', page: 1 };

  var METHODS = [
    ['all', '전체'], ['complex', '복합시트방수'], ['polyurea', '폴리우레아'], ['urethane', '우레탄'],
    ['sheet', '시트방수'], ['acrylic', '아크릴인젝션'], ['epoxy', '에폭시라이닝'], ['etc', '기타']
  ];
  var counts = { all: D.cases.length };
  D.cases.forEach(function (c) { counts[c.m] = (counts[c.m] || 0) + 1; });

  function fmt(d) { return d.replace(/-/g, '.'); }
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  /* ---------- 필터 UI ---------- */
  if (chips) {
    chips.innerHTML = METHODS.map(function (m) {
      return '<button type="button" data-m="' + m[0] + '"' + (m[0] === 'all' ? ' class="is-on"' : '') + '>' +
        m[1] + '<em>' + (counts[m[0]] || 0) + '</em></button>';
    }).join('');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      state.m = b.getAttribute('data-m');
      state.page = 1;
      chips.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
      render();
    });
  }

  if (citySel) {
    var byProv = {};
    D.cities.forEach(function (c) { (byProv[c.p || '기타'] = byProv[c.p || '기타'] || []).push(c); });
    var html = '<option value="all">전체 지역</option>';
    Object.keys(byProv).sort().forEach(function (p) {
      html += '<optgroup label="' + esc(p) + '">';
      byProv[p].forEach(function (c) {
        html += '<option value="' + esc(c.n) + '">' + esc(c.n) + ' (' + c.c + ')</option>';
      });
      html += '</optgroup>';
    });
    citySel.innerHTML = html;
    citySel.addEventListener('change', function () {
      state.city = citySel.value; state.page = 1; render();
    });
  }

  if (search) {
    var t;
    search.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        state.q = search.value.trim().toLowerCase();
        state.page = 1;
        render();
      }, 180);
    });
  }
  if (sortSel) {
    sortSel.addEventListener('change', function () {
      state.sort = sortSel.value; state.page = 1; render();
    });
  }

  /* ---------- 필터링 ---------- */
  var filtered = [];
  function apply() {
    filtered = D.cases.filter(function (c) {
      if (state.m !== 'all' && c.m !== state.m) return false;
      if (state.city !== 'all' && c.city !== state.city) return false;
      if (state.q) {
        var hay = (c.t + ' ' + c.city + ' ' + c.prov + ' ' + c.b + ' ' + c.ml + ' ' + (c.nt || []).join(' ')).toLowerCase();
        if (hay.indexOf(state.q) === -1) return false;
      }
      return true;
    });
    if (state.sort === 'asc') {
      filtered.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    } else if (state.sort === 'photos') {
      filtered.sort(function (a, b) { return b.im.length - a.im.length; });
    }
    // desc: 데이터가 이미 최신순
  }

  /* ---------- 렌더 ---------- */
  function render() {
    apply();
    var total = filtered.length;
    var pages = Math.max(1, Math.ceil(total / PER));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PER;
    var slice = filtered.slice(start, start + PER);

    if (countEl) {
      var filteredNow = state.m !== 'all' || state.city !== 'all' || state.q;
      countEl.innerHTML = (filteredNow
        ? '전체 <b>' + D.cases.length + '</b>건 중 <b>' + total + '</b>건'
        : '전체 <b>' + total + '</b>건') +
        (state.city !== 'all' ? ' · ' + esc(state.city) : '') +
        (state.m !== 'all' ? ' · ' + esc((METHODS.filter(function (m) { return m[0] === state.m; })[0] || ['', ''])[1]) : '') +
        (state.q ? ' · “' + esc(state.q) + '”' : '');
    }

    if (!slice.length) {
      grid.innerHTML = '<div class="cgrid__empty"><b>조건에 맞는 사례가 없습니다.</b>지역이나 공법 필터를 바꿔 보세요.</div>';
    } else {
      grid.innerHTML = slice.map(function (c) {
        return '<article class="ccard" tabindex="0" role="button" data-id="' + c.id + '" aria-label="' + esc(c.t) + ' 사진 보기">' +
          '<div class="ccard__media">' +
          '<img class="ccard__ph" src="' + c.im[0] + '" alt="' + esc(c.t) + '" loading="lazy" decoding="async">' +
          '<span class="ccard__num">' + c.im.length + '장</span>' +
          '<div class="ccard__tags"><span class="tag tag--gold">' + esc(c.ml) + '</span>' +
          (c.city ? '<span class="tag">' + esc(c.city) + '</span>' : '') + '</div>' +
          '</div>' +
          '<h3 class="ccard__t">' + esc(c.t) + '</h3>' +
          '<p class="ccard__meta"><span>' + fmt(c.d) + '</span>' + (c.b ? '<i></i><span>' + esc(c.b) + '</span>' : '') + '</p>' +
          '</article>';
      }).join('');
    }

    renderPager(pages);
    syncUrl();
  }

  function renderPager(pages) {
    if (!pager) return;
    if (pages <= 1) { pager.innerHTML = ''; return; }
    var p = state.page;
    var list = [];
    list.push('<button type="button" data-p="' + (p - 1) + '" aria-label="이전 페이지"' + (p === 1 ? ' disabled' : '') + '>←</button>');
    var shown = {};
    [1, 2, p - 1, p, p + 1, pages - 1, pages].forEach(function (n) {
      if (n >= 1 && n <= pages) shown[n] = true;
    });
    var prev = 0;
    Object.keys(shown).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      if (prev && n - prev > 1) list.push('<button type="button" class="dots" tabindex="-1">…</button>');
      list.push('<button type="button" data-p="' + n + '"' + (n === p ? ' class="is-on"' : '') + ' aria-label="' + n + '페이지"' +
        (n === p ? ' aria-current="page"' : '') + '>' + n + '</button>');
      prev = n;
    });
    list.push('<button type="button" data-p="' + (p + 1) + '" aria-label="다음 페이지"' + (p === pages ? ' disabled' : '') + '>→</button>');
    pager.innerHTML = list.join('');
  }

  if (pager) {
    pager.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-p]');
      if (!b || b.disabled) return;
      var p = parseInt(b.getAttribute('data-p'), 10);
      if (!p || p === state.page) return;
      state.page = p;
      render();
      var top = document.getElementById('list-top');
      if (top) window.scrollTo({ top: top.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
    });
  }

  /* ---------- URL 동기화 ---------- */
  function syncUrl() {
    try {
      var q = [];
      if (state.m !== 'all') q.push('m=' + state.m);
      if (state.city !== 'all') q.push('city=' + encodeURIComponent(state.city));
      if (state.q) q.push('q=' + encodeURIComponent(state.q));
      if (state.sort !== 'desc') q.push('sort=' + state.sort);
      if (state.page > 1) q.push('p=' + state.page);
      history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : '') + '#list-top');
    } catch (e) { /* file:// 등에서 무시 */ }
  }

  function readUrl() {
    try {
      var s = location.search.slice(1);
      if (!s) return;
      s.split('&').forEach(function (kv) {
        var i = kv.indexOf('='), k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1));
        if (k === 'm' && counts[v]) state.m = v;
        if (k === 'city') state.city = v;
        if (k === 'q') state.q = v;
        if (k === 'sort') state.sort = v;
        if (k === 'p') state.page = Math.max(1, parseInt(v, 10) || 1);
      });
      if (chips) {
        chips.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('is-on', b.getAttribute('data-m') === state.m);
        });
      }
      if (search && state.q) search.value = state.q;
      if (citySel && state.city !== 'all') citySel.value = state.city;
      if (sortSel) sortSel.value = state.sort;
    } catch (e) { /* noop */ }
  }

  /* ---------- 라이트박스 ---------- */
  var lb = document.getElementById('lb');
  var lbTitle = document.getElementById('lbTitle');
  var lbMeta = document.getElementById('lbMeta');
  var lbImg = document.getElementById('lbImg');
  var lbCount = document.getElementById('lbCount');
  var lbThumbs = document.getElementById('lbThumbs');
  var lbNote = document.getElementById('lbNote');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var cur = null, idx = 0;

  function openCase(id) {
    cur = D.cases.filter(function (c) { return c.id === id; })[0];
    if (!cur || !lb) return;
    idx = 0;
    lbTitle.textContent = cur.t;
    lbMeta.innerHTML = '<span>' + fmt(cur.d) + '</span>' +
      (cur.city ? '<i></i><span>' + esc(cur.city) + '</span>' : '') +
      (cur.b ? '<i></i><span>' + esc(cur.b) + '</span>' : '') +
      '<i></i><span>' + esc(cur.ml) + '</span>';
    lbNote.textContent = cur.nt && cur.nt.length ? cur.nt.join(' · ') : '';
    lbNote.style.display = cur.nt && cur.nt.length ? '' : 'none';
    lbThumbs.innerHTML = cur.im.map(function (src, i) {
      return '<button type="button" data-i="' + i + '" aria-label="' + (i + 1) + '번 사진">' +
        '<img src="' + src + '" alt="" loading="lazy"></button>';
    }).join('');
    paint();
    lb.classList.add('is-open');
    document.body.classList.add('lb-open');
    document.getElementById('lbX').focus();
  }

  function paint() {
    if (!cur) return;
    lbImg.src = cur.im[idx];
    lbImg.alt = cur.t + ' 시공사진 ' + (idx + 1);
    lbCount.innerHTML = '<b>' + (idx + 1) + '</b> / ' + cur.im.length;
    lbPrev.disabled = idx === 0;
    lbNext.disabled = idx === cur.im.length - 1;
    lbThumbs.querySelectorAll('button').forEach(function (b, i) {
      b.classList.toggle('is-on', i === idx);
    });
    var on = lbThumbs.querySelectorAll('button')[idx];
    if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (cur.im[idx + 1]) { var pre = new Image(); pre.src = cur.im[idx + 1]; }
  }

  function go(n) {
    if (!cur) return;
    idx = Math.max(0, Math.min(cur.im.length - 1, n));
    paint();
  }

  function closeLb() {
    if (!lb) return;
    lb.classList.remove('is-open');
    document.body.classList.remove('lb-open');
    lbImg.src = '';
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.ccard');
      if (card) openCase(card.getAttribute('data-id'));
    });
    grid.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.ccard');
      if (!card) return;
      e.preventDefault();
      openCase(card.getAttribute('data-id'));
    });
  }
  if (lb) {
    document.getElementById('lbX').addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb__panel')) closeLb();
    });
    lbPrev.addEventListener('click', function () { go(idx - 1); });
    lbNext.addEventListener('click', function () { go(idx + 1); });
    lbThumbs.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (b) go(parseInt(b.getAttribute('data-i'), 10));
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') go(idx - 1);
      if (e.key === 'ArrowRight') go(idx + 1);
    });
    // 좌우 스와이프
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 48) go(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* ---------- 시작 ---------- */
  readUrl();
  render();
})();
