/* SABY instrument: the mark, read as a living system.
 *
 * The SABY symbol is four curved bands and one slanted spine with a node at
 * each end. Held together they are the mark. Separated, each band becomes one
 * mode of the work, and the four of them re-compose into a different figure
 * for each: a governed core in orbit, an open measure, a repeating series, an
 * upright column. Nothing here is a stack of rectangles and nothing travels
 * along a wire; the bands themselves carry the meaning.
 *
 * Every shape is the same eleven sampled points, so any state can be morphed
 * into any other by moving points, and the drawing is one path per band at all
 * times. Depth is real: each band carries its own distance, which sets how far
 * the pointer moves it and how far its tone stands back from the key colour.
 *
 * Colour is never written here. Every value is read from the CSS tokens, so
 * the token block stays the single source of colour for the page.
 *
 * The file is loadable in Node (geometry only) so the prerendered page can be
 * written with the same mark the browser draws.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SABY_MARK = api;
  if (typeof document !== 'undefined') api.live(document);
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ------------------------------------------------------------- geometry */

  var N = 11;                 /* samples per band */
  var AXIS = -40;             /* the mark's slant, degrees */
  var rad = function (d) { return d * Math.PI / 180; };

  /* an arc of a circle, sampled */
  function arc(cx, cy, r, a0, a1) {
    var p = [];
    for (var i = 0; i < N; i++) {
      var a = rad(a0 + (a1 - a0) * (i / (N - 1)));
      p.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return p;
  }

  /* a bowed ribbon: midpoint, direction, length, and how far it bellies out */
  function seg(mx, my, ang, len, bow) {
    var d = rad(ang), ux = Math.cos(d), uy = Math.sin(d);
    var nx = -uy, ny = ux, p = [];
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1) - 0.5;
      var b = (0.25 - t * t) * 4 * bow * len;   /* a parabola, zero at both ends */
      p.push({ x: mx + ux * len * t + nx * b, y: my + uy * len * t + ny * b });
    }
    return p;
  }

  /* The five states. Each returns the four bands and the spine, in a 100x100
     field. Band order is kept across states so a band travels, rather than
     being swapped for another one. */
  var STATES = {
    /* the mark itself: one ring broken on its own axis, and the slanted spine */
    rest: function () {
      return {
        bands: [
          arc(50, 50, 30, AXIS + 16, AXIS + 90),
          arc(50, 50, 30, AXIS + 90, AXIS + 164),
          arc(50, 50, 30, AXIS + 196, AXIS + 270),
          arc(50, 50, 30, AXIS + 270, AXIS + 344)
        ],
        w: [8.6, 8.6, 8.6, 8.6],
        spine: seg(50, 50, AXIS, 36, 0.055),
        spineW: 5.6,
        nodes: 3.4
      };
    },
    /* systems: the record at the centre, with what governs it in orbit */
    0: function () {
      return {
        bands: [
          arc(50, 50, 15, AXIS - 20, AXIS + 215),
          arc(50, 50, 22.5, AXIS + 70, AXIS + 300),
          arc(50, 50, 30, AXIS + 150, AXIS + 380),
          arc(50, 50, 37.5, AXIS + 230, AXIS + 455)
        ],
        w: [6.6, 5.8, 5, 4.2],
        spine: seg(50, 50, AXIS, 13, 0),
        spineW: 4.4,
        nodes: 2.4
      };
    },
    /* websites: the bands open out into a measure, ragged at the far edge */
    1: function () {
      var y = [27, 43, 59, 75], len = [68, 50, 60, 36], p = [];
      for (var i = 0; i < 4; i++) p.push(seg(15 + len[i] / 2, y[i], 0, len[i], 0.018));
      return { bands: p, w: [6.6, 6, 6, 6], spine: seg(15, 51, 90, 62, 0), spineW: 2.4, nodes: 2.6 };
    },
    /* stores: one ribbon, repeated at an even cadence, on a single rail */
    2: function () {
      var p = [];
      for (var i = 0; i < 4; i++) p.push(seg(23.5 + i * 18, 46, AXIS, 35, 0.05));
      return { bands: p, w: [7, 7, 7, 7], spine: seg(50, 78, 0, 58, 0.012), spineW: 2.4, nodes: 2.6 };
    },
    /* apps: the same system stood upright and taken in the hand */
    3: function () {
      return {
        bands: [
          seg(36, 50, 90, 60, 0.05),
          seg(64, 50, 90, 60, -0.05),
          seg(50, 29, 0, 19, 0),
          seg(50, 71, 0, 13, 0)
        ],
        w: [7.4, 7.4, 5.6, 5.6],
        spine: seg(50, 50, 0, 16, 0),
        spineW: 4.4,
        nodes: 2.4
      };
    }
  };

  /* how far each band stands from the reader. the pointer moves a near band
     further than a far one, and a far band's tone falls back toward the stage. */
  var DEPTH = [0.96, 0.8, 0.26, 0.44];
  var SPINE_DEPTH = 0.62;

  var f = function (v) { return Math.round(v * 100) / 100; };

  /* a smooth path through sampled points (Catmull-Rom written as cubics) */
  function pathOf(p) {
    var d = 'M' + f(p[0].x) + ' ' + f(p[0].y);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p[i + 1];
      d += 'C' + f(p1.x + (p2.x - p0.x) / 6) + ' ' + f(p1.y + (p2.y - p0.y) / 6) +
           ' ' + f(p2.x - (p3.x - p1.x) / 6) + ' ' + f(p2.y - (p3.y - p1.y) / 6) +
           ' ' + f(p2.x) + ' ' + f(p2.y);
    }
    return d;
  }

  function stateOf(key) { return STATES[key in STATES ? key : 'rest'](); }

  /* the rest state as plain path data, for the page that is served before any
     script runs */
  function restPaths() {
    var s = stateOf('rest');
    return {
      bands: s.bands.map(pathOf),
      w: s.w.slice(),
      spine: pathOf(s.spine),
      spineW: s.spineW,
      nodes: s.nodes,
      ends: [s.spine[0], s.spine[s.spine.length - 1]]
    };
  }

  var api = { STATES: STATES, DEPTH: DEPTH, pathOf: pathOf, stateOf: stateOf, restPaths: restPaths, N: N, AXIS: AXIS };

  /* ----------------------------------------------------------- the drawing */

  api.live = function (doc) {
    var host = doc.getElementById('mark');
    if (!host) return;
    var svg = host.querySelector('.mark__svg');
    if (!svg || !svg.querySelector('[data-band]')) return;

    var bandEls = [].slice.call(svg.querySelectorAll('[data-band]'));
    var spineEl = svg.querySelector('[data-spine]');
    var nodeEls = [].slice.call(svg.querySelectorAll('[data-node]'));
    var sweepEl = svg.querySelector('[data-sweep]');
    var fieldEl = svg.querySelector('[data-field]');

    var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
    var mqFine = matchMedia('(hover: hover) and (pointer: fine)');

    /* ---- colour, read back from the tokens so the page owns it ---- */
    var probe = doc.createElement('span');
    probe.style.cssText = 'position:absolute;width:0;height:0;opacity:0;pointer-events:none;' +
      'transition:none !important;animation:none !important';
    var swatch = doc.createElement('canvas');
    swatch.width = swatch.height = 1;
    var sctx = swatch.getContext('2d', { willReadFrequently: true });
    var P = {};
    /* a token may be declared in any colour space, so the only reading that is
       always sRGB is to paint the resolved value into one pixel and read it */
    function readColours() {
      host.appendChild(probe);
      var cs = getComputedStyle(host), ok = true;
      ['--mark-key', '--mark-far', '--color-accent', '--color-paper', '--color-muted'].forEach(function (name) {
        var raw = cs.getPropertyValue(name).trim();
        if (!raw) { ok = false; return; }
        probe.style.color = '';
        probe.style.color = raw;
        sctx.clearRect(0, 0, 1, 1);
        sctx.fillStyle = '#888';
        sctx.fillStyle = getComputedStyle(probe).color;
        sctx.fillRect(0, 0, 1, 1);
        var d = sctx.getImageData(0, 0, 1, 1).data;
        P[name] = [d[0], d[1], d[2]];
      });
      probe.remove();
      return ok;
    }
    function mix(a, b, t) {
      if (!a || !b) return 'currentColor';
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' +
        Math.round(a[1] + (b[1] - a[1]) * t) + ',' +
        Math.round(a[2] + (b[2] - a[2]) * t) + ')';
    }

    /* ---------------------------------------------------------- the state */
    var S = {
      from: stateOf('rest'), to: stateOf('rest'), k: 1,   /* morph 0..1 */
      mode: -1, pending: -1,
      px: 0, py: 0, tpx: 0, tpy: 0,
      lit: [0, 0, 0, 0],
      t0: (typeof performance !== 'undefined' ? performance.now() : Date.now()),
      reduce: mqReduce.matches, visible: true, raf: 0, mirror: 1
    };
    var MORPH = 420;            /* --dur-long: the bands re-compose */
    var mStart = 0;

    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function setMode(next, animate) {
      if (next === S.mode) return;
      S.from = current();
      S.to = stateOf(next < 0 ? 'rest' : next);
      S.mode = next;
      S.k = animate && !S.reduce ? 0 : 1;
      mStart = now();
      syncControls();
      start();
      if (S.k === 1) paint(now());
    }

    function now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

    /* the shape actually on screen, so a morph interrupted mid-way carries on
       from where it is rather than snapping back */
    function current() {
      if (S.k >= 1) return S.to;
      var e = easeInOut(S.k), out = { bands: [], w: [], spine: [], spineW: 0, nodes: 0 };
      for (var b = 0; b < 4; b++) {
        var pts = [];
        for (var i = 0; i < N; i++) {
          pts.push({
            x: S.from.bands[b][i].x + (S.to.bands[b][i].x - S.from.bands[b][i].x) * e,
            y: S.from.bands[b][i].y + (S.to.bands[b][i].y - S.from.bands[b][i].y) * e
          });
        }
        out.bands.push(pts);
        out.w.push(S.from.w[b] + (S.to.w[b] - S.from.w[b]) * e);
      }
      for (var j = 0; j < N; j++) {
        out.spine.push({
          x: S.from.spine[j].x + (S.to.spine[j].x - S.from.spine[j].x) * e,
          y: S.from.spine[j].y + (S.to.spine[j].y - S.from.spine[j].y) * e
        });
      }
      out.spineW = S.from.spineW + (S.to.spineW - S.from.spineW) * e;
      out.nodes = S.from.nodes + (S.to.nodes - S.from.nodes) * e;
      return out;
    }

    /* the whole figure is moved by the pointer, each band by its own distance;
       at rest it breathes, one slow cycle, and nothing else moves but the
       sweep, which keeps its own time */
    function place(pts, depth, drift, grow) {
      var dx = S.px * 5.6 * depth, dy = S.py * 4.2 * depth;
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        out.push({
          x: 50 + (pts[i].x - 50) * grow * S.mirror + dx,
          y: 50 + (pts[i].y - 50) * grow + dy + drift
        });
      }
      return out;
    }

    function paint(ts) {
      var tsec = (ts - S.t0) / 1000;
      var breathe = S.reduce ? 0 : Math.sin(tsec * 0.55);
      var grow = 1 + breathe * 0.009;
      var drift = S.reduce ? 0 : Math.sin(tsec * 0.37) * 0.8;
      var shape = current();

      for (var b = 0; b < 4; b++) {
        var el = bandEls[b];
        el.setAttribute('d', pathOf(place(shape.bands[b], DEPTH[b], drift, grow)));
        var lit = S.lit[b];
        /* a band stands back by its distance, and comes to the key colour
           when it is the one being asked about */
        var tone = mix(P['--mark-far'], P['--mark-key'], Math.min(1, DEPTH[b] * 0.72 + lit * 0.55));
        el.setAttribute('stroke', lit > 0.02 ? mix(P['--mark-key'], P['--color-accent'], lit) : tone);
        el.setAttribute('stroke-width', f(shape.w[b] * (1 + (S.reduce ? 0 : Math.sin(tsec * 0.6 + b * 1.7) * 0.022)) * (1 + lit * 0.1)));
        el.setAttribute('opacity', f(0.62 + DEPTH[b] * 0.34 + lit * 0.04));
      }

      spineEl.setAttribute('d', pathOf(place(shape.spine, SPINE_DEPTH, drift, grow)));
      spineEl.setAttribute('stroke-width', f(shape.spineW));
      spineEl.setAttribute('stroke', mix(P['--mark-far'], P['--mark-key'], 0.8));
      var ends = place([shape.spine[0], shape.spine[shape.spine.length - 1]], SPINE_DEPTH, drift, grow);
      nodeEls.forEach(function (n, i) {
        n.setAttribute('cx', f(ends[i].x));
        n.setAttribute('cy', f(ends[i].y));
        n.setAttribute('r', f(shape.nodes));
        n.setAttribute('fill', mix(P['--mark-key'], P['--color-accent'], 0.55));
      });

      /* the one repeating detail: a sweep that keeps time around the figure,
         twelve seconds to the turn, brightest as it crosses the mark's axis */
      if (sweepEl) {
        var a = S.reduce ? AXIS : AXIS + (tsec / 12) * 360;
        var sp = place(arc(50, 50, 47, a, a + 26), 0.1, drift, grow);
        sweepEl.setAttribute('d', pathOf(sp));
        sweepEl.setAttribute('stroke', mix(P['--color-muted'], P['--color-accent'], 0.5));
        var phase = Math.abs(Math.sin(rad((a - AXIS) / 2)));
        sweepEl.setAttribute('opacity', f(0.14 + (1 - phase) * 0.34));
      }
      if (fieldEl) fieldEl.setAttribute('opacity', f(0.1 + Math.abs(S.px) * 0.05));
    }

    /* ----------------------------------------------------------- the loop */
    function frame(ts) {
      S.raf = 0;
      var k = S.reduce ? 1 : 0.1;
      S.px += (S.tpx - S.px) * k;
      S.py += (S.tpy - S.py) * k;
      for (var i = 0; i < 4; i++) {
        var want = S.pending === i || S.mode === i ? 1 : 0;
        S.lit[i] += (want - S.lit[i]) * (S.reduce ? 1 : 0.14);
      }
      if (S.k < 1) S.k = Math.min(1, (ts - mStart) / MORPH);
      paint(ts);
      if (!S.reduce && S.visible && !document.hidden) start();
    }
    function start() {
      if (S.raf || !S.visible || document.hidden) return;
      S.raf = requestAnimationFrame(frame);
    }
    function once() { paint(now()); }

    /* -------------------------------------------------------- the pointer */
    function aim(cx, cy) {
      var r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      S.tpx = Math.max(-1, Math.min(1, ((cx - r.left) / r.width) * 2 - 1));
      S.tpy = Math.max(-1, Math.min(1, ((cy - r.top) / r.height) * 2 - 1));
    }
    if (mqFine.matches) {
      host.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        aim(e.clientX, e.clientY); start();
      }, { passive: true });
      host.addEventListener('pointerleave', function () { S.tpx = 0; S.tpy = 0; start(); }, { passive: true });
    }
    var dragging = false;
    host.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      dragging = true; aim(e.clientX, e.clientY); start();
    }, { passive: true });
    host.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerType === 'mouse') return;
      aim(e.clientX, e.clientY);
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      host.addEventListener(ev, function () {
        if (!dragging) return;
        dragging = false;
        setTimeout(function () { S.tpx = 0; S.tpy = 0; start(); }, 900);
      }, { passive: true });
    });

    /* ------------------------------------------------------- the controls
       The four modes are real buttons rendered from the content file. Each one
       presses to put the instrument in its mode and presses again to let the
       mark come back together, so the keyboard reaches every state. */
    var controls = [], sayEl = null, restSay = '';
    function syncControls() {
      controls.forEach(function (b, i) {
        var on = S.mode === i;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-on', on);
      });
      if (sayEl) {
        var i = S.pending >= 0 ? S.pending : S.mode;
        sayEl.textContent = i >= 0 && controls[i] ? (controls[i].dataset.say || '') : restSay;
      }
    }
    function wire() {
      controls = [].slice.call(doc.querySelectorAll('#modes [data-mode]'));
      sayEl = doc.getElementById('modeSay');
      restSay = (sayEl && sayEl.dataset.rest) || '';
      controls.forEach(function (b, i) {
        b.addEventListener('click', function () { setMode(S.mode === i ? -1 : i, true); });
        b.addEventListener('pointerenter', function (e) {
          if (e.pointerType === 'touch' || !mqFine.matches) return;
          S.pending = i; syncControls(); start();
        }, { passive: true });
        b.addEventListener('pointerleave', function () { S.pending = -1; syncControls(); start(); }, { passive: true });
        b.addEventListener('focus', function () { S.pending = i; syncControls(); start(); });
        b.addEventListener('blur', function () { S.pending = -1; syncControls(); start(); });
      });
      syncControls();
    }

    /* ------------------------------------------------------------- the boot */
    var tries = 0;
    function boot() {
      S.mirror = doc.documentElement.dir === 'rtl' ? -1 : 1;
      var ok = readColours();
      wire();
      if (S.reduce) once(); else start();
      if (!ok && tries++ < 40) setTimeout(boot, 50);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        S.visible = es[0].isIntersecting;
        if (S.visible && !S.reduce) start(); else if (S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; }
      }, { rootMargin: '120px' }).observe(host);
    }
    doc.addEventListener('visibilitychange', function () { if (!document.hidden && !S.reduce) start(); });
    mqReduce.addEventListener('change', function (e) {
      S.reduce = e.matches;
      if (S.reduce) { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; S.k = 1; once(); } else start();
    });
    /* the language switch re-renders the controls and flips the figure, so the
       pointer still moves it away from the reader's leading edge */
    host.addEventListener('saby:mark', function () { S.mode = -1; S.pending = -1; boot(); once(); });

    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { readColours(); once(); });
    addEventListener('load', function () { readColours(); once(); });
    boot();
    host.dataset.live = 'on';
  };

  return api;
}));
