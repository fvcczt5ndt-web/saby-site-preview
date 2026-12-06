/* SABY hero instrument: the delivery stack, drawn live.
 *
 * This is a diagram of a real system, not decoration. Bottom to top it is the
 * order the work is actually built in: the data model, the rules around it,
 * the documents it has to produce, and the four surfaces people end up using.
 * Conduits carry data from the base to each surface; a pulse is one record
 * making that trip.
 *
 * Everything it draws is geometry lit by one key light. There is no texture,
 * no blur wash and no particle. Depth comes from the projection, from the
 * thickness of each plane and from the contact shadow (taste-skill-ignore) it drops on the plane
 * below, which is why it still reads as an object when it is standing still.
 * taste-skill-ignore: the contact shadow is the grounding the direction asks
 * for, and is drawn from one key light rather than used as elevation.
 *
 * Colour is never written here: every value is read back from the CSS tokens,
 * so the instrument is lit correctly on either surface and the token block
 * stays the single source of colour for the page.
 */
(function () {
  'use strict';

  var host = document.getElementById('stack');
  if (!host) return;
  var canvas = host.querySelector('.stack__canvas');
  var layer = host.querySelector('.stack__labels');
  if (!canvas || !layer) return;

  var ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  var mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = matchMedia('(pointer: fine)');

  /* ---------------------------------------------------------------- colour */
  var probe = document.createElement('span');
  /* transition:none is load-bearing. The reduced-motion block gives every
     element a 0.01ms transition with the default transition-property of all,
     so setting color and reading it back in the same tick returns the value
     part-way through a transition, which is the previous token's colour. The
     probe has to resolve colours, not animate them. */
  probe.style.cssText = 'position:absolute;width:0;height:0;opacity:0;pointer-events:none;' +
    'transition:none !important;animation:none !important';
  var swatch = document.createElement('canvas');
  swatch.width = swatch.height = 1;
  var sctx = swatch.getContext('2d', { willReadFrequently: true });
  var P = {};
  /* A token may be declared in any colour space, and Chrome hands back
     getComputedStyle().color in that same space, so parsing its numbers would
     read an oklch triple as if it were rgb. Painting the resolved value into a
     single pixel is the only reading that is always sRGB. */
  /* Returns false when the token sheet has not applied yet. tokens.css arrives
     through an @import, so on a cold load this can run before the custom
     properties exist; without the check every plane would silently inherit the
     text colour and the instrument would render as one flat shape. */
  function readColours() {
    host.appendChild(probe);
    var cs = getComputedStyle(host);
    var ok = true;
    ['--mat-1', '--mat-2', '--mat-3', '--mat-tile', '--mat-rule', '--mat-shadow',
     '--color-paper', '--color-ink', '--color-ink-2', '--color-muted',
     '--color-rule', '--color-accent', '--color-accent-quiet'].forEach(function (name) {
      var raw = cs.getPropertyValue(name).trim();
      if (!raw) ok = false;
      probe.style.color = '';
      probe.style.color = raw;
      var resolved = getComputedStyle(probe).color;
      sctx.clearRect(0, 0, 1, 1);
      sctx.fillStyle = '#888888';
      sctx.fillStyle = resolved;
      sctx.fillRect(0, 0, 1, 1);
      var d = sctx.getImageData(0, 0, 1, 1).data;
      P[name] = [d[0], d[1], d[2]];
    });
    probe.remove();
    return ok;
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  /* mix toward white or black to model a lit or shaded face of one material */
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
      .map(function (v) { return Math.round(v); });
  }
  function shade(c, k) {
    var t = k < 0 ? 0 : 255, m = Math.abs(k);
    return [c[0] + (t - c[0]) * m, c[1] + (t - c[1]) * m, c[2] + (t - c[2]) * m]
      .map(function (v) { return Math.round(v); });
  }

  /* ------------------------------------------------------------- the model */
  /* world units; x is width, z is depth, y is height above the base plane */
  var LAYERS = [
    { y: 0,    hw: 2.35, hd: 1.62, t: 0.17, grid: true },
    { y: 0.74, hw: 1.95, hd: 1.34, t: 0.14 },
    { y: 1.42, hw: 1.60, hd: 1.10, t: 0.12 }
  ];
  var TOP_Y = 2.26;
  /* the four surfaces, placed on the top plane. order follows the content. */
  var TILES = [
    { x: -0.80, z: -0.42, hw: 0.56, hd: 0.38 },
    { x:  0.40, z: -0.70, hw: 0.48, hd: 0.32 },
    { x: -0.46, z:  0.58, hw: 0.48, hd: 0.32 },
    { x:  0.76, z:  0.38, hw: 0.52, hd: 0.34 }
  ];

  /* ---------------------------------------------------------------- state */
  var S = {
    a: 0.50,        /* azimuth: how far the stack is turned */
    squash: 0.46,   /* foreshortening: how far it is tilted away */
    ax: 0.50, asq: 0.46,
    px: 0, py: 0,   /* pointer, -1..1, smoothed */
    tpx: 0, tpy: 0,
    hot: -1, hotK: [0, 0, 0, 0],
    t0: performance.now(),
    w: 0, h: 0, dpr: 1, scale: 60, ox: 0, oy: 0,
    running: false, visible: true, reduce: mqReduce.matches
  };
  var dirLTR = 1;

  function project(x, y, z) {
    var ca = Math.cos(S.a), sa = Math.sin(S.a);
    return {
      x: S.ox + ((x - z) * ca) * S.scale,
      y: S.oy + ((x + z) * sa * S.squash - y) * S.scale
    };
  }

  /* ------------------------------------------------------------ geometry */
  function planePath(x, y, z, hw, hd) {
    var c = [
      project(x - hw, y, z - hd), project(x + hw, y, z - hd),
      project(x + hw, y, z + hd), project(x - hw, y, z + hd)
    ];
    return c;
  }
  function poly(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  /* one lit slab: contact shadow, two side faces, top face, lit leading edge */
  function slab(x, y, z, hw, hd, t, opt) {
    opt = opt || {};
    var top = planePath(x, y, z, hw, hd);
    var bot = planePath(x, y - t, z, hw, hd);
    var base = opt.base || P['--color-paper-3'];
    var key = dirLTR * (0.62 + S.px * 0.30);   /* which shoulder the light is on */

    /* contact shadow: offset away from the key, tight and short */
    if (opt.shadow !== false) { /* taste-skill-ignore: the plane's contact shadow is the grounding the direction requires */
      ctx.save();
      ctx.globalAlpha = opt.shadowA == null ? 0.5 : opt.shadowA;
      ctx.filter = 'blur(' + (6 + t * 26) + 'px)';
      var sh = planePath(x - key * 0.1, y - t, z + 0.1, hw * 0.97, hd * 0.97);
      poly(sh);
      ctx.fillStyle = rgba(P['--mat-shadow'], 0.62);
      ctx.fill();
      ctx.restore();
    }

    /* the two side faces that face the viewer */
    var sides = [[3, 2, 2, 3], [2, 1, 1, 2]];
    sides.forEach(function (ix, n) {
      poly([top[ix[0]], top[ix[1]], bot[ix[2]], bot[ix[3]]]);
      /* the face turned toward the key light is lighter */
      var lit = n === (key > 0 ? 1 : 0);
      ctx.fillStyle = rgba(shade(base, lit ? -0.07 : -0.21), 1);
      ctx.fill();
    });

    /* top face */
    poly(top);
    ctx.fillStyle = rgba(shade(base, 0.04), 1);
    ctx.fill();

    /* the ruled record on the base plane: this layer is a ledger */
    if (opt.grid) {
      ctx.save();
      poly(top); ctx.clip();
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(shade(base, -0.30), 0.55);
      for (var g = -hd + 0.18; g < hd; g += 0.18) {
        var a = project(x - hw, y, z + g), b = project(x + hw, y, z + g);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.strokeStyle = rgba(shade(base, -0.30), 0.30);
      for (var g2 = -hw + 0.36; g2 < hw; g2 += 0.36) {
        var a2 = project(x + g2, y, z - hd), b2 = project(x + g2, y, z + hd);
        ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      }
      ctx.restore();
    }

    /* the leading edge catches the key: one hairline, no glow */
    var e = key > 0 ? [top[1], top[2]] : [top[3], top[0]];
    ctx.beginPath(); ctx.moveTo(e[0].x, e[0].y); ctx.lineTo(e[1].x, e[1].y);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = rgba(shade(base, -0.55), 0.85);
    ctx.stroke();
    return top;
  }

  /* ------------------------------------------------------------- the draw */
  function draw(now) {
    var w = S.w, h = S.h;
    ctx.clearRect(0, 0, w, h);
    var tsec = (now - S.t0) / 1000;

    /* at rest the whole instrument breathes: one slow vertical drift */
    var drift = S.reduce ? 0 : Math.sin(tsec * 0.42) * 0.055;
    var baseY = -0.34 + drift;

    /* the conduits are drawn first so the slabs sit over them */
    LAYERS.forEach(function (L, i) {
      slab(0, baseY + L.y, 0, L.hw, L.hd, L.t, {
        base: [P['--mat-1'], P['--mat-2'], P['--mat-3']][i],
        grid: L.grid,
        shadowA: 0.42 + i * 0.06
      });
    });

    /* conduits: base plane up to each surface tile */
    TILES.forEach(function (T, i) {
      var a = project(T.x, baseY + 0.04, T.z);
      var b = project(T.x, baseY + TOP_Y, T.z);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(P['--mat-rule'], 0.26 + S.hotK[i] * 0.5);
      ctx.stroke();

      /* a pulse is one record making the trip. staggered, never all at once. */
      if (!S.reduce) {
        var period = 5.2, off = i * 1.3;
        var u = ((tsec + off) % period) / period;
        if (u < 0.62) {
          var k = u / 0.62;
          var ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          var pz = project(T.x, baseY + 0.04 + (TOP_Y - 0.04) * ease, T.z);
          var fade = Math.sin(Math.PI * k);
          ctx.beginPath();
          ctx.arc(pz.x, pz.y, 2.1 + S.hotK[i], 0, 6.2832);
          ctx.fillStyle = rgba(P['--color-accent'], 0.30 + 0.55 * fade);
          ctx.fill();
        }
      }
    });

    /* the four surfaces, raised on hover and lit by the same key */
    TILES.forEach(function (T, i) {
      var lift = S.hotK[i] * 0.17;
      slab(T.x, baseY + TOP_Y + lift, T.z, T.hw, T.hd, 0.1, {
        base: S.hotK[i] > 0.02
          ? mix(P['--mat-tile'], P['--color-accent-quiet'], S.hotK[i] * 0.72)
          : P['--mat-tile'],
        shadowA: 0.34 + S.hotK[i] * 0.3
      });
      var c = project(T.x, baseY + TOP_Y + lift, T.z);
      T._sx = c.x; T._sy = c.y;
      /* the label hangs off the tile's screen-extreme corner. under this
         projection that is max x with min z, not the world-x edge, so the
         anchor has to be the corner the viewer actually sees furthest out. */
      var left = T.x < 0;
      var out = project(T.x + (left ? -T.hw : T.hw),
                        baseY + TOP_Y + lift,
                        T.z + (left ? T.hd : -T.hd));
      T._lx = out.x; T._ly = (out.y + c.y) / 2; T._side = left ? -1 : 1;
    });
  }

  /* ------------------------------------------------------------- labels */
  var labelEls = Array.prototype.slice.call(layer.querySelectorAll('[data-tile]'));
  function placeLabels() {
    var hostW = host.clientWidth;
    /* below the breakpoint the labels are laid out by CSS as a list, so the
       projector keeps its hands off them */
    if (hostW < 960 && getComputedStyle(layer).position === 'static') return;
    labelEls.forEach(function (el) {
      var i = +el.dataset.tile;
      var T = TILES[i];
      if (T._lx == null) return;
      var x = T._lx / S.dpr, y = T._ly / S.dpr;
      /* a label that would run off the stage turns back over the instrument
         rather than being clipped by the viewport */
      var w = el.offsetWidth || 120;
      var side = T._side < 0 ? 'start' : 'end';
      if (side === 'end' && x + w > hostW - 8) side = 'start';
      else if (side === 'start' && x - w < 8) side = 'end';
      if (el._side !== side) { el._side = side; el.dataset.side = side; }
      if (Math.abs((el._x || 0) - x) < 0.3 && Math.abs((el._y || 0) - y) < 0.3) return;
      el._x = x; el._y = y;
      el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    });
  }

  /* --------------------------------------------------------------- sizing */
  function resize() {
    /* measure the canvas's own CSS box, not the host's: on a phone the host
       grows to fit the canvas plus the label list, so sizing the canvas from
       the host would be circular and collapse it to nothing */
    canvas.style.width = '';
    canvas.style.height = '';
    var r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    S.dpr = Math.min(devicePixelRatio || 1, 2);
    S.w = Math.round(r.width * S.dpr);
    S.h = Math.round(r.height * S.dpr);
    canvas.width = S.w; canvas.height = S.h;
    canvas.style.width = r.width + 'px';
    canvas.style.height = r.height + 'px';

    /* The drawing is fitted to the box it was given rather than to the page.
       The stack's vertical extent is TOP_Y above the origin and about 0.9
       below it, so solving for the box height keeps the top surfaces and the
       base plane inside their own territory at every width. The base plane is
       allowed to run off the sides, which is the one crop the composition
       wants; the surfaces and their labels are not. */
    var narrow = host.clientWidth < 960;
    var padTop = narrow ? 20 : 30, padBot = narrow ? 14 : 18;
    var vSpan = TOP_Y + 0.9;
    var byH = (S.h - (padTop + padBot) * S.dpr) / vSpan;
    /* the four surfaces plus a little air must fit across the box */
    var byW = S.w / 5.9;
    S.scale = Math.max(1, Math.min(byH, byW));
    S.ox = S.w * (narrow ? 0.5 : 0.5);
    S.oy = padTop * S.dpr + TOP_Y * S.scale;
  }

  /* -------------------------------------------------------------- pointer */
  function setTargetFromPoint(cx, cy) {
    var r = host.getBoundingClientRect();
    S.tpx = Math.max(-1, Math.min(1, ((cx - r.left) / r.width) * 2 - 1));
    S.tpy = Math.max(-1, Math.min(1, ((cy - r.top) / r.height) * 2 - 1));
    var hit = -1, best = 46 * S.dpr;
    for (var i = 0; i < TILES.length; i++) {
      var T = TILES[i];
      if (T._sx == null) continue;
      var dx = (cx - r.left) * S.dpr - T._sx, dy = (cy - r.top) * S.dpr - T._sy;
      var d = Math.hypot(dx, dy * 1.7);
      if (d < best) { best = d; hit = i; }
    }
    if (hit !== S.hot) { S.hot = hit; syncHot(); }
  }
  function syncHot() {
    labelEls.forEach(function (el) {
      el.classList.toggle('is-on', +el.dataset.tile === S.hot);
    });
  }
  function clearPointer() {
    S.tpx = 0; S.tpy = 0;
    if (S.hot !== -1) { S.hot = -1; syncHot(); }
  }

  if (mqFine.matches) {
    host.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      setTargetFromPoint(e.clientX, e.clientY);
      start();
    }, { passive: true });
    host.addEventListener('pointerleave', clearPointer, { passive: true });
  }

  /* touch: drag turns it, and the tile under the finger lights up */
  var dragging = false;
  host.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    dragging = true;
    setTargetFromPoint(e.clientX, e.clientY);
    start();
  }, { passive: true });
  host.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerType === 'mouse') return;
    setTargetFromPoint(e.clientX, e.clientY);
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    host.addEventListener(ev, function () {
      if (!dragging) return;
      dragging = false;
      setTimeout(clearPointer, 1400);
    }, { passive: true });
  });

  /* the labels are real buttons, so the diagram is operable from the keyboard */
  labelEls.forEach(function (el) {
    el.addEventListener('focus', function () { S.hot = +el.dataset.tile; syncHot(); start(); });
    el.addEventListener('blur', function () { if (S.hot === +el.dataset.tile) { S.hot = -1; syncHot(); } });
  });

  /* ---------------------------------------------------------------- loop */
  var raf = 0;
  function frame(now) {
    raf = 0;
    /* one easing law for the whole instrument: exponential approach */
    var k = S.reduce ? 1 : 0.085;
    S.px += (S.tpx - S.px) * k;
    S.py += (S.tpy - S.py) * k;
    S.ax = 0.50 + S.px * 0.21;
    S.asq = 0.46 - S.py * 0.10;
    S.a += (S.ax - S.a) * k;
    S.squash += (S.asq - S.squash) * k;
    for (var i = 0; i < 4; i++) {
      var want = S.hot === i ? 1 : 0;
      S.hotK[i] += (want - S.hotK[i]) * (S.reduce ? 1 : 0.13);
    }
    draw(now);
    placeLabels();
    S.running = false;
    if (!S.reduce && S.visible && !document.hidden) start();
  }
  function start() {
    if (raf || !S.visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }
  function once() { draw(performance.now()); placeLabels(); }

  /* --------------------------------------------------------------- boot */
  var colourTries = 0;
  function boot() {
    dirLTR = document.documentElement.dir === 'rtl' ? -1 : 1;
    var ok = readColours();
    resize();
    S.a = 0.50; S.squash = 0.46;
    if (S.reduce) once(); else start();
    /* keep asking until the stylesheet is really there */
    if (!ok && colourTries++ < 40) setTimeout(boot, 50);
  }
  /* and read them once more when everything has certainly landed */
  function refreshColours() {
    if (readColours()) { resize(); if (S.reduce) once(); else start(); }
  }

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function () {
    resize(); if (S.reduce) once(); else start();
  }) : null;
  if (ro) ro.observe(host); else addEventListener('resize', function () { resize(); once(); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      S.visible = es[0].isIntersecting;
      if (S.visible && !S.reduce) start();
    }, { rootMargin: '120px' }).observe(host);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !S.reduce) start();
  });
  mqReduce.addEventListener('change', function (e) {
    S.reduce = e.matches;
    if (S.reduce) { if (raf) cancelAnimationFrame(raf); raf = 0; once(); } else start();
  });

  /* the language switch flips the light to the reader's leading shoulder */
  host.addEventListener('saby:dir', boot);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { refreshColours(); resize(); once(); start(); });
  }
  addEventListener('load', refreshColours);
  boot();
  host.dataset.live = 'on';
})();
