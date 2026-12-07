/* Sobre Nós: as folhas acompanham o mouse. (A entrada suave ao rolar está em js/animacoes.js) */
(function () {
  var sec = document.getElementById('quem-somos');
  if (!sec) return;


  /* Troca suave do fundo: a foto do Sobre Nós (camada .fundo-site--sobre) aparece com fade
     enquanto o Sobre Nós ou a LGPD estão no meio da tela, e some quando se volta às outras seções. */
  var camada = document.querySelector('.fundo-site--sobre');
  var lgpd = document.getElementById('lgpd');
  if (camada && 'IntersectionObserver' in window) {
    var dentro = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? dentro.add(e.target) : dentro.delete(e.target); });
      camada.classList.toggle('is-on', dentro.size > 0);
    }, { rootMargin: '-30% 0px -30% 0px' });
    io.observe(sec);
    if (lgpd) io.observe(lgpd);
  }

  var parado = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* parallax leve das folhas com o mouse (só em telas com mouse) */
  var folhas = sec.querySelector('[data-parallax]');
  if (folhas && !parado && window.matchMedia('(hover: hover)').matches) {
    var pecas = folhas.querySelectorAll('.sobre__folha');
    folhas.addEventListener('mousemove', function (e) {
      var r = folhas.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      pecas.forEach(function (p, i) {
        var f = (i + 1) * 8;
        p.style.transform = 'translate(' + (x * f).toFixed(1) + 'px,' + (y * f).toFixed(1) + 'px)';
      });
    });
    folhas.addEventListener('mouseleave', function () { pecas.forEach(function (p) { p.style.transform = ''; }); });
  }
})();
