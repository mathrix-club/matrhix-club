/*
 * Home page motion and the subjects accordion.
 * Hero: a 3D ramp you can drag or turn with the arrow keys. Scrolling down raises the ramp angle, slides the block, and resolves the weight F into its
 * components along (Fx = F sin theta) and across (Fy = F cos theta) the slope. GSAP ScrollTrigger ties it
 * to scroll position; with reduced motion, or without GSAP, the resolved frame is drawn once.
 * About: the paragraph lights up word by word as it scrolls through.
 * Subjects: one vertical slice per topic that widens on hover or focus.
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var DATA = window.MATHRIX_STUDY || [];
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- hero plane ---------- */
  var cv = document.getElementById('hp-canvas'), hero = document.getElementById('hero');
  var state = { p: reduceMotion ? 1 : 0, user: null, F: 50 };   // user: the angle a visitor set with the slider

  function arrow(ctx, x0, y0, x1, y1, color, label, dashed) {
    var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    if (len < 3) return;
    var ux = dx / len, uy = dy / len;
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = 1.5;
    if (dashed) ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * 10 - uy * 5, y1 - uy * 10 + ux * 5); ctx.lineTo(x1 - ux * 10 + uy * 5, y1 - uy * 10 - ux * 5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    if (label) badge(ctx, x1 + ux * 16, y1 + uy * 16, label);
  }

  // a square numbered callout, matched by the list under the figure
  function badge(ctx, x, y, n) {
    var s = 20, ink = css('--text');
    ctx.save();
    ctx.fillStyle = css('--surface'); ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.strokeRect(x - s / 2 + 0.5, y - s / 2 + 0.5, s - 1, s - 1);
    ctx.fillStyle = ink; ctx.font = '600 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(n, x, y + 0.5);
    ctx.restore();
  }

  // view angles in degrees; drag or the arrow keys turn the model (yaw) and tip it towards you (pitch)
  var view = { yaw: -28, pitch: 16 };

  // orthographic projection: turn about the vertical axis, then tip about the horizontal one
  // pencil marks: each path is stroked twice with a small, seeded wobble, so the marks look hand-drawn but stay the same every frame
  var seed = 7;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function pencil(ctx, pts, r) {
    for (var pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      pts.forEach(function (o, i) { var x = o.x + (rnd() - 0.5) * r, y = o.y + (rnd() - 0.5) * r; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
    }
  }

  function rot(v) {
    var a = view.yaw * Math.PI / 180, b = view.pitch * Math.PI / 180;
    var x = v[0] - 0.5, y = v[1], z = v[2];
    var x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
    return [x1, y * Math.cos(b) - z1 * Math.sin(b), y * Math.sin(b) + z1 * Math.cos(b)];
  }

  function draw() {
    if (!cv || !cv.clientWidth) return;
    var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var p = state.p, ink = css('--text'), mut = css('--text-3'), surf = css('--surface');
    var deg = state.user !== null ? state.user : 8 + 24 * p, th = deg * Math.PI / 180;   // scroll: 8 deg to 32 deg
    var D = 0.4, Hm = Math.tan(Math.max(32, deg) * Math.PI / 180), H = Math.tan(th), z2 = D / 2;

    // fit the floor and the steepest wedge in the frame, so the scale stays put while the ramp rises
    var fit = [[-0.1, 0, -0.34], [-0.1, 0, 0.34], [1.14, 0, -0.34], [1.14, 0, 0.34], [0, Hm, -z2], [0, Hm, z2]].map(rot);
    var xs = fit.map(function (q) { return q[0]; }), ys = fit.map(function (q) { return q[1]; });
    var minX = Math.min.apply(0, xs), maxX = Math.max.apply(0, xs), minY = Math.min.apply(0, ys), maxY = Math.max.apply(0, ys);
    var top = 44, bot = 30, side = 28;
    var k = Math.min((w - 2 * side) / (maxX - minX), (h - top - bot) / (maxY - minY));
    var ox = side + ((w - 2 * side) - (maxX - minX) * k) / 2 - minX * k, oy = h - bot - ((h - top - bot) - (maxY - minY) * k) / 2 + minY * k;
    function P2(v) { var r = rot(v); return { x: ox + r[0] * k, y: oy - r[1] * k, z: r[2] }; }
    function poly(pts, fill) {
      var q = pts.map(P2);
      ctx.beginPath(); q.forEach(function (o, i) { if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); }); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.stroke();
    }
    function faces(list) {   // far faces first
      list.map(function (f) { return { f: f, z: f.reduce(function (t, v) { return t + rot(v)[2]; }, 0) / f.length }; })
        .sort(function (a, b) { return a.z - b.z; })
        .forEach(function (o) { poly(o.f, surf); });
    }

    ctx.lineWidth = 1; ctx.lineJoin = 'round';
    ctx.strokeStyle = mut; poly([[-0.1, 0, -0.34], [1.14, 0, -0.34], [1.14, 0, 0.34], [-0.1, 0, 0.34]]);
    // ground hatching under the front edge, as on an engineering drawing
    seed = 7; ctx.lineCap = 'round';
    var g0 = P2([-0.1, 0, 0.34]), g1 = P2([1.14, 0, 0.34]), gl = Math.hypot(g1.x - g0.x, g1.y - g0.y);
    for (var s = 10; s < gl - 4; s += 14) { var gx = g0.x + (g1.x - g0.x) * s / gl, gy = g0.y + (g1.y - g0.y) * s / gl; pencil(ctx, [{ x: gx, y: gy + 1 }, { x: gx - 7, y: gy + 9 }], 1.4); }
    ctx.strokeStyle = ink;
    faces([
      [[0, 0, z2], [1, 0, z2], [0, H, z2]], [[0, 0, -z2], [1, 0, -z2], [0, H, -z2]],
      [[0, 0, -z2], [0, 0, z2], [0, H, z2], [0, H, -z2]], [[0, H, -z2], [0, H, z2], [1, 0, z2], [1, 0, -z2]]
    ]);

    // the angle at the foot of the slope, on the front face
    var arc = []; for (var i = 0; i <= 12; i++) { var a = th * i / 12; arc.push([1 - 0.12 * Math.cos(a), 0.12 * Math.sin(a), z2]); }
    ctx.beginPath(); arc.map(P2).forEach(function (o, i) { if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); }); ctx.stroke();
    var b4 = P2([1 - 0.22 * Math.cos(th / 2), 0.22 * Math.sin(th / 2), z2]);

    // the block, a cube resting on the slope
    var d = [Math.cos(th), -Math.sin(th), 0], n = [Math.sin(th), Math.cos(th), 0], bs = 0.08;
    var sl = (0.15 + 0.4 * p) / Math.cos(th);
    var C = [d[0] * sl + n[0] * bs / 2, H + d[1] * sl + n[1] * bs / 2, 0];
    function at(u, v, t) { return [C[0] + (d[0] * u + n[0] * v) * bs / 2, C[1] + (d[1] * u + n[1] * v) * bs / 2, t * bs / 2]; }
    faces([
      [at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)], [at(-1, -1, -1), at(1, -1, -1), at(1, 1, -1), at(-1, 1, -1)],
      [at(-1, 1, -1), at(1, 1, -1), at(1, 1, 1), at(-1, 1, 1)], [at(-1, -1, -1), at(-1, 1, -1), at(-1, 1, 1), at(-1, -1, 1)],
      [at(1, -1, -1), at(1, 1, -1), at(1, 1, 1), at(1, -1, 1)]
    ]);

    // a pencil loop round the block, like a note on a worksheet
    var cb = P2(C), R = bs * k * 1.05, pl = [];
    for (var j = 0; j <= 26; j++) { var an = -0.6 + j / 26 * Math.PI * 2.15, rr = R * (1 + (rnd() - 0.5) * 0.12); pl.push({ x: cb.x + Math.cos(an) * rr * 1.3, y: cb.y + Math.sin(an) * rr }); }
    ctx.save(); ctx.strokeStyle = mut; ctx.lineWidth = 1.2; pencil(ctx, pl, 1.6); ctx.restore();

    // F resolves: the components grow out of the weight as p rises
    var L = 0.09 + 0.003 * state.F, q = state.user !== null ? 1 : Math.max(0, Math.min(1, (p - 0.1) / 0.6));
    var c = P2(C), F = P2([C[0], C[1] - L, 0]);
    var Fx = P2([C[0] + d[0] * L * Math.sin(th) * q, C[1] + d[1] * L * Math.sin(th) * q, 0]);
    var Fy = P2([C[0] - n[0] * L * Math.cos(th) * q, C[1] - n[1] * L * Math.cos(th) * q, 0]);
    if (q > 0.02) {
      ctx.save(); ctx.strokeStyle = mut; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(F.x, F.y); ctx.lineTo(Fx.x, Fx.y); ctx.moveTo(F.x, F.y); ctx.lineTo(Fy.x, Fy.y); ctx.stroke();
      ctx.restore();
      arrow(ctx, c.x, c.y, Fx.x, Fx.y, css('--mech'), '2');
      arrow(ctx, c.x, c.y, Fy.x, Fy.y, css('--math'), '3');
    }
    arrow(ctx, c.x, c.y, F.x, F.y, ink, '1');
    badge(ctx, b4.x, b4.y, '4');

    ctx.fillStyle = ink; ctx.font = '12px "JetBrains Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('θ = ' + (th * 180 / Math.PI).toFixed(1) + '°', 16, 26);
    var tw = ctx.measureText('θ = 00.0°').width; ctx.strokeStyle = mut; pencil(ctx, [{ x: 14, y: 33 }, { x: 16 + tw * 0.5, y: 34 }, { x: 18 + tw, y: 32 }], 1.2);
    ctx.fillStyle = css('--text-2'); ctx.textAlign = 'right';
    ctx.fillText('Drag to turn', w - 16, 26);
    readout(deg);
  }

  // the sliders under the ramp: angle and weight, with Fx and Fy worked out
  var tIn = document.getElementById('hp-theta'), fIn = document.getElementById('hp-f'), readEl = document.getElementById('hp-read'), lastRead = '';
  function fill(el) { el.style.setProperty('--fill', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); }
  function readout(deg) {
    if (!tIn) return;
    if (state.user === null) tIn.value = Math.round(deg);
    var r = deg * Math.PI / 180, html = '<div><dt>Along the slope</dt><dd>' + (state.F * Math.sin(r)).toFixed(1) + ' N</dd></div>' +
      '<div><dt>Across the slope</dt><dd>' + (state.F * Math.cos(r)).toFixed(1) + ' N</dd></div>';
    if (html === lastRead) return;
    lastRead = html; readEl.innerHTML = html;
    document.getElementById('hp-theta-out').textContent = Math.round(deg) + '°';
    document.getElementById('hp-f-out').textContent = state.F + ' N';
    fill(tIn); fill(fIn);
  }
  if (tIn) {
    tIn.addEventListener('input', function () { state.user = +tIn.value; draw(); });
    fIn.addEventListener('input', function () { state.F = +fIn.value; draw(); });
  }

  // turning: a mouse or pen drags both ways; touch only turns sideways, so a vertical swipe still scrolls the page
  function turn(dy, dp) {
    view.yaw = Math.max(-65, Math.min(15, view.yaw + dy));     // the slope face stays in view
    view.pitch = Math.max(0, Math.min(40, view.pitch + dp));
    draw();
  }
  if (cv) {
    var drag = null;
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      turn((e.clientX - drag.x) * 0.4, drag.touch ? 0 : (e.clientY - drag.y) * 0.3);
      drag.x = e.clientX; drag.y = e.clientY;
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { drag = null; }); });
    cv.addEventListener('keydown', function (e) {
      var m = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (m) { e.preventDefault(); turn(m[0], m[1]); }
    });
  }

  if (cv && hero) {
    window.addEventListener('resize', draw);
    document.addEventListener('mathrix:theme', draw);
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(cv);
    if (gsap && ST && !reduceMotion) {
      gsap.registerPlugin(ST);
      gsap.to(state, {
        p: 1, ease: 'none', onUpdate: draw,
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 }
      });
    }
    draw();
  }

  /* ---------- About: word-by-word reveal ---------- */
  var about = document.querySelector('.about-text');
  if (about && gsap && ST && !reduceMotion) {
    about.innerHTML = about.textContent.split(/(\s+)/).map(function (wd) {
      return /^\s+$/.test(wd) ? wd : '<span class="scrub-word">' + esc(wd) + '</span>';
    }).join('');
    gsap.fromTo(about.querySelectorAll('.scrub-word'), { opacity: 0.15 }, {
      opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: about, start: 'top 85%', end: 'bottom 50%', scrub: true }
    });
  }

  /* ---------- Subjects: horizontal accordion, one slice per topic ---------- */
  var hacc = document.getElementById('hacc');
  if (hacc) {
    var topics = [], label = {};
    ((window.MATHRIX_CONFIG || {}).clubs || []).forEach(function (c) { c.subjects.forEach(function (x) { label[x.id] = x.label; }); });
    DATA.forEach(function (d) {
      var t = topics.filter(function (x) { return x.topic === d.topic && x.subject === d.subject; })[0];
      if (!t) { t = { topic: d.topic, subject: d.subject, los: [] }; topics.push(t); }
      t.los.push(d);
    });
    // LO numbers match the Study Hub: position of the folder within its grade
    function loNum(d) { return DATA.filter(function (x) { return x.grade === d.grade; }).indexOf(d) + 1; }
    hacc.innerHTML = topics.map(function (t, i) {
      return '<div class="hacc-slice' + (i === 0 ? ' is-open' : '') + '" role="listitem" data-subject="' + t.subject + '">' +
        '<p class="hacc-label"><span>' + esc(label[t.subject] || t.subject) + '</span> ' + esc(t.topic) + '</p>' +
        '<div class="hacc-body"><ul>' + t.los.map(function (d) {
          return '<li><b>G' + d.grade + ' LO' + loNum(d) + '</b> ' + esc(d.title) + '</li>';
        }).join('') + '</ul>' +
        '<a class="interactive-hover-btn" href="#/study?subject=' + t.subject + '&amp;q=' + encodeURIComponent(t.topic) + '">Study ' + esc(t.topic) + '</a></div></div>';
    }).join('');
    function openSlice(el) {
      if (!el) return;
      Array.prototype.forEach.call(hacc.children, function (c) { c.classList.toggle('is-open', c === el); });
    }
    hacc.addEventListener('pointerover', function (e) { openSlice(e.target.closest('.hacc-slice')); });
    hacc.addEventListener('focusin', function (e) { openSlice(e.target.closest('.hacc-slice')); });
  }

  // Orbit: the ring turns with scroll through its section, and a mouse tilts it a little
  var ring = document.getElementById('orb-ring');
  if (ring && !reduceMotion) {
    var stage = ring.parentNode, live = false, raf = 0;
    var cur = { ry: -25, rx: 0 }, tgt = { ry: -25, rx: 0, px: 0 };
    var tick = function () {
      raf = 0;
      var r = stage.getBoundingClientRect(), vh = window.innerHeight;
      tgt.ry = -25 - Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))) * 270 + tgt.px;
      cur.ry += (tgt.ry - cur.ry) * 0.12; cur.rx += (tgt.rx - cur.rx) * 0.12;
      ring.style.transform = 'rotateX(' + cur.rx.toFixed(2) + 'deg) rotateY(' + cur.ry.toFixed(2) + 'deg)';
      if (live && (Math.abs(tgt.ry - cur.ry) > 0.05 || Math.abs(tgt.rx - cur.rx) > 0.05)) raf = requestAnimationFrame(tick);
    };
    var kick = function () { if (live && !raf) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(function (e) { live = e[0].isIntersecting; kick(); }).observe(stage);
    window.addEventListener('scroll', kick, { passive: true });
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = stage.getBoundingClientRect();
      tgt.px = ((e.clientX - b.left) / b.width - 0.5) * 16;
      tgt.rx = (0.5 - (e.clientY - b.top) / b.height) * 10;
      kick();
    });
    stage.addEventListener('pointerleave', function () { tgt.px = 0; tgt.rx = 0; kick(); });
  }

  // views start hidden; recompute trigger positions once each new view has laid out
  if (ST) document.addEventListener('mathrix:route', function () { ST.refresh(); draw(); });
})();
