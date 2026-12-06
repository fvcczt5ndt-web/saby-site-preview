/* SABY: vanilla JS, no dependencies.
   All copy comes from en-content.js / ar-content.js; this file renders it,
   switches language, and drives one motion language shared by the whole page:

     one easing curve (--ease-out), one light direction (--light-x),
     and a timing hierarchy of micro / short / long.

   The page behaviours it owns:
     1. reveal-on-first-read for each section
     2. the header's current-section rule, which tracks the real scroll position
     3. the ledger: choosing a surface lights the row it belongs to
     4. the project screenshot pans while its panel is on screen
     5. the approach bar fills as the four steps are read
     6. the authored sequence: loaded on approach, paused by a real control
   Every one of them is skipped or stilled under prefers-reduced-motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  var C = window.SABY_CONTENT;
  if (!C) return;

  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = matchMedia('(pointer: fine)');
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

    /* the footer index carries every section, including the ones the header
       has no room for, so no destination on the page is unreachable */
    var fi = $('#footIndex');
    if (fi) {
      fi.innerHTML = t.nav.links.map(function (a) {
        return '<a href="' + esc(a.href) + '">' + esc(a.text) + '</a>';
      }).join('') + '<a href="#approach">' + esc(t.nav.approachShort) + '</a>';
    }

    /* the instrument's legend: the three layers, read from the base up */
    var lg = $('#legend');
    if (lg) {
      lg.innerHTML = t.stack.layers.map(function (x) {
        return '<li class="legend__row">' +
               '<span class="legend__t">' + esc(x.t) + '</span>' +
               '<span class="legend__d">' + esc(x.d) + '</span></li>';
      }).join('') +
      '<li class="legend__foot"><span>' + esc(t.stack.foot) + '</span>' +
      '<span class="legend__hint" id="stackHint"></span></li>';
    }

    /* the four surfaces, as real buttons over the canvas so the diagram can be
       reached from the keyboard and read by a screen reader */
    var sl = $('#stackLabels');
    if (sl) {
      sl.removeAttribute('aria-hidden');
      sl.innerHTML = t.stack.surfaces.map(function (x, i) {
        return '<button class="tile" type="button" data-tile="' + i + '">' +
               '<span class="tile__dot" aria-hidden="true"></span>' +
               '<span class="tile__t">' + esc(x.t) + '</span></button>';
      }).join('');
    }
    /* the affordance is named for the input the visitor actually has */
    var hint = $('#stackHint');
    var touch = (navigator.maxTouchPoints || 0) > 0 && !mqFine.matches;
    if (hint) hint.textContent = touch ? t.stack.hintTouch : t.stack.hint;

    /* company: statement, the ledger of surfaces, and the four tracks */
    $('#companyBody').innerHTML = t.company.body.map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('');

    /* one row per surface: its name, what sits under it, and what it is for.
       the four surfaces are explained here and nowhere else on the page. */
    var ld = $('#ledgerList');
    if (ld) {
      ld.innerHTML = t.company.ledger.map(function (x, i) {
        var track = t.company.tracks[i] || {};
        return '<div class="ledger__row" data-row="' + i + '">' +
               '<dt class="ledger__k">' + esc(x.k) + '</dt>' +
               '<dd class="ledger__u">' + esc(x.v) + '</dd>' +
               '<dd class="ledger__d">' + esc(track.d || '') + '</dd></div>';
      }).join('');
    }

    /* evidence: the published project, the notary outline, the site and app index */
    var f = t.work.featured;
    $('#featureModules').innerHTML = f.modules.map(function (m) {
      return '<li>' + esc(m) + '</li>';
    }).join('');
    var fl = $('#featureLink');
    if (fl) fl.href = f.href;
    var lo = $('.shot__cap .link-out');
    if (lo) lo.href = f.href;
    var sw = $('.shots__wide .shot__img'); if (sw) sw.alt = f.altWide;
    var sp = $('.shots__phone .shot__img'); if (sp) sp.alt = f.altPhone;
    var sd = $('.shots__detail .shot__img'); if (sd) sd.alt = f.altDetail;

    $('#blueprintList').innerHTML = t.work.second.fields.map(function (x) {
      return '<div><dt>' + esc(x.k) + '</dt><dd>' + esc(x.v) + '</dd></div>';
    }).join('');

    $('#workIndex').innerHTML = t.work.items.map(function (c) {
      return '<li data-reveal><h4 class="index__t">' + esc(c.t) + '</h4>' +
             '<p class="index__d">' + esc(c.d) + '</p></li>';
    }).join('');

    /* engineering */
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

    syncReel();
    wireLedger();
    stagger();
    watchReveals();
    measure();
    onScroll();

    /* the instrument re-derives its light for the new reading direction */
    var st = $('#stack');
    if (st) st.dispatchEvent(new CustomEvent('saby:dir'));
  }

  /* ------------------------------------------------------- reveal on read */
  var io = null;
  function stagger() {
    ['.index li', '.spec', '.steps li', '.ledger__row'].forEach(function (sel) {
      $$(sel).forEach(function (e, i) { e.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms'); });
    });
    $$('.stage__say > *').forEach(function (e, i) {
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

  /* -------------------------------------------------------------- the ledger
     choosing a surface marks its row. the four tracks below carry the same
     four names, so the pairing is the explanation, not a decoration. */
  function wireLedger() {
    var rows = $$('.ledger__row');
    if (!rows.length) return;
    rows.forEach(function (row, i) {
      row.addEventListener('pointerenter', function () {
        rows.forEach(function (r, j) { r.classList.toggle('is-on', i === j); });
      }, { passive: true });
      row.addEventListener('pointerleave', function () {
        rows.forEach(function (r) { r.classList.remove('is-on'); });
      }, { passive: true });
    });
  }

  /* ------------------------------------------------- header + scroll state */
  var head = $('#head'), stage = $('.stage'), menu = $('#menu'), burger = $('#burger');
  var navAnchors = [], sections = [], lastY = 0, ticking = false;
  var stageEnd = 0, headH = 68;

  var railEl = $('.steps-rail'), progEl = $('#stepsProgress'), stepEls = [];
  var shotFrame = null, shotImg = null, shotRange = 0;

  function measure() {
    headH = head.offsetHeight || 68;
    stageEnd = (stage ? stage.offsetHeight : 600) - headH;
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

    head.classList.toggle('is-solid', y > stageEnd);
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
        shotImg.style.transform = '';
      }
    }

    /* the approach bar fills across the four steps, at reading pace */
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

  /* ------------------------------------------------------ authored sequences
     Two Remotion films, each rendered in both languages because the labels
     inside them are part of the drawing. Nothing is fetched until the section
     is near; the file never carries sound; a real control stops it; and under
     prefers-reduced-motion it stays a poster that never loads a video at all. */
  var films = $$('[data-film]').map(function (fig) {
    return {
      fig: fig,
      name: fig.dataset.film,
      video: $('.film__video', fig),
      btn: $('.film__btn', fig),
      loadedFor: null,
      userPaused: false,
      near: false
    };
  });

  function filmSrc(f, ext) { return 'assets/video/saby-' + f.name + '-' + lang + '.' + ext; }

  function loadFilm(f) {
    if (!f.video || f.loadedFor === lang) return;
    f.loadedFor = lang;
    f.video.pause();
    while (f.video.firstChild) f.video.removeChild(f.video.firstChild);
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (pair) {
      var el = document.createElement('source');
      el.src = filmSrc(f, pair[0]);
      el.type = pair[1];
      f.video.appendChild(el);
    });
    f.video.load();
  }

  function syncFilm(f) {
    if (!f.video || !f.btn) return;
    var t = C[lang];
    f.video.poster = filmSrc(f, 'webp');
    f.btn.hidden = false;
    var playing = !f.video.paused && !f.video.ended;
    f.btn.textContent = playing ? t.reel.pause : t.reel.play;
    f.btn.setAttribute('aria-pressed', String(!playing));
  }

  function syncReel() {
    films.forEach(function (f) {
      syncFilm(f);
      /* a language switch changes the drawing, so the file is swapped too */
      if (f.loadedFor && f.loadedFor !== lang) {
        loadFilm(f);
        if (!reduce && !f.userPaused && f.near) f.video.play().catch(function () {});
      }
    });
  }

  films.forEach(function (f) {
    if (!f.video || !f.btn) return;
    f.btn.addEventListener('click', function () {
      if (f.video.paused) {
        loadFilm(f);
        f.userPaused = false;
        f.video.play().catch(function () {});
      } else {
        f.userPaused = true;
        f.video.pause();
      }
      syncFilm(f);
    });
    ['play', 'pause'].forEach(function (ev) {
      f.video.addEventListener(ev, function () { syncFilm(f); });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          f.near = en.isIntersecting;
          if (en.isIntersecting) {
            if (reduce) { syncFilm(f); return; }
            loadFilm(f);
            if (!f.userPaused) f.video.play().catch(function () {});
          } else if (!f.video.paused) {
            f.video.pause();
          }
        });
      }, { threshold: 0.25 }).observe(f.video);
    } else {
      loadFilm(f);
    }
  });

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
    films.forEach(function (f) {
      if (reduce && f.video && !f.video.paused) f.video.pause();
      else if (!reduce && f.near && !f.userPaused && f.video) {
        loadFilm(f); f.video.play().catch(function () {});
      }
      syncFilm(f);
    });
  });

  render(lang);
  requestAnimationFrame(function () { root.classList.add('is-ready'); });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { measure(); queue(); });
  }
  addEventListener('load', function () { measure(); queue(); });
})();
