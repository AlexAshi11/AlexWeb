/* Alexandre El Ashi: portfolio interactions
   Everything here is progressive enhancement: the page is complete without it. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------ header */
  var header = document.querySelector('[data-header]');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------ mobile menu */
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-menu]');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.nav__toggle-label').textContent = open ? 'Close' : 'Menu';
    menu.hidden = !open;
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (m) {
      if (m.matches) setMenu(false);
    });
  }

  /* ------------------------------------------------------------ active section in nav */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------------------------------------------ reveal on scroll */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var revealer = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (entry, i) {
        entry.target.style.setProperty('--rd', Math.min(i, 4) * 70 + 'ms');
        entry.target.classList.add('is-in');
        revealer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------ technical notes accordions */
  document.querySelectorAll('[data-notes]').forEach(function (notes) {
    var btn = notes.querySelector('.notes__toggle');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      notes.classList.toggle('is-open', open);
    });
  });

  /* ------------------------------------------------------------ Fig. 1: OU fan chart */
  var host = document.querySelector('[data-fanchart]');
  if (host) fanChart(host, document.querySelector('[data-resample]'));

  function fanChart(el, resampleBtn) {
    var NS = 'http://www.w3.org/2000/svg';
    var P = { mu: 82, theta: 0.045, sigma: 3.1, dt: 0.5, tPast: 60, tFuture: 90, x0: 66 };
    var Y = { min: 44, max: 116, ticks: [60, 80, 100] };
    var nPast = P.tPast / P.dt, nFut = P.tFuture / P.dt;
    var DRAWN = 40, SIMS = 500;
    var seed = 20261;
    var history, future, quant, svg, readout, w, h, animated = false;

    function rng(a) {
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function gaussian(r) {
      var u = 0, v = 0;
      while (u === 0) u = r();
      while (v === 0) v = r();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    function step(x, r) {
      return x + P.theta * (P.mu - x) * P.dt + P.sigma * Math.sqrt(P.dt) * gaussian(r);
    }

    function simulateHistory() {
      var r = rng(7), x = 78, out = [x];
      for (var i = 0; i < nPast; i++) { x = step(x, r); out.push(x); }
      // pin the last observation to x0 with a smooth linear correction
      var d = P.x0 - out[out.length - 1];
      return out.map(function (v, i) { return v + d * (i / nPast); });
    }

    function simulateFuture() {
      var r = rng(seed), paths = [];
      for (var s = 0; s < SIMS; s++) {
        var x = P.x0, p = [x];
        for (var i = 0; i < nFut; i++) { x = step(x, r); p.push(x); }
        paths.push(p);
      }
      var q = { p5: [], p25: [], p50: [], p75: [], p95: [] };
      var col = new Array(SIMS);
      for (var k = 0; k <= nFut; k++) {
        for (var j = 0; j < SIMS; j++) col[j] = paths[j][k];
        col.sort(function (a, b) { return a - b; });
        q.p5.push(col[Math.floor(0.05 * (SIMS - 1))]);
        q.p25.push(col[Math.floor(0.25 * (SIMS - 1))]);
        q.p50.push(col[Math.floor(0.50 * (SIMS - 1))]);
        q.p75.push(col[Math.floor(0.75 * (SIMS - 1))]);
        q.p95.push(col[Math.floor(0.95 * (SIMS - 1))]);
      }
      return { paths: paths.slice(0, DRAWN), q: q };
    }

    var M = { top: 18, bottom: 30 };
    function sx(t) { return ((t + P.tPast) / (P.tPast + P.tFuture)) * w; }
    function sy(v) { return M.top + (1 - (v - Y.min) / (Y.max - Y.min)) * (h - M.top - M.bottom); }
    function line(values, t0) {
      var d = '';
      for (var i = 0; i < values.length; i++) {
        d += (i ? 'L' : 'M') + sx(t0 + i * P.dt).toFixed(1) + ',' + sy(values[i]).toFixed(1);
      }
      return d;
    }
    function band(lo, hi) {
      var d = '';
      for (var i = 0; i < hi.length; i++) d += (i ? 'L' : 'M') + sx(i * P.dt).toFixed(1) + ',' + sy(hi[i]).toFixed(1);
      for (var j = lo.length - 1; j >= 0; j--) d += 'L' + sx(j * P.dt).toFixed(1) + ',' + sy(lo[j]).toFixed(1);
      return d + 'Z';
    }
    function node(tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    }
    function text(str, attrs, parent) { var t = node('text', attrs, parent); t.textContent = str; return t; }

    function buildFuture(layer) {
      while (layer.firstChild) layer.removeChild(layer.firstChild);
      node('path', { class: 'fc-band90', d: band(quant.p5, quant.p95) }, layer);
      node('path', { class: 'fc-band50', d: band(quant.p25, quant.p75) }, layer);
      var paths = node('g', { class: 'fc-paths' }, layer);
      future.paths.forEach(function (p) { node('path', { class: 'fc-path', d: line(p, 0) }, paths); });
      node('path', { class: 'fc-med', d: line(quant.p50, 0) }, layer);
    }

    function render() {
      w = el.clientWidth; h = el.clientHeight;
      if (!w || !h) return;
      el.innerHTML = '';
      svg = node('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true', focusable: 'false' });
      el.appendChild(svg);

      var narrow = w < 560;
      var grid = node('g', {}, svg);
      Y.ticks.forEach(function (v) {
        node('line', { class: 'fc-grid', x1: 0, x2: w, y1: Math.round(sy(v)) + 0.5, y2: Math.round(sy(v)) + 0.5 }, grid);
      });
      var base = Math.round(h - M.bottom) + 0.5;
      node('line', { class: 'fc-axis', x1: 0, x2: w, y1: base, y2: base }, grid);
      var xt = narrow ? [-60, 0, 45, 90] : [-60, -30, 0, 30, 60, 90];
      xt.forEach(function (t, i) {
        var x = sx(t);
        node('line', { class: 'fc-axis', x1: Math.round(x) + 0.5, x2: Math.round(x) + 0.5, y1: base, y2: base + 5 }, grid);
        var label = t === 0 ? 't₀ · today' : (t > 0 ? '+' + t + ' d' : '−' + Math.abs(t) + ' d');
        var anchor = i === 0 ? 'start' : (i === xt.length - 1 ? 'end' : 'middle');
        text(label, { class: 'fc-label' + (t === 0 ? ' fc-label--ink' : ''), x: x, y: base + 20, 'text-anchor': anchor }, grid);
      });

      var futureLayer = node('g', { class: 'fc-layer' }, svg);
      buildFuture(futureLayer);

      var x0 = Math.round(sx(0)) + 0.5;
      node('line', { class: 'fc-now', x1: x0, x2: x0, y1: M.top - 6, y2: base }, svg);
      var hist = node('path', { class: 'fc-hist', d: line(history, -P.tPast) }, svg);
      var labels = node('g', {}, svg);
      Y.ticks.forEach(function (v) { text(String(v), { class: 'fc-label', x: 0, y: sy(v) - 7 }, labels); });
      text(narrow ? '€/MWh' : '€/MWh · simulated', { class: 'fc-label', x: 0, y: 10 }, labels);
      text('observed', { class: 'fc-label fc-label--ink', x: x0 - 8, y: M.top + 4, 'text-anchor': 'end' }, svg);
      text('simulated', { class: 'fc-label', x: x0 + 8, y: M.top + 4 }, svg);

      var cursor = node('line', { class: 'fc-cursor', x1: 0, x2: 0, y1: M.top, y2: base }, svg);
      var dot = node('circle', { class: 'fc-dot', r: 3.5, cx: 0, cy: 0 }, svg);
      readout = document.createElement('div');
      readout.className = 'fc-readout';
      el.appendChild(readout);

      el.onpointermove = function (e) {
        if (e.pointerType === 'touch') return;
        var rect = el.getBoundingClientRect();
        var px = Math.max(0, Math.min(w, e.clientX - rect.left));
        var t = (px / w) * (P.tPast + P.tFuture) - P.tPast;
        var html, vy, cx;
        if (t >= 0) {
          var k = Math.round(t / P.dt);
          var td = Math.round(k * P.dt);
          cx = sx(k * P.dt); vy = quant.p50[k];
          html = 't₀ + ' + td + ' d<br>P95 ' + quant.p95[k].toFixed(1) + '<br><b>P50 ' + quant.p50[k].toFixed(1) + '</b><br>P5&nbsp; ' + quant.p5[k].toFixed(1);
        } else {
          var j = Math.round((t + P.tPast) / P.dt);
          cx = sx(-P.tPast + j * P.dt); vy = history[j];
          html = 't₀ − ' + Math.round(P.tPast - j * P.dt) + ' d<br>observed ' + history[j].toFixed(1);
        }
        cursor.setAttribute('x1', cx); cursor.setAttribute('x2', cx);
        dot.setAttribute('cx', cx); dot.setAttribute('cy', sy(vy));
        readout.innerHTML = html;
        var rw = readout.offsetWidth;
        var left = cx + 14 + rw > w ? cx - 14 - rw : cx + 14;
        readout.style.left = left + 'px';
        readout.style.top = M.top + 'px';
        el.classList.add('is-hover');
      };
      el.onpointerleave = function () { el.classList.remove('is-hover'); };

      if (!animated && !reduceMotion.matches) {
        animated = true;
        intro(hist, futureLayer);
      }
    }

    function intro(hist, layer) {
      var len = hist.getTotalLength();
      hist.style.strokeDasharray = len;
      hist.style.strokeDashoffset = len;
      layer.style.opacity = 0;
      var paths = layer.querySelectorAll('.fc-path, .fc-med');
      var run = function () {
        hist.style.transition = 'stroke-dashoffset 1100ms cubic-bezier(.65,0,.35,1)';
        hist.style.strokeDashoffset = 0;
        paths.forEach(function (p, i) {
          var l = p.getTotalLength();
          p.style.strokeDasharray = l;
          p.style.strokeDashoffset = l;
          p.style.transition = 'stroke-dashoffset 1300ms cubic-bezier(.22,1,.36,1) ' + (1000 + i * 14) + 'ms';
        });
        layer.style.transition = 'opacity 500ms ease 950ms';
        requestAnimationFrame(function () {
          layer.style.opacity = 1;
          paths.forEach(function (p) { p.style.strokeDashoffset = 0; });
        });
      };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { io.disconnect(); requestAnimationFrame(run); }
        }, { threshold: 0.3 });
        io.observe(el);
      } else { run(); }
    }

    history = simulateHistory();
    future = simulateFuture();
    quant = future.q;
    render();

    var raf;
    if ('ResizeObserver' in window) {
      var lastW = el.clientWidth;
      new ResizeObserver(function () {
        if (el.clientWidth === lastW) return;
        lastW = el.clientWidth;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(render);
      }).observe(el);
    }

    if (resampleBtn) {
      resampleBtn.addEventListener('click', function () {
        seed = (seed * 48271 + 11) % 2147483647;
        future = simulateFuture();
        quant = future.q;
        var layer = svg.querySelector('.fc-layer');
        if (reduceMotion.matches) { buildFuture(layer); return; }
        layer.style.transition = '';
        layer.style.opacity = '';
        layer.classList.add('is-fading');
        setTimeout(function () {
          buildFuture(layer);
          layer.classList.remove('is-fading');
        }, 260);
      });
    }
  }
})();
