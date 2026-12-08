/* EFEITOS EXTRAS: barra de progresso e cards 3D.
   Tudo é opcional: se este arquivo não rodar, o site funciona igual. */
(function () {
  var parado = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (parado) return;

  /* ---- 1) Barra de progresso de leitura ---- */
  var barra = document.createElement('div');
  barra.className = 'progresso'; barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);
  function progresso() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.setProperty('--progresso', h > 0 ? Math.min(1, window.scrollY / h).toFixed(4) : 0);
  }
  window.addEventListener('scroll', progresso, { passive: true });
  window.addEventListener('resize', progresso);
  progresso();

  /* ---- 2) Cards 3D: inclinam levemente seguindo o mouse (só com mouse) ---- */
  if (window.matchMedia('(hover: hover)').matches) {
    var max = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--efeito-tilt')) || 7;
    document.querySelectorAll('.praca__card:not(.praca__card--video), .equipe__card, .praca__local').forEach(function (card) {
      card.classList.add('tilt');
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * max * 2).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg');
      });
      card.addEventListener('mouseleave', function () {
        card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
      });
    });
  }
})();
