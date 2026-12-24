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
      clearTimeout(tOut); tOut = setTimeout(function away() { if (!btn || btn.getAttribute('aria-expanded') !== 'true') return markRest(); if (item.matches(':hover')) tOut = setTimeout(away, 180); else setPanel(btn, false); }, 260); // meldt de browser nog 'erboven', dan straks opnieuw kijken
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

  /* 3D-scènes. Laden, opbouwen en tekenen gebeurt in een aparte rekendraad (worker), zodat de pagina altijd soepel blijft scrollen.
     De pagina geeft alleen door hoe ver er gescrold is. Kan de browser dat niet, dan tekent de pagina zelf. */
  var sceneUrl = '/assets/js/scene.js?v=' + EF.v; var FULL = !!window.EF3D_FULL;
  var threeP; var onPage = function () { if (!threeP) threeP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = sceneUrl; s.onload = function () { ok(window.EFScene); }; s.onerror = no; document.head.appendChild(s); }); return threeP; };
  var canWorker = function () { if (canWorker.v === undefined) { try { canWorker.v = !!(window.Worker && HTMLCanvasElement.prototype.transferControlToOffscreen && new OffscreenCanvas(1, 1).getContext('webgl2')) && !/[?&]nowork/.test(location.search); } catch (e) { canWorker.v = false; } } return canWorker.v; };
  /** Start een scène op een canvas. on(bericht) krijgt 'live', 'row', 'pins', 'lost' en 'fail'. */
  EF.stage = function (cv, kind, spec, o, on) {
    var base = { kind: kind, spec: spec || {}, w: cv.clientWidth, h: cv.clientHeight, ratio: window.devicePixelRatio || 1, small: Math.min(innerWidth, innerHeight) < 700, first: !!o.first, goal: o.goal || 0, from: o.from, room: o.room, pins: o.pins || [], assets: '/assets/3d/', ver: EF.v, font: '/assets/fonts/archivo-latin-wdth.woff2', full: FULL };
    var call, q = [];
    if (canWorker()) {
      var w = new Worker(sceneUrl); var off = cv.transferControlToOffscreen(); base.canvas = off; w.onmessage = function (e) { on(e.data); }; w.onerror = function (e) { on({ t: 'fail', why: e.message }); }; w.postMessage({ t: 'play', o: base }, [off]); call = function (t, a) { w.postMessage({ t: t, a: a }); };
    } else { var P = null; call = function (t, a) { if (P) P[t].apply(P, a); else q.push([t, a]); }; onPage().then(function (E) { base.canvas = cv; base.send = on; return E.play(base); }).then(function (p) { P = p; q.forEach(function (x) { P[x[0]].apply(P, x[1]); }); }).catch(function (e) { on({ t: 'fail', why: String(e) }); }); }
    if (window.ResizeObserver) new ResizeObserver(function () { if (cv.clientWidth) call('size', [cv.clientWidth, cv.clientHeight, window.devicePixelRatio || 1]); }).observe(cv);
    var hid = function () { if (last !== undefined) call('see', [last && !document.hidden]); }; var last; document.addEventListener('visibilitychange', hid);
    return { goal: function (p) { call('goal', [p]); }, see: function (v) { if (v !== last) { last = v; hid(); } }, set: function (s) { call('set', [s]); }, drag: function (d) { call('drag', [d]); }, call: call };
  };
  EF.no3d = function () { if (!root.classList.contains('v3d')) return; var y = document.elementFromPoint(innerWidth / 2, innerHeight / 2); root.classList.remove('v3d'); if (y && y.closest('.scene')) y.closest('.scene').scrollIntoView(); };
  var hh = 0; var headerH = function () { return hh || (hh = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 64); };
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var actors = []; var phone = window.matchMedia('(max-width: 959px)');
  /* Op de telefoon gaat elke veeg precies één hoofdstuk verder, hoe hard er ook geveegd wordt: elk hoofdstuk heeft een vaste
     stop (scroll-snap) en een vaste stand van de scène. De pagina bewaakt dan zelf het tempo, zodat tekst en beeld gelijk lopen.
     De kop van een categorie speelt vanzelf af zodra hij in beeld is. */
  document.querySelectorAll('[data-scene]').forEach(function (el) {
    var cfg = JSON.parse(el.getAttribute('data-scene'));
    var a = { el: el, cfg: cfg, cv: el.querySelector('canvas'), box: el.querySelector('.scene__pin'), first: el.hasAttribute('data-first'), cur: 0, sent: -1, seen: false, near: false, api: null,
      steps: Array.prototype.map.call(el.querySelectorAll('[data-from]'), function (s) { return { el: s, a: parseFloat(s.getAttribute('data-from')), b: parseFloat(s.getAttribute('data-to')), word: s.classList.contains('film__word') }; }),
      pins: Array.prototype.slice.call(el.querySelectorAll('[data-pin]')), v: 0, t: 0, marks: (el.getAttribute('data-snaps') || '').split(',').filter(Boolean).map(Number), film: el.classList.contains('film'), rail: el.querySelector('.scene__steps'), read: el.querySelector('[data-readout]') };
    // plaats en hoogte één keer meten; tijdens het scrollen hoeft de browser dan niets uit te rekenen
    a.measure = function () { if (!a.box) return; var r = el.getBoundingClientRect(); a.top = r.top + window.scrollY; a.run = Math.max(1, r.height - a.box.offsetHeight); a.wide = a.cv.clientWidth; a.snap = phone.matches && a.marks.length > 1; if (a.snap) rooms(a); };
    a.own = function () { return a.snap || cfg.head !== undefined; }; // de pagina bepaalt het tempo, niet de scène
    a.at = function () { return (window.scrollY + headerH() - a.top) / a.run * (a.marks.length - 1); };
    a.goal = function () {
      if (cfg.head !== undefined) return cfg.head; if (!a.snap) return clamp01((window.scrollY + headerH() - a.top) / a.run);
      var x = a.at(), m = a.marks, n = m.length - 1; if (x <= 0) return a.film ? 0 : m[0] * clamp01(1 + x / .7); if (x >= n) return m[n]; var i = Math.floor(x); return m[i] + (m[i + 1] - m[i]) * (x - i);
    };
    if (a.marks.length > 1 && root.classList.contains('v3d')) a.marks.forEach(function (m, i) { var s = document.createElement('i'); s.className = 'scene__stop'; s.style.setProperty('--i', i); el.appendChild(s); });
    a.measure(); actors.push(a);
  });
  /** Hoeveel hoogte is er per hoofdstuk over naast de tekst? Daar komt het beeld; zo loopt tekst nooit door de machine. */
  function rooms(a) {
    if (!a.film) return; var H = a.box.offsetHeight; var y = function (el) { var t = 0; for (; el && el !== a.box; el = el.offsetParent) t += el.offsetTop; return t; };
    var pic = a.el.querySelector('.scene__poster'), foot = 40 + over;
    var list = a.marks.map(function (p) { if (!p) return { p: 0, y0: y(pic) / H, y1: (y(pic) + pic.offsetHeight) / H }; var low = 0; a.steps.forEach(function (s) { if ((s.word ? p > .6 && p < .67 : p >= s.a && p <= s.b) && s.el.offsetHeight < H * .9) low = Math.max(low, y(s.el) + s.el.offsetHeight); }); return { p: p, y0: Math.min(.8, (low + 8) / H), y1: 1 - foot / H }; });
    var key = JSON.stringify(list); if (key === a.key) return; a.key = key; a.room = list; if (a.api) a.api.call('room', [list]);
  }
  /** Op sommige telefoons is de knoppenbalk hoger (veegstreepje van de iPhone) en valt hij over het beeld: dan schuift de onderste regel mee omhoog. */
  var over = 0; function cover() {
    var bar = document.querySelector('.mobile-bar'), pin = root.classList.contains('v3d') && document.querySelector('.scene--pin .scene__pin'); if (!bar || !pin) return;
    var o = phone.matches ? Math.max(0, Math.round(headerH() + pin.offsetHeight - bar.offsetTop)) : 0; if (o !== over) { over = o; root.style.setProperty('--over', o + 'px'); }
  }
  cover(); actors.forEach(function (a) { a.measure(); });
  var remeasure = function () { hh = 0; cover(); actors.forEach(function (a) { a.measure(); }); run(); };
  function paintText(a, p) {
    a.steps.forEach(function (s) { var on = p >= s.a && p <= (!a.snap ? s.b : s.word ? .672 : s.b === .07 ? .025 : s.b) && !(a.snap && s.a === .86 && p < .95); /* telefoon: tekst pas in beeld als de machine eronder past */ if (on !== s.on) { s.on = on; s.el.classList.toggle('is-on', on); } var past = p > s.b; if (past !== s.past) { s.past = past; s.el.classList.toggle('is-past', past); } if (!s.word) return; if (a.snap) { if (s.near !== false) { s.near = false; s.el.style.transform = ''; } } else if (p > s.a - .05 && p < s.b + .05) { s.near = true; s.el.style.transform = 'translate3d(0,' + (((.5 - (p - s.a) / (s.b - s.a)) * 1.7 * innerHeight) - s.el.offsetHeight / 2).toFixed(1) + 'px,0)'; } else if (s.near) { s.near = false; s.el.style.transform = ''; } }); // wie snel doorscrolt, slaat een woord over: dan ook echt weg
    if (a.rail && a.steps.length) { a.rail.style.setProperty('--p', p.toFixed(3)); if (!a.steps.some(function (s) { return s.on; })) { var best = a.steps.filter(function (s) { return p > s.b; }).pop() || a.steps[0]; best.on = true; best.el.classList.add('is-on'); best.el.classList.remove('is-past'); best.past = undefined; } }
  }
  var running = false, lastT = 0;
  function frame(now) {
    var gap = Math.min(.25, (now - lastT) / 1000 || .016), dt = Math.min(.05, gap); lastT = now; var busy = false;
    actors.forEach(function (a) {
      if (!a.seen) return; var g = a.goal();
      if (a.own()) {
        if (a.cfg.head !== undefined) { // stilstaand beeld → even terug naar het begin → rustig helemaal afspelen
          if (!a.live) return; a.t += gap; var h = a.cfg.head, t = a.t; var ease = function (k) { k = clamp01(k); return k * k * (3 - 2 * k); };
          g = t < .9 ? h : t < 1.8 ? h * (1 - ease((t - .9) / .9)) : ease((t - 1.9) / 7.5); if (t < 9.6) busy = true; if (g !== a.sent) { a.sent = g; a.api.call('jump', [g]); } return;
        }
        if (!a.film) { var x = Math.max(0, Math.min(a.marks.length - 1, Math.round(a.at()))); if (x !== a.step) { a.step = x; paintText(a, a.marks[x]); } }
        // veer zonder doorschieten: rustig op gang, rustig tot stilstand
        var far = Math.max(0, Math.abs(g - a.cur) - .3), w = 4.2 * (1 + 2.2 * far); // wie heel snel veegt, hoeft niet op het beeld te wachten
        for (var left = gap; left > 0; left -= .02) { var st = Math.min(.02, left); a.v += (w * w * (g - a.cur) - 2 * w * a.v) * st; a.cur += a.v * st; }
        if (Math.abs(g - a.cur) < .0006 && Math.abs(a.v) < .004) { a.cur = g; a.v = 0; } else busy = true;
        a.moves = Math.abs(g - a.cur) > .01; if (a.live && a.cur !== a.sent) { a.sent = a.cur; a.api.call('jump', [a.cur]); }
        if (a.film) { if (a.cur !== a.shown) { a.shown = a.cur; paintText(a, a.cur); } } else if (a.rail) a.rail.style.setProperty('--p', a.cur.toFixed(3)); return;
      }
      if (a.api && g !== a.sent) { a.sent = g; a.api.goal(g); }
      if (g === a.cur && a.drawn) return; a.drawn = true; a.cur += (g - a.cur) * (1 - Math.exp(-dt * 8)); if (Math.abs(g - a.cur) < .0004) a.cur = g; else busy = true;
      if (a.cfg.head === undefined) paintText(a, a.cur);
    });
    if (busy && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function run() { if (!running && !document.hidden) { running = true; lastT = performance.now(); requestAnimationFrame(frame); } }
  // Komt het scrollen op de telefoon toch tussen twee hoofdstukken tot stilstand, dan rustig door in de richting van de veeg.
  var held = false, from = 0, pull = 0, still; function settle() {
    clearTimeout(still); if (held) return; still = setTimeout(function () { var d = Math.abs(window.scrollY - from) > 40 ? window.scrollY - from : Math.abs(pull) > 90 ? pull : 0; pull = 0; actors.forEach(function (a) {
      if (held || !a.snap || !a.seen) return; var n = a.marks.length - 1, x = a.at(), rest = Math.abs(x - Math.round(x)) < .02; if (x < -.02 || x > n + .02 || rest && (!d || Math.abs(window.scrollY - from) > 40)) return; // staat al goed
      var i = d > 0 ? Math.ceil(x + (rest ? .5 : -.02)) : d < 0 ? Math.floor(x - (rest ? .5 : -.02)) : Math.round(x); if (i < 0 || i > n) return;
      window.scrollTo({ top: a.top - headerH() + i / n * a.run, behavior: 'smooth' });
    }); }, 220);
  }
  ['touchstart', 'touchend', 'touchcancel'].forEach(function (ev) { addEventListener(ev, function (e) { held = e.touches.length > 0; if (ev === 'touchstart') from = window.scrollY; else pull = window.scrollY - from; settle(); }, { passive: true }); }); addEventListener('scroll', settle, { passive: true });
  // Eén voor één klaarzetten, ruim voordat de bezoeker er is.
  var queue = [], mounting = false, scrolledAt = -999; addEventListener('scroll', function () { scrolledAt = performance.now(); }, { passive: true });
  EF.calm = function () { return !actors.some(function (a) { return a.seen && a.live && a.moves; }); }; // een lopende scène niet storen met het opbouwen van een volgende
  function mountNext() {
    if (mounting || !root.classList.contains('v3d')) return; queue.sort(function (x, y) { return (y.seen - x.seen) || (x.top || 0) - (y.top || 0); }); var a = queue[0]; if (!a) return;
    // niet opbouwen terwijl iemand scrolt, tenzij de scène al bijna in beeld is
    var close = a.first || a.seen || Math.abs((a.top || 0) - window.scrollY) < innerHeight * 2; if (!close && performance.now() - scrolledAt < 220) { clearTimeout(mountNext.t); mountNext.t = setTimeout(mountNext, 240); return; }
    if (!a.seen && !EF.calm()) { clearTimeout(mountNext.t); mountNext.t = setTimeout(mountNext, 300); return; }
    queue.shift(); mounting = true;
    var done = function () { if (!done.d) { done.d = true; mounting = false; mountNext(); } }; setTimeout(done, 6000);
    a.api = EF.stage(a.cv, a.cfg.kind, a.cfg.spec, { first: a.first, room: a.room, goal: a.snap && a.cfg.from !== undefined ? a.cfg.from : a.goal(), from: a.cfg.head !== undefined ? a.cfg.head : a.cfg.from, pins: a.pins.map(function (li) { return +li.getAttribute('data-pin'); }) }, function (m) {
      if (m.t === 'live') { a.el.classList.add('is-live'); a.live = true; if (a.snap) { a.cur = a.seen && !a.film ? a.cfg.from : a.goal(); a.v = 0; } if (a.room) a.api.call('room', [a.room]); a.api.see(a.seen); a.sent = -1; run(); done(); }
      else if (m.t === 'row' && a.read && a.cfg.readout) { a.read.firstElementChild.textContent = a.cfg.readout[m.row][0]; a.read.lastElementChild.textContent = a.cfg.readout[m.row][1]; }
      else if (m.t === 'pins') m.at.forEach(function (q, i) { var li = a.pins[i]; li.style.transform = 'translate3d(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px,0)'; li.classList.toggle('is-flip', q[0] > a.wide - 150); });
      else if (m.t === 'fail') { done(); if (a.cfg.head === undefined) EF.no3d(); }
      else if (m.t === 'lost') { a.el.classList.remove('is-live'); }
    });
  }
  function want(a) { if (a.asked) return; a.asked = true; queue.push(a); mountNext(); }
  if (actors.length && root.classList.contains('v3d') && 'IntersectionObserver' in window) {
    var find = function (el) { return actors.filter(function (x) { return x.el === el; })[0]; };
    var seeIO = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = find(e.target); a.seen = e.isIntersecting; if (a.live) a.api.see(a.seen); if (a.seen && a.own()) { a.t = 0; a.v = 0; a.step = -1; if (a.live) a.cur = a.goal(); } if (a.seen) { a.drawn = false; run(); if (go.done) want(a); } }); });
    var nearIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var a = find(e.target); a.near = true; if (go.done) want(a); } }); }, { rootMargin: '300% 0px' });
    actors.forEach(function (a) { seeIO.observe(a.el); nearIO.observe(a.el); });
    // Meteen na het laden van de pagina beginnen; op de computer ook de scènes verderop alvast.
    var go = function () { if (go.done) return; go.done = true; ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { removeEventListener(ev, go); }); actors.forEach(function (a) { if (a.near || a.seen || (canWorker() && innerWidth > 1000)) want(a); }); };
    ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, go, { passive: true }); });
    // Zonder worker wachten tot de bezoeker iets doet: dan telt het laden niet mee in de start van de pagina.
    var later = function () { setTimeout(function () { if (canWorker()) go(); }, 250); };
    if (document.readyState === 'complete') later(); else addEventListener('load', later);
    if (window.scrollY > 10) go();
    addEventListener('scroll', run, { passive: true }); addEventListener('resize', remeasure); addEventListener('load', remeasure); document.addEventListener('visibilitychange', run);
    if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.body);
    // telefoon gekanteld: te laag voor de scènes, dan gewone tekst met beeld
    window.matchMedia('(max-height: 480px)').addEventListener('change', function (e) { root.classList.toggle('v3d', !e.matches); remeasure(); });
  } else if (!root.classList.contains('v3d')) { document.querySelectorAll('.scene .is-on').forEach(function (e) { e.classList.remove('is-on'); }); }

  /* Assortiment schuift zijwaarts terwijl u omlaag scrolt (alleen op grote schermen met een muis).
     Nieuwe browsers doen dit zelf met een scroll-animatie (main.css); dit deel meet alleen de lengte en is de reserve. */
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var track = reel.querySelector('.reel__track'), pin = reel.querySelector('.reel__pin'); var travel = 0, reelTop = 0; var wide = window.matchMedia('(min-width: 960px) and (min-height: 620px) and (hover: hover)'); var native = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
    if (reduceMotion) reel.classList.remove('reel--pin');
    var slide = function () { if (native || !travel || reduceMotion) return; track.style.transform = 'translate3d(' + (-clamp01((window.scrollY + headerH() - reelTop) / travel) * travel).toFixed(1) + 'px,0,0)'; };
    var measure = function () { var n = wide.matches ? Math.max(0, track.scrollWidth - innerWidth) : 0; if (n !== travel) { travel = n; reel.style.setProperty('--travel', travel + 'px'); } reelTop = reel.getBoundingClientRect().top + window.scrollY; if (!travel) track.style.transform = ''; slide(); };
    measure(); addEventListener('resize', measure); addEventListener('load', measure); if (!native) addEventListener('scroll', slide, { passive: true });
    // met de tab-toets: scroll zo dat de kaart in beeld is
    track.addEventListener('focusin', function (e) { if (!travel || reduceMotion || !e.target.matches(':focus-visible')) return; measure(); var li = e.target.closest('li'); pin.scrollLeft = 0; window.scrollTo({ top: reelTop - headerH() + clamp01((li.offsetLeft - innerWidth / 2 + li.offsetWidth / 2) / travel) * travel, behavior: 'instant' }); });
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
