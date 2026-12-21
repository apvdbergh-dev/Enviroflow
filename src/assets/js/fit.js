/* Maatkiezer (elke keuze is een echt product) en de rekenhulp voor de 110%-regel. */
(function () {
  'use strict';
  var EF = window.EF; var root = document.documentElement; var box = document.querySelector('[data-fit]'); var N = new Intl.NumberFormat(EF.locale);
  if (box) {
    var items = JSON.parse(box.querySelector('[data-fit-data]').textContent); var stage = box.querySelector('[data-fit-stage]'); var cv = stage.querySelector('canvas'); var api = null, cur = null, seen = false, running = false, drag = 0;
    var q = function (s) { return box.querySelector(s); }; var val = function (n) { return q('input[name="fit-' + n + '"]:checked').value; };
    var spec = function (x) { return { l: x.l, w: x.w, h: x.h, cap: x.cap, mat: x.mat, load: x.load, n: x.n || 1, label: x.label }; };
    var paint = function (animate) {
      var use = val('use'); var sizeBox = q('[data-fit-sizes]');
      sizeBox.querySelectorAll('[data-use]').forEach(function (s) { s.hidden = s.getAttribute('data-use') !== use; });
      var on = q('input[name="fit-size"]:checked'); if (on.closest('[data-use]').hidden) { on = sizeBox.querySelector('[data-use="' + use + '"] input'); on.checked = true; }
      var x = items.filter(function (i) { return i.key === on.value && i.mat === val('mat'); })[0]; if (!x || x === cur) return; cur = x;
      q('[data-fit-name]').textContent = x.name; q('[data-fit-dim]').textContent = x.dim; q('[data-fit-rule]').textContent = x.rule; q('[data-fit-link]').setAttribute('href', x.url);
      var b = q('[data-add-to-cart]'); b.setAttribute('data-add-to-cart', x.id); b.setAttribute('data-name', x.name); q('[data-price-excl]').setAttribute('data-price-excl', x.price); EF.applyVat();
      var cap = q('[data-fit-cap]'); var from = parseInt(cap.textContent.replace(/\D/g, ''), 10) || 0; var t0 = performance.now(); var unit = EF.L(' liter', ' litres');
      if (!animate || root.classList.contains('v3d') === false) cap.textContent = N.format(x.cap) + unit;
      else (function tick(now) { var k = Math.min(1, (now - t0) / 700); k = 1 - Math.pow(1 - k, 3); if (cur !== x) return; cap.textContent = N.format(Math.round(from + (x.cap - from) * k)) + unit; if (k < 1) requestAnimationFrame(tick); })(t0);
      if (api) { api.scene.set(spec(x)); run(); }
    };
    box.addEventListener('change', function (e) { if (e.target.name && e.target.name.indexOf('fit-') === 0) paint(true); });
    var last = 0; var frame = function (now) { if (!seen || !api || document.hidden) { running = false; return; } var gap = now - last; last = now; api.scene.drag = drag; api.resize(); api.draw(1, now / 1000); api.pace(gap); requestAnimationFrame(frame); };
    var run = function () { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    paint(false);
    if (root.classList.contains('v3d') && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) run(); }).observe(stage);
      var io = new IntersectionObserver(function (es) { if (!es.some(function (e) { return e.isIntersecting; })) return; io.disconnect();
        EF.load3d().then(function (E) { api = E.mount(cv, 'picker', {}); if (!api) return; api.resize(); api.scene.set(spec(cur)); api.draw(1, performance.now() / 1000); stage.classList.add('is-live'); run(); }).catch(function () {}); }, { rootMargin: '60% 0px' });
      var arm = function () { ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { removeEventListener(ev, arm); }); io.observe(stage); }; ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, arm, { passive: true }); }); if (window.scrollY > 10) arm();
      // draaien met de muis of vinger
      var x0 = null, d0 = 0; stage.style.cursor = 'grab';
      stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; d0 = drag; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
      stage.addEventListener('pointermove', function (e) { if (x0 !== null) drag = d0 - (e.clientX - x0) * .008; });
      ['pointerup', 'pointercancel'].forEach(function (ev) { stage.addEventListener(ev, function () { x0 = null; stage.style.cursor = 'grab'; }); });
      document.addEventListener('visibilitychange', run);
    }
    EF.fitShow = function (key, use) { var u = q('input[name="fit-use"][value="' + use + '"]'), s = q('input[name="fit-size"][value="' + key + '"]'); if (u && s) { u.checked = true; s.checked = true; paint(true); } };
  }

  var calc = document.querySelector('[data-calc]');
  if (calc && box) {
    var all = JSON.parse(box.querySelector('[data-fit-data]').textContent).filter(function (i) { return i.n; }); var g = function (s) { return calc.querySelector(s); };
    var update = function () {
      var c = {}; var big = 0, sum = 0;
      calc.querySelectorAll('[data-count]').forEach(function (i) { var n = Math.max(0, Math.min(99, parseInt(i.value, 10) || 0)); var v = +i.closest('[data-vol]').getAttribute('data-vol'); c[i.getAttribute('data-count')] = n; if (n) big = Math.max(big, v); sum += n * v; });
      var other = Math.max(0, Math.min(100000, parseFloat(g('[data-other]').value) || 0)); if (other) { big = Math.max(big, other); sum += other; }
      var a = Math.ceil(big * 1.1 - 1e-6), b = Math.ceil(sum * .1 - 1e-6), need = Math.max(a, b); var L = EF.L(' liter', ' litres');
      g('[data-calc-need]').textContent = N.format(need); g('[data-calc-a]').textContent = N.format(a) + L; g('[data-calc-b]').textContent = N.format(b) + L; g('[data-calc-fill]').style.height = Math.min(96, Math.sqrt(need / 6000) * 100) + '%';
      var use = c.ibc && !c.drum && !c.can && !other ? 'ibc' : c.drum && !c.ibc && !c.can && !other ? 'drum' : ''; var n = use ? c[use] : 0;
      var fit = use ? all.filter(function (i) { return i.use === use && i.n >= n && i.cap >= need && i.mat === 'eva'; }).sort(function (x, y) { return x.n - y.n || x.cap - y.cap; })[0] : null;
      var out = g('[data-calc-advice]');
      if (!need) out.innerHTML = '<p>' + EF.L('Vul in wat er in de bak komt te staan.', 'Enter what will stand in the tray.') + '</p>';
      else if (fit) { var p2 = all.filter(function (i) { return i.key === fit.key && i.mat === 'pvc'; })[0]; var card = function (i, l) { return i ? '<a class="calc__pick" href="' + EF.esc(i.url) + '"><strong>' + l + '</strong><span data-price-excl="' + i.price + '">' + EF.fmt(i.price) + '</span> <small data-vat-label></small></a>' : ''; };
        out.innerHTML = '<h2>' + EF.L('Deze past', 'This one fits') + '</h2><p>' + EF.esc(fit.dim) + EF.L(', vangt ', ', holds ') + N.format(fit.cap) + EF.L(' liter op.', ' litres.') + '</p><div class="calc__picks">' + card(fit, 'Plus (EVA)') + card(p2, 'Starter (PVC)') + '</div>'; EF.applyVat(); if (EF.fitShow) EF.fitShow(fit.key, fit.use); }
      else out.innerHTML = '<h2>' + EF.L('Dit rekenen wij graag voor u uit', 'We are happy to work this out for you') + '</h2><p>' + EF.L('Voor deze combinatie kijken wij welke maat past, of maken wij een bak op maat.', 'For this combination we look at which size fits, or have a tray made to measure.') + '</p><a class="btn btn--primary" href="' + EF.url('/offerte-aanvragen/') + '?type=advies">' + EF.L('Vraag advies aan', 'Request advice') + '</a>';
    };
    calc.addEventListener('input', update);
    calc.addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (!b) return; var i = b.parentNode.querySelector('input'); i.value = Math.max(0, Math.min(99, (parseInt(i.value, 10) || 0) + parseInt(b.getAttribute('data-step'), 10))); update(); });
    calc.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }
})();
