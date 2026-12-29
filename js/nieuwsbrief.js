/* Nieuwsbrief: laadt het aanmeldformulier van EmailOctopus pas na een klik op de knop.
   Zo gaat er niets naar EmailOctopus of Google (reCAPTCHA) van bezoekers die zich niet aanmelden. */
(function () {
  document.querySelectorAll('.nieuwsbrief').forEach(function (vak) {
    var knop = vak.querySelector('button');
    knop.addEventListener('click', function () {
      knop.disabled = true;
      knop.textContent = 'Even laden…';
      var s = document.createElement('script');
      s.async = true;
      s.src = vak.dataset.adres;
      s.setAttribute('data-form', vak.dataset.form);
      s.onload = function () { knop.remove(); };
      s.onerror = function () { knop.disabled = false; knop.textContent = 'Laden lukt niet, probeer het nog eens'; s.remove(); };
      vak.appendChild(s);
    });
  });
})();
