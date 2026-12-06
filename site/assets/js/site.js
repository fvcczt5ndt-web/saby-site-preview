/* SABY: vanilla JS, no dependencies.
   All copy comes from en-content.js / ar-content.js; this file renders it,
   switches language, and drives the four pieces of motion the page uses:
     1. one entrance for the hero claim and its proof panel
     2. reveal-on-first-read for each section
     3. the project screenshot pans while its panel is on screen
     4. the approach bar fills as the four steps are read
   Every one of them is skipped under prefers-reduced-motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  var C = window.SABY_CONTENT;
  if (!C) return;

  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var mqCoarse = matchMedia('(pointer: coarse)');
  var reduce = mqReduce.matches;
  var lang = root.lang === 'ar' ? 'ar' : 'en';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var get = function (o, p) { return p.split('.').reduce(function (a, k) { return a && a[k]; }, o); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* "plain *marked* plain" into html, with the marked run in the brand accent */
  function marked(str) {
    return String(str || '').split(/(\*[^*]+\*)/).filter(Boolean).map(function (s) {
      return s.charAt(0) === '*'
        ? '<span class="acc">' + esc(s.slice(1, -1)) + '</span>'
        : esc(s);
    }).join('');
  }

  /* ---------------------------------------------------------------- render */
  function render(l) {
    lang = l;
    var t = C[l];
    root.lang = t.lang;
    root.dir = t.dir;
    document.title = t.meta.title;
    var d = $('meta[name=description]');
    if (d) d.setAttribute('content', t.meta.desc);

    $$('[data-t]').forEach(function (e) { e.textContent = get(t, e.dataset.t) || ''; });
    $$('[data-html]').forEach(function (e) { e.innerHTML = marked(get(t, e.dataset.html)); });
    $$('[data-a]').forEach(function (e) {
      var p = e.dataset.a.split(':');
      e.setAttribute(p[0], get(t, p[1]) || '');
    });

    /* navigation, in the header and in the mobile menu */
    var links = t.nav.links.map(function (a) {
      return '<a href="' + esc(a.href) + '">' + esc(a.text) + '</a>';
    }).join('');
    $('#navLinks').innerHTML = links;
    $('#menuLinks').innerHTML = links;

    /* company: statement paragraphs and the four build tracks */
    $('#companyBody').innerHTML = t.company.body.map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('');
    $('#tracks').innerHTML = t.company.tracks.map(function (c) {
      return '<li><h3 class="tracks__t">' + esc(c.t) + '</h3>' +
             '<p class="tracks__d">' + esc(c.d) + '</p></li>';
    }).join('');

    /* the hero repeats the four tracks as one line, so the offer is visible
       without scrolling; same source as the company ledger, never a second list */
    $('#heroList').innerHTML = t.company.tracks.map(function (c) {
      return '<li>' + esc(c.t) + '</li>';
    }).join('');

    /* work: the published project, the notary outline, the site and app index */
    var f = t.work.featured;
    $('#featureModules').innerHTML = f.modules.map(function (m) {
      return '<li>' + esc(m) + '</li>';
    }).join('');
    var fl = $('#featureLink');
    fl.href = f.href;
    $('.proof .link-out').href = f.href;
    $('.shots__wide .shot__img').alt = f.altWide;
    $('.shots__phone .shot__img').alt = f.altPhone;
    $('.shots__detail .shot__img').alt = f.altDetail;
    $('.proof__img').alt = t.hero.proofAlt;

    $('#blueprintList').innerHTML = t.work.second.fields.map(function (x) {
      return '<div><dt>' + esc(x.k) + '</dt><dd>' + esc(x.v) + '</dd></div>';
    }).join('');

    $('#workIndex').innerHTML = t.work.items.map(function (c) {
      return '<li data-reveal><h4 class="index__t">' + esc(c.t) + '</h4>' +
             '<p class="index__d">' + esc(c.d) + '</p></li>';
    }).join('');

    /* capabilities */
    $('#specs').innerHTML = t.build.groups.map(function (g) {
      return '<div class="spec" data-reveal><h3 class="spec__t">' + esc(g.t) + '</h3><ul>' +
             g.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') +
             '</ul></div>';
    }).join('');

    /* approach */
    $('#steps').innerHTML = t.approach.steps.map(function (s) {
      return '<li><h3 class="steps__t">' + esc(s.t) + '</h3>' +
             '<p class="steps__d">' + esc(s.d) + '</p></li>';
    }).join('');

    /* contact: the phone and email already in the markup, kept in one place */
    var mail = 'mailto:' + t.contact.email;
    var tel = 'tel:' + t.contact.phone.replace(/[^\d+]/g, '');
    $$('.contact-email,.menu-email').forEach(function (a) { a.textContent = t.contact.email; a.href = mail; });
    $$('.contact-phone,.menu-phone').forEach(function (a) { a.textContent = t.contact.phone; a.href = tel; });
    $('#mailBtn').href = mail;

    stagger();
    watchReveals();
    measure();
    onScroll();
  }

  /* ------------------------------------------------------- reveal on read */
  var io = null;
  function stagger() {
    ['.tracks li', '.index li', '.spec', '.steps li'].forEach(function (sel) {
      $$(sel).forEach(function (e, i) { e.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms'); });
    });
    $$('.hero__say > *').forEach(function (e, i) {
      e.style.setProperty('--d', (60 + i * 70) + 'ms');
    });
  }
  function revealVisible() {
    $$('[data-reveal]:not(.in)').forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) e.classList.add('in');
    });
  }
  function watchReveals() {
    if (io) io.disconnect();
    var items = $$('[data-reveal]');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------- header + scroll state */
  var head = $('#head'), hero = $('.hero'), menu = $('#menu'), burger = $('#burger');
  var navAnchors = [], sections = [], lastY = 0, ticking = false;
  var heroEnd = 0, headH = 68;

  var railEl = $('.steps-rail'), progEl = $('#stepsProgress'), stepEls = [];
  var shotFrame = null, shotImg = null, shotRange = 0;

  function measure() {
    headH = head.offsetHeight || 68;
    heroEnd = hero.offsetHeight - headH;
    navAnchors = $$('#navLinks a');
    sections = navAnchors.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    stepEls = $$('.steps li');
    shotFrame = $('.shots__wide .shot__frame');
    shotImg = $('.shots__wide .shot__img');
    shotRange = 0;
    if (shotFrame && shotImg && shotImg.naturalWidth) {
      var w = shotFrame.clientWidth;
      var h = w * (shotImg.naturalHeight / shotImg.naturalWidth);
      shotRange = Math.max(0, h - shotFrame.clientHeight);
    }
    if (shotImg && !shotImg.naturalWidth && !shotImg.dataset.wired) {
      shotImg.dataset.wired = '1';
      shotImg.addEventListener('load', function () { measure(); queue(); });
    }
    if (shotImg && (reduce || innerWidth <= 900)) shotImg.style.transform = '';
  }

  function onScroll() {
    var y = scrollY, vh = innerHeight;

    head.classList.toggle('is-solid', y > heroEnd);
    head.classList.toggle('is-up', y > lastY && y > vh && !menu.classList.contains('is-open'));
    lastY = y;

    revealVisible();

    /* current section in the header navigation */
    var cur = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= vh * 0.42) cur = i;
    });
    navAnchors.forEach(function (a, i) {
      if (i === cur) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });

    if (reduce) return;

    /* the project screenshot pans only while its frame is on screen */
    if (shotFrame && shotRange > 0 && innerWidth > 900) {
      var r = shotFrame.getBoundingClientRect();
      if (r.bottom > -200 && r.top < vh + 200) {
        var p = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.7), 0, 1);
        shotImg.style.transform = 'translate3d(0,' + (-shotRange * p).toFixed(1) + 'px,0)';
      } else if (shotImg.style.transform) {
        /* off screen: park the crop at the top, so the frame is never left empty */
        shotImg.style.transform = '';
      }
    }

    /* the approach bar fills across the four steps, at reading pace:
       the rail is short and horizontal on wide screens, tall on narrow ones,
       so the span is whichever of the two is the slower, calmer fill */
    if (railEl && progEl) {
      var rr = railEl.getBoundingClientRect();
      var span = Math.max(rr.height * 0.75, vh * 0.42);
      var p2 = clamp((vh * 0.85 - rr.top) / span, 0, 1);
      progEl.style.setProperty('--p', p2.toFixed(3));
      stepEls.forEach(function (s, i) {
        s.classList.toggle('is-on', p2 >= i / stepEls.length + 0.04);
      });
    }
  }

  function queue() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', function () { measure(); queue(); }, { passive: true });

  /* ------------------------------------------------------------- the menu */
  var lastFocus = null, menuTimer = 0;
  function setMenu(open) {
    var t = C[lang];
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? t.nav.close : t.nav.menu);
    document.body.style.overflow = open ? 'hidden' : '';
    $('#main').inert = open;
    $('.foot').inert = open;

    if (open) {
      clearTimeout(menuTimer);
      lastFocus = document.activeElement;
      menu.hidden = false;
      head.classList.remove('is-up');
      requestAnimationFrame(function () {
        menu.classList.add('is-open');
        var first = $('a', menu);
        if (first) first.focus({ preventScroll: true });
      });
    } else {
      menu.classList.remove('is-open');
      var done = function () { menu.hidden = true; };
      clearTimeout(menuTimer);
      if (reduce) done();
      else menuTimer = setTimeout(done, 300);
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      burger.focus({ preventScroll: true });
    }
  });
  addEventListener('resize', function () {
    if (innerWidth > 900 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
  }, { passive: true });

  /* --------------------------------------------------------- language */
  $('#langBtn').addEventListener('click', function () {
    var next = lang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('saby-lang', next); } catch (e) {}
    root.classList.add('is-swapping');
    render(next);
    if (burger.getAttribute('aria-expanded') === 'true') {
      burger.setAttribute('aria-label', C[next].nav.close);
    }
    requestAnimationFrame(function () {
      root.classList.remove('is-swapping');
      revealVisible();
    });
  });

  /* ---------------------------------------------------------------- boot */
  mqReduce.addEventListener('change', function (e) {
    reduce = e.matches;
    watchReveals();
    measure();
    onScroll();
  });

  render(lang);
  requestAnimationFrame(function () { root.classList.add('is-ready'); });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { measure(); queue(); });
  }
  addEventListener('load', function () { measure(); queue(); });
})();
