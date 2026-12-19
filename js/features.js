/* Features picked from 21st.dev on 19 Dec 2026, each rebuilt by hand (see CREDITS.md). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- B2 gooey drop buttons: add the pill, the drop and the arrow to every button ---------- */
  function gooify(root) {
    $$('.interactive-hover-btn, .btn', root).concat(root.matches && root.matches('.interactive-hover-btn, .btn') ? [root] : []).forEach(function (b) {
      if (b.querySelector(':scope > .gy')) return;
      var g = document.createElement('span'), a = document.createElement('span');
      g.className = 'gy'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i>';
      a.className = 'gy-a'; a.setAttribute('aria-hidden', 'true');
      a.textContent = b.target === '_blank' ? '\u2197' : '\u2192';
      b.insertBefore(g, b.firstChild); b.appendChild(a);
      // pale buttons also get the mint light that runs round the outline (after "Gooey CTA" plus a border beam)
      if (!b.matches('.interactive-hover-btn--solid, .btn-primary')) { var r = document.createElement('span'); r.className = 'gy-beam'; r.setAttribute('aria-hidden', 'true'); b.insertBefore(r, g.nextSibling); }
    });
  }
  gooify(document.body);
  // buttons drawn later (Study Hub rows, team and contact cards) get theirs too
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) gooify(n); }); });
  }).observe(document.body, { childList: true, subtree: true });
  // phones: a tap melts the drop in for a moment
  document.addEventListener('pointerdown', function (e) {
    var b = e.pointerType !== 'mouse' && e.target.closest && e.target.closest('.interactive-hover-btn, .btn, .hero-link, .pl-all');
    if (!b) return;
    b.classList.add('gy-on'); clearTimeout(b._gy); b._gy = setTimeout(function () { b.classList.remove('gy-on'); }, 900);
  }, { passive: true });

  /* ---------- H1 headline decodes from math symbols into words (after "Text Decode" by erictsai83, MIT) ---------- */
  var title = document.getElementById('home-title');
  function decode() {
    var words = $$('.w > span', title), SYM = '\u2211\u222b\u2202\u03b8\u03c0\u0394\u221a\u2248\u00b1\u03bc\u03c9\u03bb';
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    words.forEach(function (w, i) {
      var txt = w.textContent, t0 = 0, delay = 260 + i * 70;
      w.style.width = w.getBoundingClientRect().width + 'px'; w.style.whiteSpace = 'nowrap';   // each word keeps its width, so nothing moves
      setTimeout(function step(now) {
        if (typeof now !== 'number') { requestAnimationFrame(step); return; }
        if (!t0) t0 = now;
        var p = Math.min(1, (now - t0) / 700), n = Math.floor(p * txt.length), out = '';
        for (var k = 0; k < txt.length; k++) out += k < n ? txt[k] : SYM[(Math.random() * SYM.length) | 0];
        w.textContent = out;
        if (p < 1) requestAnimationFrame(step); else { w.textContent = txt; w.style.width = w.style.whiteSpace = ''; if (i === words.length - 1) title.removeAttribute('aria-label'); }
      }, delay);
    });
  }
  // measure once the display font is in, so the locked widths are the real ones
  if (title && !reduce) (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(decode);

  /* ---------- T2 a highlighter sweeps behind key words as they come into view (after "Text Highlighter" by Daniel Petho, MIT) ---------- */
  var marks = $$('.mk');
  if (reduce || !('IntersectionObserver' in window)) marks.forEach(function (m) { m.classList.add('in'); });
  else {
    var mio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); mio.unobserve(e.target); } }); }, { threshold: 1 });
    marks.forEach(function (m) { mio.observe(m); });
  }

  /* ---------- S3 floating finder for the Study Hub (after "ScrollSpy" by Dmitry, GooseUI, MIT) ---------- */
  var spy = document.getElementById('spy');
  if (spy) {
    var btns = $$('[data-spy]', spy), targets = btns.map(function (b) { return document.getElementById(b.getAttribute('data-spy')); });
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { targets[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    });
    var spyMark = function () {
      var cur = -1, line = window.innerHeight * 0.4;
      targets.forEach(function (t, i) { if (t && t.offsetParent && t.getBoundingClientRect().top < line) cur = i; });
      btns.forEach(function (b, i) { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      spy.classList.toggle('is-on', cur >= 0);
    };
    window.addEventListener('scroll', spyMark, { passive: true });
    document.addEventListener('mathrix:route', spyMark);
  }

  /* ---------- S4 phones: learning outcome cards stack under the filter bar (after "Scroll Stacking Cards" by Aakash, MIT) ---------- */
  var fb = document.querySelector('.filterbar');
  function fbH() { if (fb && fb.offsetHeight) document.documentElement.style.setProperty('--fb-h', fb.offsetHeight + 'px'); }
  window.addEventListener('resize', fbH);
  document.addEventListener('mathrix:route', fbH);
  fbH();
})();
