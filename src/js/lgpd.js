/* =========================================================
   LGPD
   1) Aviso de cookies: aparece até a pessoa clicar em "Entendi e fechar".
      A escolha fica salva no navegador (localStorage) e o aviso não volta.
      Para mostrar o aviso de novo durante os testes, apague a chave "lgpd-aviso-ok"
      (F12 > Application > Local Storage) ou use uma janela anônima.
   2) Índice da política: destaca o tópico que está sendo lido.
   ========================================================= */
(function () {
  const aviso = document.getElementById("aviso-lgpd");
  if (!aviso) return;

  const CHAVE = "lgpd-aviso-ok";
  let jaAceitou = false;
  try { jaAceitou = localStorage.getItem(CHAVE) === "1"; } catch (e) { /* navegador sem storage: mostra sempre */ }

  aviso.hidden = jaAceitou;

  const botao = aviso.querySelector("[data-aviso-fechar]");
  botao && botao.addEventListener("click", () => {
    aviso.hidden = true;
    try { localStorage.setItem(CHAVE, "1"); } catch (e) { /* sem storage: só fecha nesta visita */ }
  });
})();

(function () {
  const links = Array.from(document.querySelectorAll(".lgpd__index a"));
  const blocos = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (links.length === 0 || blocos.length === 0 || !("IntersectionObserver" in window)) return;

  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });

  blocos.forEach((b) => obs.observe(b));
})();
