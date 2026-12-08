/* ANIMAÇÕES DE ENTRADA (o efeito do Sobre Nós, agora no site todo)
   Cada grupo abaixo recebe a classe .reveal e aparece suavemente quando entra na tela.
   Para animar mais algo: adicione o seletor CSS em ALVOS. Para tirar: apague a linha.
   Se este arquivo não rodar, tudo continua visível normalmente. */
(function () {
  var ALVOS = [
    // títulos e subtítulos de cada seção
    '.section__title', '.history__sub', '.feira__sub', '.feira__divisor', '.lgpd__sub', '.lgpd__data',
    // linha do tempo (os cards têm animação própria no timeline.js)
    '.timeline__cta',
    // história
    '.history__steps .step', '.history__card',
    // sabores (carrossel só aparece com fade, sem deslocar)
    '.feira__cta',
    // praça / palco
    '.praca__foto', '.praca__texto', '.praca__feira-texto', 'h3.praca__linha',
    '.praca__card', '.praca__local',
    // gestão
    '.gestao__sub', '.gestao__fonte', '.gestao__item',
    // sobre nós
    '.sobre__texto', '.sobre__folhas', '.sobre__equipe-titulo', '.sobre__equipe-sub', '.equipe__card', '.sobre__faixa',
    // lgpd e rodapé
    '.lgpd__index', '.lgpd__bloco', '.rodape__col', '.rodape__copy'
  ];
  var SO_FADE = ['.feira', '.timeline__cta'];   // aparecem só com fade

  var parado = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || parado) return;

  var vistos = new Set(), lista = [];
  ALVOS.concat(SO_FADE).forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (vistos.has(el)) return;
      vistos.add(el); lista.push(el);
    });
  });

  document.documentElement.classList.add('js-rv');

  // atraso escalonado entre irmãos do mesmo tipo (um depois do outro)
  var cont = new Map();
  lista.forEach(function (el) {
    el.classList.add('reveal');
    if (SO_FADE.some(function (s) { return el.matches(s); })) el.classList.add('reveal--fade');
    var pai = el.parentElement, n = cont.get(pai) || 0;
    cont.set(pai, n + 1);
    el.style.setProperty('--atraso', Math.min(n, 5) * 0.1 + 's');
  });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      // já passou da tela (ex.: abriu o site no meio da página): mostra direto
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  lista.forEach(function (el) { io.observe(el); });
})();
