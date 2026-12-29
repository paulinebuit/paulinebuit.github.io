/* Video's afspelen op de pagina zelf, in een groot venster.
   - Een link met data-video="2" opent video 2 (lijst staat in <script id="video-lijst">).
   - YouTube wordt pas geladen na een klik (youtube-nocookie.com, geen cookies vooraf).
   - Zonder JavaScript gaat de link gewoon naar YouTube. */
(function () {
  var lijstEl = document.getElementById('video-lijst');
  var dlg = document.getElementById('video-groot');
  if (!lijstEl || !dlg || !dlg.showModal) return;
  var lijst = JSON.parse(lijstEl.textContent);
  var scherm = dlg.querySelector('.video-groot__scherm');
  var titel = dlg.querySelector('.video-groot__titel');

  function speel(n) {
    var v = lijst[n]; if (!v) return;
    titel.textContent = v.titel;
    dlg.setAttribute('aria-label', v.titel);
    scherm.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id +
      '?autoplay=1&rel=0&modestbranding=1" title="' + v.titel.replace(/"/g, '&quot;') +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    dlg.showModal();
  }
  function stop() { scherm.innerHTML = ''; }   /* iframe weg = video stopt */

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-video]');
    if (!a) return;
    e.preventDefault();
    speel(a.dataset.video);
  });
  dlg.querySelector('.video-groot__sluit').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', stop);
})();
