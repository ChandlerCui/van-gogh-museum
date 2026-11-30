/* ============================================================
   梵高线上博物馆 · 前端应用
   纯静态、hash 路由：#/ 首页 · #/period/N 展厅 · #/work/ID 作品页 · #/search/Q 搜索
   数据来自 js/data.js（由 tools/build.js 从 content/ 构建）
   ============================================================ */
(function () {
  'use strict';

  var VGM = window.VGM;
  var view = document.getElementById('view');
  var periodNav = document.getElementById('periodNav');
  var footerPeriods = document.getElementById('footerPeriods');
  var searchForm = document.getElementById('searchForm');
  var searchInput = document.getElementById('searchInput');
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxCount = document.getElementById('lightboxCount');
  var toTop = document.getElementById('toTop');

  var byId = {};
  VGM.works.forEach(function (w) { byId[w.id] = w; });
  var byPeriod = {};
  VGM.periods.forEach(function (p) { byPeriod[p.id] = p; });

  /* ———— 工具 ———— */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }
  function worksOf(pid) {
    return VGM.works.filter(function (w) { return w.period === pid; });
  }
  function para(text) {
    return String(text).split('\n').map(function (t) {
      return t.trim() ? '<p>' + esc(t) + '</p>' : '';
    }).join('');
  }
  /* 序章：首段开头的四位年份单独包裹，供大号年份排版使用 */
  function prefaceHtml(text) {
    var wrapped = false;
    return String(text).split('\n').map(function (t) {
      t = t.trim();
      if (!t) return '';
      var safe = esc(t);
      if (!wrapped) {
        wrapped = true;
        safe = safe.replace(/^(\d{4})/, '<span class="preface-year">$1</span>');
      }
      return '<p>' + safe + '</p>';
    }).join('');
  }

  /* ———— 导航与页脚 ———— */
  function buildNav() {
    periodNav.innerHTML = VGM.periods.map(function (p) {
      return '<a href="#/period/' + p.id + '" data-period="' + p.id + '" title="' + esc(p.title) + '">' +
        '<span class="nav-num">' + p.num + '</span>' +
        '<span class="nav-name">' + esc(p.short || p.title) + '</span>' +
        '<span class="nav-mini">' + esc(p.mini || p.short || p.title) + '</span></a>';
    }).join('');
    footerPeriods.innerHTML = VGM.periods.map(function (p) {
      return '<li><a href="#/period/' + p.id + '">' + p.num + '　' + esc(p.title) + '　<span style="opacity:.6">' + esc(p.years) + '</span></a></li>';
    }).join('');
  }
  function setActiveNav(pid) {
    Array.prototype.forEach.call(periodNav.querySelectorAll('a'), function (a) {
      a.classList.toggle('active', a.getAttribute('data-period') === String(pid));
    });
  }

  /* ———— 首页 ———— */
  function renderHome() {
    var heroWork = byId['p4-starry-night'] || VGM.works[0];
    var total = VGM.works.length;
    lbList = [];

    var total2 = VGM.periods.length;
    var timeline = VGM.periods.map(function (p, i) {
      return '<a class="timeline-item" style="--accent:' + p.accent + '" href="#/period/' + p.id + '">' +
        '<div class="timeline-index">' + pad(i + 1) + ' / ' + pad(total2) + '</div>' +
        '<div class="timeline-num">' + p.num + '</div>' +
        '<div class="timeline-title">' + esc(p.short || p.title) + '</div>' +
        '<div class="timeline-years">' + esc(p.years) + '</div>' +
        '<div class="timeline-count">' + (p.count ? p.count + ' 件作品' : '序章 · 暂无藏品') + '</div>' +
        '</a>';
    }).join('');

    var chapters = VGM.periods.map(function (p, i) {
      var cover = p.cover && byId[p.cover];
      var excerpt = p.preface.replace(/\n/g, '').slice(0, 84) + '……';
      return '<a class="chapter-card" href="#/period/' + p.id + '">' +
        '<figure class="chapter-fig' + (cover ? ' is-loading' : '') + '">' + (cover ? '<img src="' + cover.img.thumb + '" alt="' + esc(cover.zh) + '" loading="lazy" decoding="async">' : '') +
        '<span class="chapter-badge">' + p.num + '</span></figure>' +
        '<div class="chapter-body">' +
        '<div class="chapter-title">' + esc(p.title) + '</div>' +
        '<div class="chapter-meta">' + esc(p.years) + ' · ' + esc(p.places) + '</div>' +
        '<div class="chapter-excerpt">' + esc(excerpt) + '</div>' +
        '<div class="chapter-more">进入展厅 →</div>' +
        '</div></a>';
    }).join('');

    view.innerHTML =
      '<section class="hero">' +
        '<div class="hero-grid">' +
          '<div class="hero-copy">' +
            '<div class="kicker">一八八〇 — 一八九〇 · 七个展厅</div>' +
            '<h1><span class="line"><span>梵高的<em>十年</em></span></span><span class="line"><span>与七个展厅</span></span></h1>' +
            '<div class="hero-rule" aria-hidden="true"></div>' +
            '<p class="lead">从二十七岁在矿区拿起铅笔，到三十七岁倒在奥维尔的麦田边——文森特·梵高的创作生涯只有十年，却辗转七处居所，换了七种颜色。本馆按时间顺序将其分为七个时期，每章一篇序，每件作品皆有创作背景与赏析。</p>' +
            '<blockquote class="hero-quote">我想用作品打动人。我想让他们说：这个人感受得很深，这个人爱得很深。<small>—— 文森特·梵高，1880年7月，致提奥的信</small></blockquote>' +
            '<div class="hero-actions">' +
              '<a class="btn primary" href="#/period/1">从第一展厅开始</a>' +
              (heroWork ? '<a class="btn" href="#/work/' + heroWork.id + '">直达《星月夜》</a>' : '') +
            '</div>' +
          '</div>' +
          '<figure class="hero-fig">' +
            '<div class="frame"><img src="' + (heroWork.img.hero || heroWork.img.detail) + '" alt="' + esc(heroWork.zh) + '" decoding="async" fetchpriority="high"></div>' +
            '<figcaption><span class="fig-index">图 01</span><span>' + esc(heroWork.zh) + ' · ' + esc(heroWork.date) + ' · ' + esc(heroWork.location) + '</span></figcaption>' +
          '</figure>' +
        '</div>' +
        '<div class="hero-meta">' +
          '<div class="stat"><b data-count="' + total + '">' + total + '</b><span>件作品</span></div>' +
          '<div class="stat"><b data-count="' + total2 + '" data-pad="1">' + pad(total2) + '</b><span>个展厅</span></div>' +
          '<div class="stat"><b>1880—1890</b><span>创作生涯</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="section route-band">' +
        '<div class="section-head"><h2 class="section-title">参观动线</h2><span class="section-sub">共 ' + total + ' 件作品 · 1880—1890</span></div>' +
        '<nav class="timeline">' + timeline + '</nav>' +
      '</section>' +

      '<section class="section" style="padding-top:10px">' +
        '<div class="section-head"><h2 class="section-title">七个展厅</h2><span class="section-sub">点击进入 · 每章一篇序</span></div>' +
        '<div class="chapters-grid">' + chapters + '</div>' +
      '</section>';

    document.title = '梵高线上博物馆 · Van Gogh Online Museum';
    setActiveNav(null);
  }

  /* ———— 展厅页 ———— */
  function renderPeriod(pid) {
    var p = byPeriod[pid];
    if (!p) { location.hash = '#/'; return; }

    var list = worksOf(pid);
    lbList = [];
    var prev = VGM.periods.filter(function (x) { return x.id < p.id; }).pop();
    var next = VGM.periods.filter(function (x) { return x.id > p.id; })[0];
    var cards = list.map(function (w, i) {
      return '<a class="work-card" href="#/work/' + w.id + '">' +
        '<figure class="work-card-fig is-loading">' +
          '<img src="' + w.img.thumb + '" alt="' + esc(w.zh) + '" loading="lazy" decoding="async">' +
        '</figure>' +
        '<div class="work-card-body">' +
          '<div class="work-card-line"><span class="work-index">图 ' + pad(i + 1) + '</span>' +
            (w.featured ? '<span class="tag-featured">馆藏代表作</span>' : '') +
          '</div>' +
          '<h3>' + esc(w.zh) + '</h3>' +
          '<p class="work-card-en">' + esc(w.en) + '</p>' +
          '<p class="work-card-meta">' + esc(w.date) + ' · ' + esc(w.location) + '</p>' +
        '</div></a>';
    }).join('');

    var cover = p.cover ? byId[p.cover] : null;
    var nextCover = next && next.cover ? byId[next.cover] : null;

    view.innerHTML =
      '<div class="chapter-bar" aria-hidden="true">' +
        '<div class="chapter-bar-inner">' +
          '<span class="b-num" style="color:' + p.accent + '">' + p.num + '</span>' +
          '<span class="b-title">' + esc(p.title) + '</span>' +
          '<span class="b-meta">' + esc(p.years) + ' · ' + list.length + ' 件</span>' +
          '<span class="b-nav">' +
            (prev ? '<a href="#/period/' + prev.id + '" title="上一展厅：' + esc(prev.title) + '">←</a>' : '') +
            (next ? '<a href="#/period/' + next.id + '" title="下一展厅：' + esc(next.title) + '">→</a>' : '') +
          '</span>' +
        '</div>' +
        '<span class="b-line" aria-hidden="true"></span>' +
      '</div>' +

      '<section class="period-hero">' +
        '<div class="chapter-head">' +
          '<div class="chapter-copy">' +
            '<div class="kicker">第 ' + p.id + ' 章 · 共 ' + VGM.periods.length + ' 章</div>' +
            '<div class="num"><span>' + p.num + '</span></div>' +
            '<h1 style="color:' + p.accent + '"><span class="line"><span>' + esc(p.title) + '</span></span></h1>' +
            '<div class="en">' + esc(p.en) + '</div>' +
            '<div class="hero-rule" aria-hidden="true"></div>' +
            '<div class="meta-line"><span><b>' + esc(p.years) + '</b></span><span>' + esc(p.places) + '</span><span>' + list.length + ' 件作品</span></div>' +
          '</div>' +
          (cover
            ? '<figure class="chapter-cover">' +
                '<div class="frame" style="--ar:' + (cover.img.w / cover.img.h).toFixed(4) + '">' +
                  '<img src="' + cover.img.thumb + '" data-hi="' + (cover.img.hero || cover.img.detail) + '" alt="' + esc(cover.zh) + '" decoding="async">' +
                '</div>' +
                '<figcaption><span>' + esc(cover.zh) + '</span><span>' + esc(cover.date) + '</span></figcaption>' +
              '</figure>'
            : '') +
        '</div>' +
      '</section>' +

      (prev || next
        ? '<nav class="period-switch">' +
            (prev ? '<a class="btn" href="#/period/' + prev.id + '"><span class="dir">← 上一展厅</span><span class="name">' + esc(prev.title) + '</span></a>' : '') +
            (next ? '<a class="btn next" href="#/period/' + next.id + '"><span class="dir">下一展厅 →</span><span class="name">' + esc(next.title) + '</span></a>' : '') +
          '</nav>'
        : '') +

      '<section class="preface">' +
        '<h2>序</h2>' +
        prefaceHtml(p.preface) +
        '<p class="preface-sign">—— 本时期导览</p>' +
      '</section>' +

      '<section class="section" style="padding-top:26px">' +
        '<div class="section-head"><h2 class="section-title" style="color:' + p.accent + '">作品陈列</h2><span class="section-sub">' + (list.length ? '按创作时间排序 · 共 ' + list.length + ' 件' : '本展厅暂无藏品') + '</span></div>' +
        (list.length
          ? '<div class="works-grid">' + cards + '</div>'
          : '<div class="hall-empty">' +
              '<p>这一时期的作品以素描、水彩与小幅油画为主，本馆藏品暂未覆盖这段行程。</p>' +
              '<p>序章已经把这段路讲完：他在安特卫普第一次撞见鲁本斯的红、第一次把日本浮世绘贴满墙壁，也第一次决定把自己画面里的泥土味调亮。</p>' +
              (next ? '<a class="btn primary" href="#/period/' + next.id + '">前往 ' + esc(next.title) + ' →</a>' : '') +
            '</div>') +
      '</section>' +

      (next
        ? '<a class="chapter-next" href="#/period/' + next.id + '">' +
            (nextCover
              ? '<figure class="chapter-next-fig"><img src="' + (nextCover.img.thumb || nextCover.img.hero) + '" alt="' + esc(nextCover.zh) + '" loading="lazy" decoding="async"></figure>'
              : '') +
            '<div class="chapter-next-body">' +
              '<span class="dir">下一章 · 第 ' + next.id + ' 章</span>' +
              '<strong>' + next.num + '　' + esc(next.title) + '</strong>' +
              '<span class="yrs">' + esc(next.years) + '　' + esc(next.places) + '</span>' +
              '<span class="go">进入展厅<span class="arrow">→</span></span>' +
            '</div>' +
          '</a>'
        : '');

    document.title = p.num + ' ' + p.title + '（' + p.years + '）· 梵高线上博物馆';
    setActiveNav(pid);
  }

  /* ———— 作品页 ———— */
  function renderWork(id) {
    var w = byId[id];
    if (!w) { location.hash = '#/'; return; }
    var p = byPeriod[w.period];
    var list = worksOf(w.period);
    var i = list.indexOf(w);
    var prev = list[i - 1];
    var next = list[i + 1];

    var interp =
      '<div class="interp">' +
      (w.interp.background
        ? '<h2>创作背景</h2>' + para(w.interp.background)
        : '') +
      (w.interp.analysis
        ? '<h2>作品赏析</h2>' + para(w.interp.analysis)
        : '') +
      (w.interp.note
        ? '<h2>简注</h2>' + para(w.interp.note)
        : '') +
      '</div>';

    lbList = list.map(function (x) {
      return { zoom: x.img.zoom, zh: x.zh, cap: x.en + ' · ' + x.date };
    });
    lbIndex = i < 0 ? 0 : i;

    view.innerHTML =
      '<article class="work-page">' +
        '<div class="work-layout">' +
          '<figure class="work-fig">' +
            '<div class="frame is-loading" data-idx="' + (i < 0 ? 0 : i) + '" data-zoom="' + w.img.zoom + '" data-zh="' + esc(w.zh) + '" data-cap="' + esc(w.en + ' · ' + w.date) + '">' +
              '<img src="' + w.img.detail + '" alt="' + esc(w.zh) + '" decoding="async" fetchpriority="high">' +
              '<span class="zoom-hint">点击放大观看</span>' +
            '</div>' +
            '<figcaption>' + esc(w.img.credit) + '</figcaption>' +
          '</figure>' +
          '<div class="work-info">' +
            '<div class="crumb"><a href="#/period/' + p.id + '">' + p.num + ' ' + esc(p.title) + '</a> ／ 作品</div>' +
            '<h1>' + esc(w.zh) + '</h1>' +
            '<div class="en">' + esc(w.en) + '</div>' +
            '<div class="meta-table">' +
              '<div class="row"><span class="k">年代</span><span class="v">' + esc(w.date) + '</span></div>' +
              '<div class="row"><span class="k">媒介</span><span class="v">' + esc(w.medium) + '</span></div>' +
              (w.dims ? '<div class="row"><span class="k">尺寸</span><span class="v">' + esc(w.dims) + '</span></div>' : '') +
              '<div class="row"><span class="k">现藏</span><span class="v">' + esc(w.location) + '</span></div>' +
            '</div>' +
            interp +
            '<nav class="work-nav">' +
              (prev
                ? '<a href="#/work/' + prev.id + '"><span class="dir">← 上一件</span>' + esc(prev.zh) + '</a>'
                : '<a href="#/period/' + p.id + '"><span class="dir">← 回到展厅</span>' + esc(p.title) + '作品陈列</a>') +
              (next
                ? '<a class="next" href="#/work/' + next.id + '"><span class="dir">下一件 →</span>' + esc(next.zh) + '</a>'
                : '<a class="next" href="#/period/' + p.id + '"><span class="dir">回到展厅 →</span>' + esc(p.title) + '作品陈列</a>') +
            '</nav>' +
          '</div>' +
        '</div>' +
      '</article>';

    document.title = w.zh + '（' + w.date + '）· 梵高线上博物馆';
    setActiveNav(w.period);
  }

  /* ———— 搜索页 ———— */
  function renderSearch(q) {
    var kw = (q || '').trim().toLowerCase();
    lbList = [];
    var hits = kw
      ? VGM.works.filter(function (w) {
          return (w.zh + ' ' + w.en + ' ' + w.date + ' ' + w.location + ' ' + byPeriod[w.period].title).toLowerCase().indexOf(kw) > -1;
        })
      : [];

    var cards = hits.map(function (w) {
      var p = byPeriod[w.period];
      return '<a class="work-card" href="#/work/' + w.id + '">' +
        '<figure class="work-card-fig is-loading">' +
          '<img src="' + w.img.thumb + '" alt="' + esc(w.zh) + '" loading="lazy" decoding="async">' +
        '</figure>' +
        '<div class="work-card-body">' +
          '<p class="work-card-meta" style="margin:0 0 6px">' + p.num + ' ' + esc(p.title) + '</p>' +
          '<h3>' + esc(w.zh) + '</h3>' +
          '<p class="work-card-en">' + esc(w.en) + '</p>' +
          '<p class="work-card-meta">' + esc(w.date) + ' · ' + esc(w.location) + '</p>' +
        '</div></a>';
    }).join('');

    view.innerHTML =
      '<section class="search-page">' +
        '<div class="search-head">' +
          '<div class="kicker">馆内检索</div>' +
          '<h1>“' + esc(q) + '” 的检索结果</h1>' +
        '</div>' +
        (hits.length
          ? '<div class="works-grid">' + cards + '</div>'
          : '<p class="search-empty">未找到相关作品。可尝试作品名（如“向日葵”）、馆藏地（如“奥赛”）或时期（如“阿尔勒”）。</p>') +
      '</section>';

    document.title = '搜索：' + q + ' · 梵高线上博物馆';
    setActiveNav(null);
  }

  /* ———— 灯箱：同一展厅内左右翻看 ———— */
  var lbList = [], lbIndex = 0;
  function paintLightbox() {
    var it = lbList[lbIndex];
    if (!it) return;
    lightboxImg.src = it.zoom;
    lightboxImg.alt = it.zh;
    lightboxCaption.textContent = it.zh + '　' + it.cap;
    var many = lbList.length > 1;
    lightboxCount.textContent = many ? (lbIndex + 1) + ' / ' + lbList.length : '';
    lightboxPrev.hidden = !many;
    lightboxNext.hidden = !many;
  }
  function openLightbox(idx) {
    if (!lbList.length) return;
    lbIndex = Math.max(0, Math.min(lbList.length - 1, idx || 0));
    paintLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function stepLightbox(d) {
    if (lbList.length < 2) return;
    lbIndex = (lbIndex + d + lbList.length) % lbList.length;
    paintLightbox();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target.closest('.lightbox-close')) closeLightbox();
    else if (e.target.closest('#lightboxPrev')) stepLightbox(-1);
    else if (e.target.closest('#lightboxNext')) stepLightbox(1);
  });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* ———— 图片骨架：加载完成后淡入，避免慢图留下白块 ———— */
  function markLoaded(img) {
    var box = img.closest('.is-loading');
    if (box) box.classList.add('is-loaded');
  }
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IMG') markLoaded(e.target);
  }, true);
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') markLoaded(e.target);
  }, true);
  function settleImages() {
    Array.prototype.forEach.call(view.querySelectorAll('.is-loading img'), function (im) {
      if (im.complete && im.naturalWidth > 0) markLoaded(im);
    });
  }
  /* 展厅封面先用本地缩略图顶上，高清图到达后再静默替换，避免空白等待 */
  function upgradeCovers() {
    Array.prototype.forEach.call(view.querySelectorAll('.chapter-cover img[data-hi]'), function (im) {
      var hi = im.getAttribute('data-hi');
      if (!hi || hi === im.getAttribute('src')) return;
      var probe = new Image();
      probe.onload = function () { im.src = hi; };
      probe.src = hi;
    });
  }

  /* ———— 事件与路由 ———— */
  view.addEventListener('click', function (e) {
    var frame = e.target.closest('.work-fig .frame');
    if (frame) openLightbox(parseInt(frame.getAttribute('data-idx'), 10) || 0);
    var cardFig = e.target.closest('.work-card-fig');
    if (cardFig) {
      var card = e.target.closest('.work-card');
      if (card) location.hash = '#/work/' + card.getAttribute('href').replace('#/work/', '');
    }
  });

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = searchInput.value.trim();
    location.hash = q ? '#/search/' + encodeURIComponent(q) : '#/';
  });

  /* ———— 路由 ———— */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heroFrame = null;
  var chapterBar = null;
  var chapterHero = null;
  var chapterWorks = null;
  var chapterTitleTop = 0;

  function fmtNum(n, pad) {
    if (!pad) return String(n);
    return n < 10 ? '0' + n : String(n);
  }

  /* 首页数字从 0 递进到位，只在首屏可见时播放一次 */
  function countUpStats() {
    var nums = view.querySelectorAll('.hero-meta b[data-count]');
    Array.prototype.forEach.call(nums, function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      var pad = el.getAttribute('data-pad') === '1';
      if (reduceMotion || !window.requestAnimationFrame || isNaN(target)) {
        el.textContent = fmtNum(target, pad);
        return;
      }
      var t0 = 0;
      var dur = 880;
      requestAnimationFrame(function tick(now) {
        if (!t0) t0 = now;
        var t = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmtNum(Math.round(target * eased), pad);
        if (t < 1) requestAnimationFrame(tick);
      });
    });
  }

  function route() {
    var render = function () {
      var h = location.hash || '#/';
      var m;
      if (h === '#/' || h === '#') renderHome();
      else if ((m = h.match(/^#\/period\/(\d+)$/))) renderPeriod(parseInt(m[1], 10));
      else if ((m = h.match(/^#\/work\/([A-Za-z0-9_-]+)$/))) renderWork(m[1]);
      else if ((m = h.match(/^#\/search\/(.+)$/))) renderSearch(decodeURIComponent(m[1]));
      else renderHome();
      window.scrollTo(0, 0);
      settleImages();
      upgradeCovers();
      heroFrame = view.querySelector('.hero-fig .frame');
      chapterBar = view.querySelector('.chapter-bar');
      chapterHero = view.querySelector('.period-hero');
      chapterWorks = view.querySelector('.works-grid') || view.querySelector('.hall-empty');
      var h1 = view.querySelector('.period-hero h1');
      chapterTitleTop = h1 ? h1.getBoundingClientRect().top + window.scrollY : 0;
      countUpStats();
      onScroll();
    };
    /* 支持时用 View Transitions 做页面间的交叉淡入，不支持则直接切换 */
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(render);
    } else {
      render();
    }
  }

  buildNav();
  window.addEventListener('hashchange', route);
  route();

  /* ———— 顶栏滚动态、阅读进度、首屏视差、回顶按钮 ———— */
  var siteHeader = document.querySelector('.site-header');
  var scrollProgress = document.querySelector('.scroll-progress');
  function onScroll() {
    var y = window.scrollY || 0;
    if (siteHeader) siteHeader.classList.toggle('scrolled', y > 8);
    if (scrollProgress) {
      var range = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = range > 0 ? y / range : 0;
      document.documentElement.style.setProperty('--progress', Math.min(1, Math.max(0, ratio)).toFixed(4));
    }
    if (heroFrame && !reduceMotion && window.innerWidth > 1024) {
      heroFrame.style.transform = 'translate3d(0,' + (Math.min(y, 720) * 0.075).toFixed(1) + 'px,0)';
    }
    /* 展厅页：大标题滚到顶栏下方时，缩成左上角的吸顶条 */
    if (chapterBar && chapterHero && chapterTitleTop) {
      var headH = siteHeader ? siteHeader.offsetHeight : 0;
      var t = Math.max(0, Math.min(1, (y + headH + 10 - chapterTitleTop) / (reduceMotion ? 1 : 250)));
      chapterBar.style.top = headH + 'px';
      chapterBar.style.setProperty('--t', t.toFixed(3));
      chapterBar.classList.toggle('on', t > 0.01);
      chapterHero.style.setProperty('--t', t.toFixed(3));
      if (chapterWorks) {
        var wt = chapterWorks.offsetTop;
        var wh = chapterWorks.offsetHeight || 1;
        var read = Math.max(0, Math.min(1, (y + window.innerHeight * 0.5 - wt) / wh));
        chapterBar.style.setProperty('--read', read.toFixed(4));
      }
    }
    if (toTop) toTop.classList.toggle('show', y > 760);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
  onScroll();
})();
