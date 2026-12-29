/* Filter voor tegels (portfolio, later ook materialen)
   - Knoppen: <button data-filter="naam"> in een .filters-lijst
   - Tegels:  <article class="werk" data-categorie="naam1 naam2">
   - Adres:   pagina.html#naam opent direct met dat filter
   - Eerst 9 tegels (telefoon: 6), daarna een knop 'Toon meer (aantal)'
   Zonder JavaScript zie je gewoon alle tegels. */
(function () {
  /* hoeveel tegels er per keer bij komen: 6 op een telefoon, 9 op tablet en computer */
  var STAP = window.matchMedia('(max-width: 599px)').matches ? 6 : 9;
  var knoppen = document.querySelectorAll('.filters button[data-filter]');
  var tegels = document.querySelectorAll('.werk[data-categorie]');
  if (!knoppen.length || !tegels.length) return;

  var huidig = 'alles', getoond = STAP;

  /* knop 'Toon meer' onder de tegels */
  var vak = document.createElement('p');
  vak.className = 'meer';
  vak.innerHTML = '<button type="button" class="knop knop--rand"></button>';
  tegels[0].parentElement.insertAdjacentElement('afterend', vak);
  var meer = vak.querySelector('button');
  meer.addEventListener('click', function () { getoond += STAP; toon(huidig); });

  function hoort(tegel, filter) {
    return filter === 'alles' || tegel.dataset.categorie.split(' ').indexOf(filter) > -1;
  }
  function toon(filter) {
    huidig = filter;
    var n = 0;
    tegels.forEach(function (t) {
      var ok = hoort(t, filter);
      if (ok) n++;
      t.hidden = !ok || n > getoond;
    });
    knoppen.forEach(function (k) { k.setAttribute('aria-pressed', k.dataset.filter === filter); });
    var rest = n - getoond;
    vak.hidden = rest <= 0;
    meer.textContent = 'Toon meer (' + Math.max(rest, 0) + ')';
  }
  knoppen.forEach(function (k) {
    var n = [].filter.call(tegels, function (t) { return hoort(t, k.dataset.filter); }).length;
    k.insertAdjacentHTML('beforeend', ' <span class="aantal">' + n + '</span>');
    k.addEventListener('click', function () {
      getoond = STAP;
      toon(k.dataset.filter);
      history.replaceState(null, '', k.dataset.filter === 'alles' ? location.pathname : '#' + k.dataset.filter);
    });
  });
  function vanAdres() {
    var f = location.hash.slice(1);
    getoond = STAP;
    toon(document.querySelector('.filters button[data-filter="' + f + '"]') ? f : 'alles');
  }
  window.addEventListener('hashchange', vanAdres);
  vanAdres();
})();
