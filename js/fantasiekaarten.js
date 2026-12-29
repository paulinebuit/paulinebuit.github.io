/* Fantasiekaarten: filters, 'toon meer', grote weergave en 'Kies uit drie'.
   Eigen script, geen externe bestanden. Zonder JavaScript zie je alle kaarten. */
(function () {
  var tegels = [].slice.call(document.querySelectorAll('.fk-tegel'));
  if (!tegels.length) return;
  var OUD = JSON.parse(document.getElementById('fk-oude-ankers').textContent);
  var STAP = 24;
  var staat = { cat: 'alles', thema: 'alles', getoond: STAP };

  var chips = [].slice.call(document.querySelectorAll('.fk-chip[data-cat]'));
  var themaKeuze = document.getElementById('fk-thema');
  var aantal = document.getElementById('fk-aantal');
  var meer = document.getElementById('fk-meer');

  function past(t, cat, thema) {
    var c = t.dataset.cat, g = t.dataset.groep, th = (t.dataset.thema || '').split(' ');
    var okCat = cat === 'alles' || c === cat || g === cat;
    var okThema = thema === 'alles' || th.indexOf(thema) > -1;
    return okCat && okThema;
  }
  function tekenMuur() {
    var n = 0;
    tegels.forEach(function (t) {
      var ok = past(t, staat.cat, staat.thema);
      if (ok) n++;
      t.hidden = !ok || n > staat.getoond;
    });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.cat === staat.cat); });
    themaKeuze.value = staat.thema;
    aantal.textContent = n + (n === 1 ? ' kaart' : ' kaarten');
    var rest = n - staat.getoond;
    meer.hidden = rest <= 0;
    meer.textContent = 'Toon meer kaarten (' + Math.max(rest, 0) + ')';
  }
  function zetAdres() {
    var h = staat.thema !== 'alles' ? staat.thema : (staat.cat !== 'alles' ? staat.cat : '');
    history.replaceState(null, '', h ? '#' + h : location.pathname);
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () { staat.cat = c.dataset.cat; staat.getoond = STAP; tekenMuur(); zetAdres(); });
  });
  themaKeuze.addEventListener('change', function () { staat.thema = themaKeuze.value; staat.getoond = STAP; tekenMuur(); zetAdres(); });
  meer.addEventListener('click', function () { staat.getoond += STAP; tekenMuur(); });

  function vanAdres() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (OUD[h]) h = OUD[h];
    if (chips.some(function (c) { return c.dataset.cat === h; })) { staat.cat = h; staat.thema = 'alles'; }
    else if ([].some.call(themaKeuze.options, function (o) { return o.value === h; })) { staat.thema = h; staat.cat = 'alles'; }
    staat.getoond = STAP;
    tekenMuur();
  }
  window.addEventListener('hashchange', vanAdres);
  vanAdres();

  /* --- grote weergave --- */
  var dlg = document.getElementById('fk-groot');
  var groot = dlg.querySelector('img');
  var titel = dlg.querySelector('.fk-groot__titel');
  var huidige = null;
  function zichtbare() { return tegels.filter(function (t) { return past(t, staat.cat, staat.thema); }); }
  function open(t) {
    huidige = t;
    var img = t.querySelector('img');
    groot.src = t.dataset.groot; groot.alt = img.alt;
    titel.innerHTML = t.querySelector('.fk-tegel__labels').innerHTML;
    if (!dlg.open) dlg.showModal();
  }
  function stap(r) {
    var lijst = zichtbare(); var i = lijst.indexOf(huidige);
    if (i < 0) lijst = tegels, i = tegels.indexOf(huidige);
    open(lijst[(i + r + lijst.length) % lijst.length]);
  }
  tegels.forEach(function (t) { t.addEventListener('click', function () { open(t); }); });
  dlg.querySelector('.fk-groot__sluit').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.fk-vorige').addEventListener('click', function () { stap(-1); });
  dlg.querySelector('.fk-volgende').addEventListener('click', function () { stap(1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') stap(1);
    if (e.key === 'ArrowLeft') stap(-1);
  });

  /* --- Kies uit drie --- */
  var vak = document.getElementById('fk3');
  var keuze = document.getElementById('fk3-keuze');
  var plekken = [].slice.call(vak.querySelectorAll('.fk3-kaart'));
  var getrokken = [];
  function schud() {
    var pool = tegels.filter(function (t) { return past(t, keuze.value, 'alles'); });
    getrokken = [];
    while (getrokken.length < Math.min(3, pool.length)) {
      var t = pool[Math.floor(Math.random() * pool.length)];
      if (getrokken.indexOf(t) < 0) getrokken.push(t);
    }
    plekken.forEach(function (p, i) {
      p.classList.remove('is-om');
      p.dataset.gekozen = '';
      var t = getrokken[i];
      p.hidden = !t;
      if (!t) return;
      var img = p.querySelector('.fk3-kaart__voor img');
      setTimeout(function () { img.src = t.dataset.groot; img.alt = t.querySelector('img').alt; }, 350);
      p.setAttribute('aria-label', 'Kaart ' + (i + 1) + ', nog omgedraaid. Klik om te kiezen.');
    });
  }
  plekken.forEach(function (p, i) {
    p.addEventListener('click', function () {
      if (p.classList.contains('is-om')) { open(getrokken[i]); return; }
      /* alle drie tegelijk omdraaien */
      plekken.forEach(function (q, j) {
        if (q.hidden) return;
        q.classList.add('is-om');
        q.setAttribute('aria-label', getrokken[j].querySelector('img').alt);
      });
    });
  });
  document.getElementById('fk3-schud').addEventListener('click', schud);
  keuze.addEventListener('change', schud);
  var vol = document.getElementById('fk3-vol');
  if (vak.requestFullscreen) {
    vol.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen(); else vak.requestFullscreen();
    });
  } else { vol.hidden = true; }
  schud();

  /* --- kaarten niet opslaan via rechtermuisknop of slepen --- */
  ['contextmenu', 'dragstart'].forEach(function (soort) {
    document.addEventListener(soort, function (e) {
      if (e.target.closest && e.target.closest('.fk-tegel, .fk-groot, .fk3-kaart')) e.preventDefault();
    });
  });
})();
