/* Diashow: één plaatje tegelijk, met knoppen, pijltjestoetsen en vegen op een telefoon */
document.querySelectorAll('.diashow').forEach(function (show) {
  var dias = show.querySelectorAll('.diashow__dia');
  var teller = show.querySelector('.diashow__teller');
  var nu = 0;
  function toon(n) {
    nu = (n + dias.length) % dias.length;
    dias.forEach(function (d, i) { d.hidden = i !== nu; });
    teller.textContent = (nu + 1) + ' / ' + dias.length;
  }
  show.querySelectorAll('.diashow__knop').forEach(function (k) {
    k.addEventListener('click', function () { toon(nu + Number(k.dataset.stap)); });
  });
  show.tabIndex = 0;
  show.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') toon(nu - 1);
    if (e.key === 'ArrowRight') toon(nu + 1);
  });
  var startX = null;
  show.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  show.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) toon(nu + (dx < 0 ? 1 : -1));
    startX = null;
  });
});
