/* Blogoverzicht: filteren op onderwerp (knoppen links) en zoeken.
   Het onderwerp staat in het adres (#zelfsturing), zo werken de links vanaf een artikel.
   Zoeken vanaf een artikel komt binnen als ?zoek=woord. */
(function () {
  var knoppen = document.querySelectorAll('.bl-tags button');
  var berichten = document.querySelectorAll('.bl-bericht');
  var zoek = document.querySelector('.bl-zoek input');
  var geen = document.querySelector('.bl-geen');
  if (!knoppen.length) return;
  var tag = '';

  function toon() {
    var q = (zoek.value || '').trim().toLowerCase(), n = 0;
    berichten.forEach(function (b) {
      var ok = (!tag || (' ' + b.dataset.tags + ' ').indexOf(' ' + tag + ' ') > -1) && (!q || b.dataset.zoek.indexOf(q) > -1);
      b.hidden = !ok; if (ok) n++;
    });
    knoppen.forEach(function (k) { k.setAttribute('aria-pressed', k.dataset.tag === tag); });
    if (geen) geen.hidden = n > 0;
  }
  /* aantal berichten per onderwerp: telt de blokjes op de pagina */
  knoppen.forEach(function (k) {
    var aantal = k.querySelector('.aantal'), t = k.dataset.tag;
    if (aantal) aantal.textContent = Array.prototype.filter.call(berichten, function (b) {
      return !t || (' ' + b.dataset.tags + ' ').indexOf(' ' + t + ' ') > -1;
    }).length;
  });
  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      tag = k.dataset.tag;
      history.replaceState(null, '', tag ? '#' + tag : location.pathname + location.search);
      toon();
    });
  });
  zoek.addEventListener('input', toon);
  var param = new URLSearchParams(location.search).get('zoek');
  if (param) zoek.value = param;
  tag = decodeURIComponent(location.hash.slice(1));
  if (tag && !document.querySelector('.bl-tags button[data-tag="' + tag + '"]')) tag = '';
  toon();
})();
