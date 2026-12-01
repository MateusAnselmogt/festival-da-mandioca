/* Sobre Nós: aparece suavemente ao rolar e as folhas acompanham o mouse.
   Se o JavaScript falhar, tudo continua visível (a classe .js-ok só entra se este arquivo rodar). */
(function () {
  var sec = document.getElementById('quem-somos');
  if (!sec) return;

  var itens = sec.querySelectorAll('.sobre__texto, .sobre__folhas, .sobre__equipe-titulo, .sobre__equipe-sub, .equipe__card, .sobre__faixa');
  var parado = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !parado) {
    sec.classList.add('js-ok');
    itens.forEach(function (el, i) {
      el.classList.add('reveal');
      if (el.classList.contains('equipe__card')) el.style.setProperty('--atraso', (i % 2) * 0.12 + 's');
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    itens.forEach(function (el) { io.observe(el); });
  }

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
