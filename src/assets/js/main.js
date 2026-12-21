/* EnviroFlow – algemene interactie: menu, zoeken, btw-schakelaar, winkelwagen-teller, cookies. */
(function () {
  'use strict';
  var root = document.documentElement; root.classList.add('js');
  var EF = window.EF || {};

  /* ---------- taal: EF.L('Nederlands', 'English') en interne links met /en ervoor ---------- */
  EF.en = EF.lang === 'en';
  EF.L = function (nl, en) { return EF.en ? en : nl; };
  EF.url = function (p) { return (EF.base || '') + p; };
  EF.locale = EF.en ? 'en-IE' : 'nl-NL';

  /* ---------- veilige opslag ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* opslag niet beschikbaar */ } }
  };
  EF.store = store;

  /* ---------- formattering ---------- */
  var nf = new Intl.NumberFormat(EF.locale, { style: 'currency', currency: 'EUR' });
  EF.fmt = function (n) { return nf.format(n); };
  EF.vatMode = function () { return store.get('ef-vat', 'excl'); };

  /* ---------- winkelwagen (alleen id + aantal; prijzen komen uit de catalogus) ---------- */
  var Cart = {
    items: function () { var c = store.get('ef-cart', []); return Array.isArray(c) ? c : []; },
    save: function (items) { store.set('ef-cart', items); Cart.updateCount(); document.dispatchEvent(new CustomEvent('ef:cart')); },
    add: function (id, qty) {
      qty = Math.max(1, Math.min(999, parseInt(qty, 10) || 1));
      var items = Cart.items(); var line = items.find(function (i) { return i.id === id; });
      if (line) line.qty = Math.min(999, line.qty + qty); else items.push({ id: id, qty: qty });
      Cart.save(items);
    },
    set: function (id, qty) {
      var items = Cart.items().map(function (i) { return i.id === id ? { id: id, qty: Math.max(1, Math.min(999, parseInt(qty, 10) || 1)) } : i; });
      Cart.save(items);
    },
    remove: function (id) { Cart.save(Cart.items().filter(function (i) { return i.id !== id; })); },
    clear: function () { Cart.save([]); },
    count: function () { return Cart.items().reduce(function (s, i) { return s + i.qty; }, 0); },
    updateCount: function () {
      var n = Cart.count();
      document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
      document.querySelectorAll('.cart-link').forEach(function (a) { a.setAttribute('aria-label', EF.L('Winkelwagen', 'Shopping cart') + (n ? ', ' + n + EF.L(' artikel' + (n === 1 ? '' : 'en'), ' item' + (n === 1 ? '' : 's')) : EF.L(', leeg', ', empty'))); });
    }
  };
  EF.cart = Cart;
  var catalogPromise;
  EF.catalog = function () {
    if (!catalogPromise) catalogPromise = fetch('/assets/data/catalog' + (EF.en ? '.en' : '') + '.json').then(function (r) { return r.json(); }).catch(function () { return {}; });
    return catalogPromise;
  };

  /* ---------- toast ---------- */
  var toastTimer;
  EF.toast = function (html) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = html; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 5000);
  };
  EF.addedToast = function (name) { EF.toast('<span>' + (name ? escapeHtml(name) + EF.L(' is toegevoegd aan uw winkelwagen.', ' has been added to your shopping cart.') : EF.L('Toegevoegd aan uw winkelwagen.', 'Added to your shopping cart.')) + '</span><a href="' + EF.url('/winkelwagen/') + '">' + EF.L('Bekijk winkelwagen', 'View shopping cart') + '</a>'); };
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  EF.esc = escapeHtml;

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    Cart.add(btn.getAttribute('data-add-to-cart'), 1);
    var card = btn.closest('.pcard');
    EF.fly(btn);
    EF.addedToast(btn.getAttribute('data-name') || (card ? card.getAttribute('data-name') : ''));
  });

  /* ---------- taalschakelaar: zoekopdracht/ordernummer meenemen en het knopje eerst laten schuiven ---------- */
  document.querySelectorAll('[data-lang-switch] a').forEach(function (a) {
    if (location.search || location.hash) a.setAttribute('href', a.getAttribute('href') + location.search + location.hash);
    a.addEventListener('click', function (e) {
      var sw = a.closest('[data-lang-switch]'); var to = a.getAttribute('data-lang');
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || sw.getAttribute('data-active') === to) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      document.querySelectorAll('[data-lang-switch]').forEach(function (s) { s.setAttribute('data-active', to); });
      setTimeout(function () { window.location.href = a.href; }, 200);
    });
  });

  /* ---------- verwachte verzenddatum: vanaf vandaag rekenen (de pagina is op een eerdere dag gebouwd) ---------- */
  document.querySelectorAll('[data-ship-days]').forEach(function (el) {
    var days = parseInt(el.getAttribute('data-ship-days'), 10); if (isNaN(days)) return;
    var d = new Date(Date.now() + days * 86400000);
    try { el.textContent = d.toLocaleDateString(EF.lang === 'en' ? 'en-GB' : 'nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); el.setAttribute('datetime', d.toISOString().slice(0, 10)); } catch (e) {}
  });

  /* ---------- btw-schakelaar ---------- */
  EF.applyVat = function () {
    var mode = EF.vatMode(); var rate = EF.vatRate || 0.21;
    document.querySelectorAll('[data-price-excl]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-price-excl'));
      if (!isNaN(v)) el.textContent = EF.fmt(mode === 'incl' ? v * (1 + rate) : v);
    });
    document.querySelectorAll('[data-vat-label]').forEach(function (el) { el.textContent = mode === 'incl' ? EF.L('incl. btw', 'incl. VAT') : EF.L('excl. btw', 'excl. VAT'); });
    // Regel onder de prijs: altijd het andere bedrag (standaard incl. btw).
    document.querySelectorAll('[data-price-alt]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-price-alt'));
      if (!isNaN(v)) el.textContent = mode === 'incl' ? EF.fmt(v) + ' ' + EF.L('excl. btw', 'excl. VAT') : EF.fmt(Math.round(v * (1 + rate) * 100) / 100) + ' ' + EF.L('incl. btw', 'incl. VAT');
    });
    document.querySelectorAll('[data-vat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vat') === mode)); });
  };
  document.querySelectorAll('[data-vat]').forEach(function (b) {
    b.addEventListener('click', function () { store.set('ef-vat', b.getAttribute('data-vat')); EF.applyVat(); document.dispatchEvent(new CustomEvent('ef:vat')); });
  });

  /* ---------- navigatie: één menu dat op desktop openklapt en op een telefoon in lagen schuift ---------- */
  var header = document.querySelector('[data-header]');
  var nav = document.querySelector('[data-nav]');
  var navScroll = nav && nav.querySelector('.nav__scroll');
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var veil = document.querySelector('[data-veil]');
  var ind = document.querySelector('.nav__ind');
  var desktop = window.matchMedia('(min-width: 1080px)');
  var items = nav ? Array.prototype.slice.call(nav.querySelectorAll('.nav__item')) : [];
  var lastFocus = null;
  var panelOf = function (btn) { return document.getElementById(btn.getAttribute('aria-controls')); };
  var openBtn = function () { return nav ? nav.querySelector('.nav__exp[aria-expanded="true"]') : null; };

  // oranje band onder het menu: volgt de muis en keert terug naar de huidige pagina
  function mark(item) {
    if (!ind || !desktop.matches) return;
    var link = item && item.querySelector('.nav__link');
    if (!link) { ind.style.setProperty('--w', 0); return; }
    ind.style.setProperty('--x', (item.offsetLeft + 14) + 'px'); ind.style.setProperty('--w', (item.offsetWidth - 28) / 100);
  }
  function markRest() { var b = openBtn(); mark(b ? b.closest('.nav__item') : items.filter(function (i) { return i.querySelector('.nav__link[aria-current]'); })[0]); }

  function setPanel(btn, open) {
    var panel = panelOf(btn); var cur = openBtn();
    if (open && cur && cur !== btn) { // wisselen tussen twee panelen: zonder dichtklappen
      var cp = panelOf(cur); cp.classList.add('is-swap'); panel.classList.add('is-swap');
      cur.setAttribute('aria-expanded', 'false'); cp.classList.remove('is-open');
      requestAnimationFrame(function () { requestAnimationFrame(function () { cp.classList.remove('is-swap'); panel.classList.remove('is-swap'); }); });
    }
    btn.setAttribute('aria-expanded', String(open)); panel.classList.toggle('is-open', open);
    if (veil) veil.classList.toggle('is-on', !!openBtn() && desktop.matches);
    if (!desktop.matches && navScroll) { panel.scrollTop = 0; }
    markRest();
  }
  function closePanels() { var b = openBtn(); if (b) setPanel(b, false); }

  items.forEach(function (item) {
    var btn = item.querySelector('.nav__exp'); var link = item.querySelector('.nav__link'); var tIn, tOut;
    item.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(tOut); mark(item);
      if (btn) tIn = setTimeout(function () { closeSearch(); setPanel(btn, true); }, openBtn() ? 90 : 130); // korte pauze: niet openklappen als u er alleen langs beweegt
      else tIn = setTimeout(closePanels, 140);
    });
    item.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(tIn);
      tOut = setTimeout(function () { if (btn && btn.getAttribute('aria-expanded') === 'true' && !item.matches(':hover')) setPanel(btn, false); else markRest(); }, 260);
    });
    if (!btn) return;
    btn.addEventListener('click', function () { clearTimeout(tIn); var open = btn.getAttribute('aria-expanded') !== 'true'; closeSearch(); setPanel(btn, open); if (open && !desktop.matches) setTimeout(function () { panelOf(btn).querySelector('[data-panel-back]').focus({ preventScroll: true }); }, 60); });
    // telefoon en tablet: de hele regel opent de volgende laag; op een groot aanraakscherm opent de eerste tik het paneel
    var touch = false; link.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; });
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!desktop.matches || (touch && btn.getAttribute('aria-expanded') !== 'true')) { e.preventDefault(); btn.click(); }
    });
    item.addEventListener('keydown', function (e) {
      if (!desktop.matches || e.key !== 'ArrowDown' || !(e.target === link || e.target === btn)) return;
      e.preventDefault(); setPanel(btn, true); var f = panelOf(btn).querySelector('.mega a, .dd a'); setTimeout(function () { if (f) f.focus(); }, 30);
    });
  });
  document.querySelectorAll('[data-panel-back]').forEach(function (b) { b.addEventListener('click', function () { var o = openBtn(); closePanels(); if (o) o.focus({ preventScroll: true }); }); });

  // producten: groep links, categorieën in het midden, foto rechts
  document.querySelectorAll('[data-mega]').forEach(function (mega) {
    var groups = Array.prototype.slice.call(mega.querySelectorAll('.mega__g')); var view = mega.querySelector('[data-mega-view]'); var shown = ''; var t;
    function show(src, label) { if (!view || !src || src === shown || !desktop.matches) return; shown = src; var im = new Image(); im.alt = ''; im.src = src; var old = view.querySelectorAll('img'); view.appendChild(im); if (old.length > 1) old[0].remove(); var p = view.querySelector('p') || view.appendChild(document.createElement('p')); p.textContent = label; view.appendChild(p); }
    function on(g) { groups.forEach(function (x) { var is = x === g; x.classList.toggle('is-on', is); x.querySelector('.mega__x').setAttribute('aria-expanded', String(is)); }); if (g) show(g.getAttribute('data-img'), g.getAttribute('data-label')); }
    groups.forEach(function (g) {
      var gl = g.querySelector('.mega__gl');
      gl.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !desktop.matches) return; clearTimeout(t); t = setTimeout(function () { on(g); }, 80); });
      gl.addEventListener('pointerleave', function () { clearTimeout(t); });
      gl.addEventListener('focus', function () { if (desktop.matches) on(g); });
      gl.addEventListener('click', function (e) { if (!desktop.matches && !e.metaKey && !e.ctrlKey) { e.preventDefault(); on(g.classList.contains('is-on') ? null : g); } });
      g.querySelector('.mega__x').addEventListener('click', function () { on(g.classList.contains('is-on') ? null : g); });
    });
    var over = function (e) { var a = e.target.closest('a[data-img]'); if (a) show(a.getAttribute('data-img'), a.getAttribute('data-label')); };
    mega.addEventListener('pointerover', over); mega.addEventListener('focusin', over);
    var prod = mega.closest('.nav__item'); prod.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && desktop.matches) on(groups.filter(function (g) { return g.classList.contains('is-on'); })[0] || groups[0]); });
    mega.closest('.panel').addEventListener('transitionstart', function () { if (desktop.matches && !shown) on(groups.filter(function (g) { return g.classList.contains('is-on'); })[0] || groups[0]); });
    // begin bij de groep van de pagina waar u bent
    var here = mega.querySelector('a[href="' + location.pathname + '"]') || mega.querySelector('a[href="' + location.pathname.replace(/[^/]+\/$/, '') + '"]');
    if (here) { var hg = here.closest('.mega__g'); groups.forEach(function (x) { x.classList.toggle('is-on', x === hg); x.querySelector('.mega__x').setAttribute('aria-expanded', String(x === hg)); }); }
    if (!desktop.matches) groups.forEach(function (x) { if (!here) { x.classList.remove('is-on'); x.querySelector('.mega__x').setAttribute('aria-expanded', 'false'); } });
  });

  function setMenu(open) {
    if (!nav || !menuBtn || nav.classList.contains('open') === open) return;
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? EF.L('Menu sluiten', 'Close menu') : 'Menu');
    document.body.classList.toggle('menu-lock', open);
    ['main', '.site-footer', '.mobile-bar', '.cookie', '.buybar'].forEach(function (s) { var el = document.querySelector(s); if (el) el.inert = open; });
    if (open) closeSearch(); else closePanels();
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  desktop.addEventListener('change', function () { setMenu(false); closePanels(); markRest(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var o = openBtn();
    if (o) { setPanel(o, false); o.focus({ preventScroll: true }); return; }
    if (nav && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); return; }
    if (header && header.classList.contains('search-open')) { closeSearch(); if (searchToggle) searchToggle.focus(); }
  });
  document.addEventListener('pointerdown', function (e) { if (desktop.matches && !e.target.closest('.nav__item')) closePanels(); if (!e.target.closest('.site-header')) closeSearch(); });
  document.addEventListener('focusin', function (e) { var o = openBtn(); if (desktop.matches && o && !o.closest('.nav__item').contains(e.target)) closePanels(); });
  requestAnimationFrame(markRest); if (document.fonts && document.fonts.ready) document.fonts.ready.then(markRest);
  window.addEventListener('resize', markRest);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { setMenu(false); closePanels(); } });

  /* ---------- zoeken ---------- */
  var searchToggle = document.querySelector('[data-search-toggle]');
  function closeSearch() { if (header && header.classList.contains('search-open')) { header.classList.remove('search-open'); if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false'); if (veil) veil.classList.remove('is-on'); } }
  if (searchToggle) searchToggle.addEventListener('click', function () {
    var open = !header.classList.contains('search-open');
    if (open) { setMenu(false); closePanels(); }
    header.classList.toggle('search-open', open); if (veil) veil.classList.toggle('is-on', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('q-header').focus({ preventScroll: true });
  });

  var indexPromise;
  function loadIndex() { if (!indexPromise) indexPromise = fetch('/assets/data/search-index' + (EF.en ? '.en' : '') + '.json').then(function (r) { return r.json(); }).catch(function () { return []; }); return indexPromise; }
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  EF.search = function (q) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    return loadIndex().then(function (idx) {
      if (!terms.length) return [];
      return idx.map(function (it) {
        var title = norm(it.t), hay = title + ' ' + norm(it.d) + ' ' + norm(it.x) + ' ' + norm(it.k);
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          if (hay.indexOf(terms[i]) === -1) return null;
          score += title.indexOf(terms[i]) > -1 ? 3 : 1;
        }
        if (it.k === 'Product' || it.k === 'Categorie' || it.k === 'Category') score += 0.5;
        return { it: it, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.it; });
    });
  };

  var form = document.querySelector('[data-search]');
  if (form) {
    var input = form.querySelector('input'); var box = form.querySelector('.search__results'); var active = -1; var debounce;
    var close = function () { box.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    input.addEventListener('focus', loadIndex);
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        var q = input.value.trim();
        if (q.length < 2) return close();
        EF.search(q).then(function (res) {
          var top = res.slice(0, 6);
          box.innerHTML = top.length ? top.map(function (r, i) { return '<a role="option" id="sr-' + i + '" href="' + r.u + '"><small>' + escapeHtml(r.k) + '</small>' + escapeHtml(r.t) + '</a>'; }).join('') + '<a class="all" href="' + EF.url('/zoeken/') + '?q=' + encodeURIComponent(q) + '">' + EF.L('Alle resultaten voor', 'All results for') + ' “' + escapeHtml(q) + '”</a>'
            : '<a class="all" href="' + EF.url('/offerte-aanvragen/') + '?type=advies">' + EF.L('Geen resultaten. Vraag advies aan', 'No results. Request advice') + '</a>';
          box.hidden = false; input.setAttribute('aria-expanded', 'true'); active = -1;
        });
      }, 120);
    });
    input.addEventListener('keydown', function (e) {
      var links = box.querySelectorAll('a'); if (box.hidden || !links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (l, i) { l.setAttribute('aria-selected', String(i === active)); });
        input.setAttribute('aria-activedescendant', links[active].id || '');
      } else if (e.key === 'Enter' && active > -1) { e.preventDefault(); window.location.href = links[active].href; }
    });
    document.addEventListener('click', function (e) { if (!form.contains(e.target)) close(); });
  }

  // zoekresultatenpagina
  var resultList = document.querySelector('[data-search-page]');
  if (resultList) {
    var q = new URLSearchParams(location.search).get('q') || '';
    var pageInput = document.getElementById('q-page'); if (pageInput) pageInput.value = q;
    var summary = document.querySelector('[data-search-summary]');
    if (q) EF.search(q).then(function (res) {
      summary.textContent = res.length + EF.L(' resultaat' + (res.length === 1 ? '' : 'en') + ' voor', ' result' + (res.length === 1 ? '' : 's') + ' for') + ' “' + q + '”';
      resultList.innerHTML = res.map(function (r) { return '<li><a href="' + r.u + '"><small>' + escapeHtml(r.k) + '</small><strong>' + escapeHtml(r.t) + '</strong><br>' + escapeHtml(r.d) + '</a></li>'; }).join('')
        || '<li>' + EF.L('Geen resultaten.', 'No results.') + ' <a href="' + EF.url('/offerte-aanvragen/') + '?type=advies">' + EF.L('Vraag advies aan', 'Request advice') + '</a> ' + EF.L('of bel', 'or call') + ' <a href="tel:' + EF.phone.tel + '">' + EF.phone.display + '</a>.</li>';
    });
  }

  /* ---------- cookies (AVG: standaard alleen noodzakelijk) ---------- */
  var banner = document.querySelector('[data-cookie]');
  EF.consent = store.get('ef-consent', null);
  if (banner && !EF.consent) banner.hidden = false;
  document.querySelectorAll('[data-cookie-choice]').forEach(function (b) {
    b.addEventListener('click', function () {
      EF.consent = b.getAttribute('data-cookie-choice'); store.set('ef-consent', EF.consent); banner.hidden = true;
      document.dispatchEvent(new CustomEvent('ef:consent', { detail: EF.consent }));
      // Laad hier eventueel analytische scripts als EF.consent === 'all'.
    });
  });
  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) { b.addEventListener('click', function () { banner.hidden = false; banner.querySelector('button').focus(); }); });

  /* ---------- formuliervalidatie (toegankelijke foutmeldingen) ---------- */
  EF.validate = function (form) {
    var first = null;
    form.querySelectorAll('.field__error').forEach(function (e) { e.remove(); });
    form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.disabled || el.closest('[hidden]') || el.type === 'hidden' || el.closest('.hp')) return;
      if (el.checkValidity()) return;
      var msg = EF.L('Dit veld is verplicht.', 'This field is required.');
      if (el.validity.typeMismatch && el.type === 'email') msg = EF.L('Vul een geldig e-mailadres in.', 'Please enter a valid email address.');
      else if (el.type === 'checkbox') msg = EF.L('Vink dit aan om verder te gaan.', 'Please tick this box to continue.');
      else if (el.validity.rangeUnderflow || el.validity.rangeOverflow) msg = EF.L('Vul een geldige waarde in.', 'Please enter a valid value.');
      el.setAttribute('aria-invalid', 'true');
      var err = document.createElement('p'); err.className = 'field__error'; err.id = (el.id || el.name) + '-err'; err.textContent = msg;
      var host = el.closest('.field') || el.closest('label') || el.parentNode;
      host.appendChild(err);
      var desc = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && !/-err$/.test(x); });
      desc.push(err.id); el.setAttribute('aria-describedby', desc.join(' '));
      if (!first) first = el;
    });
    if (first) first.focus();
    return !first;
  };

  // foutmelding verdwijnt zodra het veld geldig is
  ['input', 'change'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var el = e.target;
      if (!el.getAttribute || el.getAttribute('aria-invalid') !== 'true' || !el.checkValidity()) return;
      el.removeAttribute('aria-invalid');
      var err = document.getElementById((el.id || el.name) + '-err'); if (err) err.remove();
    });
  });

  /* ---------- beweging ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Een oliedruppel valt van de knop in de winkelwagen. */
  EF.fly = function (from) {
    var to = document.querySelector('.cart-link'); if (reduceMotion || !to || !from || !from.animate) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); var d = document.createElement('i'); d.className = 'fly'; document.body.appendChild(d);
    var x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2; var top = Math.min(y0, y1) - 90; var fr = [];
    for (var i = 0; i <= 14; i++) { var k = i / 14; var y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * top + k * k * y1; fr.push({ left: (x0 + (x1 - x0) * k) + 'px', top: y + 'px', scale: String(1.2 - .6 * k) }); }
    d.animate(fr, { duration: 760, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = function () { d.remove(); };
  };

  /* 3D-scènes: het scrollen bepaalt de voortgang (0..1). Alleen wat in beeld is wordt getekend. */
  var three; EF.load3d = function () { if (!three) three = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/assets/js/scene.js?v=' + EF.v; s.onload = function () { ok(window.EFScene); }; s.onerror = no; document.head.appendChild(s); }); return three; };
  EF.no3d = function () { if (!root.classList.contains('v3d')) return; var y = document.elementFromPoint(innerWidth / 2, innerHeight / 2); root.classList.remove('v3d'); if (y && y.closest('.scene')) y.closest('.scene').scrollIntoView(); };
  var headerH = function () { return parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 64; };
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var actors = [];
  document.querySelectorAll('[data-scene]').forEach(function (el) {
    var cfg = JSON.parse(el.getAttribute('data-scene'));
    var a = { el: el, cfg: cfg, cv: el.querySelector('canvas'), box: el.querySelector('.scene__pin'), first: el.hasAttribute('data-first'), cur: 0, seen: false, near: false, api: null,
      steps: Array.prototype.map.call(el.querySelectorAll('[data-from]'), function (s) { return { el: s, a: parseFloat(s.getAttribute('data-from')), b: parseFloat(s.getAttribute('data-to')) }; }),
      pins: Array.prototype.slice.call(el.querySelectorAll('[data-pin]')), rail: el.querySelector('.scene__steps'), read: el.querySelector('[data-readout]') };
    a.goal = function () {
      if (cfg.head !== undefined) return cfg.head + (1 - cfg.head) * clamp01(window.scrollY / Math.max(320, innerHeight * .7));
      var r = el.getBoundingClientRect(); var h = a.box.offsetHeight; return clamp01((headerH() - r.top) / Math.max(1, r.height - h));
    };
    actors.push(a);
  });
  function paintText(a, p) {
    a.steps.forEach(function (s) { var on = p >= s.a && p <= s.b; if (on !== s.on) { s.on = on; s.el.classList.toggle('is-on', on); } var past = p > s.b; if (past !== s.past) { s.past = past; s.el.classList.toggle('is-past', past); } if (s.el.classList.contains('film__word')) s.el.style.setProperty('--t', ((p - s.a) / (s.b - s.a)).toFixed(4)); });
    if (a.rail && a.steps.length) { a.rail.style.setProperty('--p', p.toFixed(3)); if (!a.steps.some(function (s) { return s.on; })) { var best = a.steps.filter(function (s) { return p > s.b; }).pop() || a.steps[0]; best.on = true; best.el.classList.add('is-on'); best.el.classList.remove('is-past'); best.past = undefined; } }
  }
  var running = false, last = 0;
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000 || .016), gap = now - last; last = now; var any = false;
    actors.forEach(function (a) {
      if (!a.seen) return; any = true;
      var g = a.goal(); a.cur += (g - a.cur) * (1 - Math.exp(-dt * 8)); if (Math.abs(g - a.cur) < .0004) a.cur = g;
      if (!a.head) paintText(a, a.cur);
      if (!a.api || !root.classList.contains('v3d')) return;
      a.api.resize(); var r = a.api.draw(a.cur, now / 1000); a.api.pace(gap);
      if (r && a.read && r.row !== undefined && r.row !== a.row && a.cfg.readout) { a.row = r.row; a.read.firstElementChild.textContent = a.cfg.readout[r.row][0]; a.read.lastElementChild.textContent = a.cfg.readout[r.row][1]; }
      if (a.pins.length && a.cur > .22 && a.cur < .36) a.pins.forEach(function (li) { var q = a.api.pin(+li.getAttribute('data-pin')); if (q) li.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px)'; if (q) li.classList.toggle('is-flip', q[0] > a.cv.clientWidth - 150); });
    });
    if (any && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function run() { if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function mountActor(a) {
    if (a.api || a.busy || !root.classList.contains('v3d')) return; a.busy = true;
    EF.load3d().then(function (E) {
      a.api = E && E.mount(a.cv, a.cfg.kind, a.cfg.spec, { onlost: function () { a.api = null; a.el.classList.remove('is-live'); } });
      if (!a.api) { EF.no3d(); return; }
      a.cur = a.goal(); a.api.resize(); a.api.warm(a.first ? [a.cur, .3, .5, .72, 1] : [a.cur, .6, 1]); a.api.draw(a.cur, performance.now() / 1000);
      requestAnimationFrame(function () { a.el.classList.add('is-live'); }); run();
    }).catch(function () { EF.no3d(); });
  }
  if (actors.length && root.classList.contains('v3d') && 'IntersectionObserver' in window) {
    var seeIO = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = actors.filter(function (x) { return x.el === e.target; })[0]; a.seen = e.isIntersecting; if (a.seen) { run(); if (a.ready) mountActor(a); } }); });
    var nearIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var a = actors.filter(function (x) { return x.el === e.target; })[0]; a.near = true; if (a.ready) mountActor(a); }); }, { rootMargin: '120% 0px' });
    actors.forEach(function (a) { seeIO.observe(a.el); nearIO.observe(a.el); });
    // De pagina eerst: 3D begint zodra de bezoeker iets doet (muis, vinger, scrollen, toets). Het beeld dat er al staat is gelijk aan het eerste
    // beeld van de scène. Het script wordt rustig vooraf opgehaald, zodat het dan meteen klaarstaat.
    var go = function () { if (go.done) return; go.done = true; ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { removeEventListener(ev, go); }); actors.forEach(function (a) { a.ready = true; if (a.near || a.seen) mountActor(a); }); };
    ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, go, { passive: true }); });
    var later = function () { setTimeout(function () { if (three) return; var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = '/assets/js/scene.js?v=' + EF.v; l.setAttribute('fetchpriority', 'low'); document.head.appendChild(l); }, 1500); };
    if (document.readyState === 'complete') later(); else addEventListener('load', later);
    if (window.scrollY > 10) go();
    document.addEventListener('visibilitychange', run);
    // telefoon gekanteld: te laag voor de scènes, dan gewone tekst met beeld
    window.matchMedia('(max-height: 480px)').addEventListener('change', function (e) { root.classList.toggle('v3d', !e.matches); run(); });
  } else if (!root.classList.contains('v3d')) { document.querySelectorAll('.scene .is-on').forEach(function (e) { e.classList.remove('is-on'); }); }

  /* Assortiment schuift zijwaarts terwijl u omlaag scrolt (alleen op grote schermen met een muis). */
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var pin = reel.querySelector('.reel__pin'), track = reel.querySelector('.reel__track'); var travel = 0; var wide = window.matchMedia('(min-width: 960px) and (min-height: 620px) and (hover: hover)');
    if (reduceMotion) reel.classList.remove('reel--pin');
    var measure = function () { travel = wide.matches ? Math.max(0, track.scrollWidth - innerWidth) : 0; reel.style.setProperty('--travel', travel + 'px'); slide(); };
    var slide = function () { if (!travel || reduceMotion) return; var r = reel.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; reel.style.setProperty('--p', clamp01((headerH() - r.top) / travel).toFixed(5)); };
    measure(); addEventListener('resize', measure); addEventListener('load', measure); addEventListener('scroll', slide, { passive: true });
    // met de tab-toets: scroll zo dat de kaart in beeld is
    track.addEventListener('focusin', function (e) { if (!travel || reduceMotion || !e.target.matches(':focus-visible')) return; var li = e.target.closest('li'); pin.scrollLeft = 0; var want = clamp01((li.offsetLeft - innerWidth / 2 + li.offsetWidth / 2) / travel) * travel; window.scrollTo({ top: reel.getBoundingClientRect().top + scrollY - headerH() + want, behavior: 'instant' }); });
  }

  /* Bestelbalk zodra het bestelblok uit beeld is. */
  var buybar = document.querySelector('[data-buybar]'), buybox = document.querySelector('[data-buybox]');
  if (buybar && buybox && 'IntersectionObserver' in window) {
    document.body.classList.add('has-buybar');
    new IntersectionObserver(function (es) { es.forEach(function (e) { buybar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0); }); }, { rootMargin: '-80px 0px 0px 0px' }).observe(buybox);
  }

  // Winkelwagenteller springt kort op bij toevoegen.
  document.addEventListener('ef:cart', function () {
    if (reduceMotion) return;
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  });
  // Prijzen wisselen zichtbaar bij de btw-schakelaar.
  document.addEventListener('ef:vat', function () {
    if (reduceMotion) return;
    document.querySelectorAll('[data-price-excl]').forEach(function (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
  });

  // Subnavigatie op productpagina's volgt de sectie in beeld.
  var subLinks = document.querySelectorAll('.subnav a[href^="#"]');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    subLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        subLinks.forEach(function (a) { a.classList.remove('is-active'); });
        if (map[e.target.id]) map[e.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { so.observe(document.getElementById(id)); });
  }

  Cart.updateCount();
  EF.applyVat();
  window.EF = EF;
})();
