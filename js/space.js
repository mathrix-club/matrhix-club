/*
 * Home motion: the hero's construction lines and the subject solar system.
 * The lines follow the pointer, the phone's tilt and the scroll. Each subject is a planet;
 * tap one to fly in. With reduced motion everything stays still and the fly-in is instant.
 * Ideas after "Hero Golden Spiral" (Chánh Đại, MIT) and "Background Paths" (Kokonut UI, MIT); see CREDITS.md.
 */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.getElementById('hero');
  var stage = document.getElementById('sol-stage');
  if (!hero || !stage) return;

  /* ---------- shared input: pointer, tilt and scroll, each from -1 to 1 ---------- */
  var tx = 0, ty = 0, px = 0, py = 0;
  function aim(e, el) {
    var r = el.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }
  hero.addEventListener('pointermove', function (e) { aim(e, hero); }, { passive: true });
  hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; });
  function onTilt(e) {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30));
    ty = Math.max(-1, Math.min(1, (e.beta - 40) / 30));
  }
  if (!still && window.DeviceOrientationEvent) {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iPhone asks first, so the tilt starts only after a tap
      if (matchMedia('(pointer: coarse)').matches) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'hp-tilt'; b.textContent = 'Turn on tilt';
        b.addEventListener('click', function () {
          DeviceOrientationEvent.requestPermission().then(function (s) {
            if (s === 'granted') { window.addEventListener('deviceorientation', onTilt); b.remove(); }
          }).catch(function () {});
        });
        hero.appendChild(b);   // placed over the hero's corner, so nothing below it moves
      }
    } else {
      window.addEventListener('deviceorientation', onTilt);
    }
  }

  /* ---------- hero: golden rectangles and spiral that draw themselves in ---------- */
  var lines = document.createElementNS(NS, 'svg');
  lines.setAttribute('class', 'hp-lines'); lines.setAttribute('viewBox', '0 0 1004 620'); lines.setAttribute('aria-hidden', 'true');
  var x = 0, y = 0, w = 1004, h = 620, html = '<rect x="0.5" y="0.5" width="1003" height="619"/><line class="diag" x1="0" y1="620" x2="1004" y2="0"/>';
  for (var n = 0, dir = 0; n < 9; n++, dir = (dir + 1) % 4) {
    var s = Math.min(w, h), a1, a2, l;
    if (dir === 0) { l = [x + s, y, x + s, y + s]; a1 = [x, y + s]; a2 = [x + s, y]; x += s; w -= s; }
    else if (dir === 1) { l = [x, y + s, x + s, y + s]; a1 = [x, y]; a2 = [x + s, y + s]; y += s; h -= s; }
    else if (dir === 2) { l = [x + w - s, y, x + w - s, y + s]; a1 = [x + w, y]; a2 = [x + w - s, y + s]; w -= s; }
    else { l = [x, y + h - s, x + s, y + h - s]; a1 = [x + s, y + h]; a2 = [x, y + h - s]; h -= s; }
    html += '<line class="draw" style="--d:' + (0.15 * n) + 's" x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '"/>' +
      '<path class="draw" style="--d:' + (0.4 + 0.15 * n) + 's" d="M' + a1[0] + ' ' + a1[1] + 'A' + s + ' ' + s + ' 0 0 1 ' + a2[0] + ' ' + a2[1] + '"/>';
  }
  lines.innerHTML = '<g>' + html + '</g>';
  hero.insertBefore(lines, hero.firstChild);
  var lineG = lines.firstChild;
  Array.prototype.forEach.call(lineG.querySelectorAll('.draw'), function (p) { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); });

  /* ---------- solar system ---------- */
  var SUBJ = [
    { id: 'math', name: 'Math', href: '#/study?subject=math', text: 'Algebra, geometry and calculus basics, with a folder for every topic.' },
    { id: 'mechanics', name: 'Mechanics', href: '#/study?subject=mechanics', text: 'Kinematics, statics and dynamics, plus the ramp you can tilt yourself.' },
    { id: 'physics', name: 'Physics', page: '#/physics', title: 'Still accelerating', text: 'Our physics club is gaining speed but hasn\u2019t arrived yet. Current velocity: almost there. Please don\u2019t stand in front of it.' },
    { id: 'chemistry', name: 'Chemistry', page: '#/chemistry', title: 'Still in the flask', text: 'Our chemists are mixing something good. It needs a little more time to react. Please don\u2019t shake the page.' }
  ];
  var PL = [{ a: 96, sp: 0.55, r: 15, ph: 0.6 }, { a: 152, sp: 0.38, r: 19, ph: 2.6 }, { a: 208, sp: 0.27, r: 16, ph: 4.2 }, { a: 262, sp: 0.2, r: 16, ph: 1.4 }];
  var C = [300, 165], HOME = [20, 40, 560, 250];
  var sol = document.getElementById('sol'), info = document.getElementById('sol-info'), pick = document.getElementById('sol-pick');
  var M = 'M14 50V14h8l10 16 10-16h8v36h-8V30l-10 14-10-14v20z';
  function dust() {
    var o = '';
    for (var i = 0; i < 18; i++) { var a = i * 2.4, d = 5 + (i * 7) % 11; o += '<circle class="dust" cx="' + (Math.cos(a) * d).toFixed(1) + '" cy="' + (Math.sin(a) * d * 0.8).toFixed(1) + '" r="' + (1 + (i % 3) * 0.5) + '"/>'; }
    return o;
  }
  function body(i) {
    var r = PL[i].r;
    if (i === 0) return '<circle r="' + r + '" fill="var(--text)"/><path d="M' + (-r * 0.45) + ' ' + (-r * 0.1) + 'h' + r * 0.9 + 'M' + (-r * 0.45) + ' ' + r * 0.3 + 'h' + r * 0.9 + '" stroke="rgb(var(--bg-rgb))" stroke-width="1.6"/>';
    if (i === 1) return '<circle r="' + r + '" fill="var(--signal)"/><ellipse rx="' + r * 1.7 + '" ry="' + r * 0.45 + '" fill="none" stroke="var(--text)" stroke-width="1.4" transform="rotate(-18)"/>';
    return dust();
  }
  sol.innerHTML = '<g class="orbits">' + PL.map(function (p, i) { return '<ellipse class="orb-path' + (i > 1 ? ' soon' : '') + '"/>'; }).join('') + '</g><g class="back"></g>' +
    '<svg x="' + (C[0] - 42) + '" y="' + (C[1] - 42) + '" width="84" height="84" viewBox="0 0 64 64" fill="none" stroke="var(--signal)" stroke-width="2.5"><g transform="rotate(-18 32 32)"><path d="M3 32a29 10 0 0 1 58 0"/></g><path d="' + M + '" fill="var(--text)" stroke="none"/><g transform="rotate(-18 32 32)"><path d="M3 32a29 10 0 0 0 58 0"/><circle cx="46.5" cy="40.7" r="4.2" fill="var(--signal)" stroke="none"/></g></svg>' +
    '<g class="front"></g>';
  var orbits = sol.querySelector('.orbits').children, back = sol.querySelector('.back'), front = sol.querySelector('.front');
  var planets = SUBJ.map(function (s, i) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'sol-pl'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
    g.setAttribute('aria-label', s.name + (s.href ? '' : ', still forming'));
    g.innerHTML = '<g>' + body(i) + '<circle class="ring" r="' + (PL[i].r + 6) + '"/></g><text x="' + (PL[i].r + 8) + '" y="4">' + s.name + '</text>' + (s.href ? '' : '<text class="s" x="' + (PL[i].r + 8) + '" y="20">still forming</text>');
    g.addEventListener('click', function () { select(i); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
    front.appendChild(g);
    return g;
  });
  pick.innerHTML = SUBJ.map(function (s, i) { return '<li><button type="button" data-i="' + i + '" aria-pressed="false">' + s.name + (s.href ? '' : ' (soon)') + '</button></li>'; }).join('');
  pick.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) select(+b.getAttribute('data-i')); });
  var intro = info.innerHTML, zoom = null, vb = HOME.slice(), vbT = HOME.slice(), tilt = 0.4, spin = 0, pos = [];
  function select(i) {
    var s = SUBJ[i];
    zoom = i; stage.classList.add('zoomed');
    Array.prototype.forEach.call(pick.querySelectorAll('button'), function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    info.innerHTML = '';
    var t = document.createElement('b'); t.textContent = s.href ? s.name : s.name + ': ' + s.title;
    var d = document.createElement('span'); d.textContent = s.text;
    info.appendChild(t); info.appendChild(d);
    var a = document.createElement('a'); a.href = s.href || s.page; a.textContent = s.href ? 'Open ' + s.name + ' in the Study Hub' : 'Visit the ' + s.name + ' page'; info.appendChild(a);
    if (still) frame(0);
  }
  document.getElementById('sol-back').addEventListener('click', function () {
    zoom = null; vbT = HOME.slice(); stage.classList.remove('zoomed'); info.innerHTML = intro;
    Array.prototype.forEach.call(pick.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (still) frame(0);
  });

  function frame(dt) {
    px += (tx - px) * 0.07; py += (ty - py) * 0.07;
    // hero lines drift with the pointer or tilt, and rise slowly with the scroll
    var sy = Math.min(window.scrollY, 900) * 0.12;
    lineG.setAttribute('transform', 'translate(' + (-px * 14).toFixed(2) + ' ' + (-py * 10 - sy).toFixed(2) + ')');
    // the orbit plane leans with the same input
    tilt += ((0.4 + py * 0.15) - tilt) * 0.06; spin += (px * 0.25 - spin) * 0.06;
    var rr = spin * 20 * Math.PI / 180;
    for (var i = 0; i < 4; i++) {
      var p = PL[i], o = orbits[i];
      o.setAttribute('cx', C[0]); o.setAttribute('cy', C[1]); o.setAttribute('rx', p.a); o.setAttribute('ry', (p.a * tilt).toFixed(1));
      o.setAttribute('transform', 'rotate(' + (spin * 20).toFixed(2) + ' ' + C[0] + ' ' + C[1] + ')');
      if (zoom === null) p.ph += p.sp * dt;
      var ex = p.a * Math.cos(p.ph), ey = p.a * tilt * Math.sin(p.ph);
      var X = C[0] + ex * Math.cos(rr) - ey * Math.sin(rr), Y = C[1] + ex * Math.sin(rr) + ey * Math.cos(rr), inFront = Math.sin(p.ph) > 0;
      pos[i] = [X, Y];
      planets[i].setAttribute('transform', 'translate(' + X.toFixed(1) + ' ' + Y.toFixed(1) + ') scale(' + (0.82 + 0.14 * (Math.sin(p.ph) + 1)).toFixed(3) + ')');
      var want = inFront ? front : back;
      if (planets[i].parentNode !== want) want.appendChild(planets[i]);
    }
    if (zoom !== null) vbT = [pos[zoom][0] - 130, pos[zoom][1] - 71, 260, 142];
    var k = still ? 1 : 0.09;
    for (var j = 0; j < 4; j++) vb[j] += (vbT[j] - vb[j]) * k;
    sol.setAttribute('viewBox', vb.map(function (v) { return v.toFixed(2); }).join(' '));
  }
  frame(0);
  if (still) return;

  // run only while the hero or the solar system is on screen
  var seen = new Set(), last = 0, running = false;
  function loop(now) {
    if (!seen.size || document.hidden) { running = false; return; }
    frame(Math.min(0.05, (now - last) / 1000)); last = now;
    requestAnimationFrame(loop);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    if (seen.size && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  });
  io.observe(hero); io.observe(stage);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && seen.size && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } });
})();
