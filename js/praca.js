/* Praça: o vídeo é um arquivo local (assets/video/praca.mp4) com autoplay, mudo e em loop.
   Este script só garante que ele toque (alguns celulares pausam vídeos fora da tela). */
(function () {
  var videos = document.querySelectorAll('.praca__video video');
  if (!videos.length) return;

  function tocar(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  videos.forEach(function (v) {
    v.muted = true; v.loop = true; v.controls = false;
    tocar(v);
    v.addEventListener('pause', function () { if (!v.ended && v.dataset.visivel === '1') tocar(v); });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.dataset.visivel = e.isIntersecting ? '1' : '0';
        if (e.isIntersecting) tocar(e.target); else e.target.pause();
      });
    }, { threshold: 0.15 });
    videos.forEach(function (v) { io.observe(v); });
  }
})();
