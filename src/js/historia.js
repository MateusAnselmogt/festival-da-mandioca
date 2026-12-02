/* =========================================================
   Aba História
   1) Etapas: clicar num círculo (ou usar as setas do teclado) troca o painel.
      O botão "Próximo tópico" vai para a etapa seguinte; na última, volta para a primeira.
   2) Mapa: o botão com data-abrir-mapa abre uma janela com o Google Maps.
      O mapa só é carregado quando a pessoa clica (nada do Google carrega antes disso).
   Para adicionar uma etapa: copie um <button class="step"> e um <article class="panel"> no HTML.
   ========================================================= */

/* ---------- 1. Etapas ---------- */
(function () {
  const raiz = document.querySelector("[data-historia]");
  if (!raiz) return;

  const lista = raiz.querySelector('[role="tablist"]');
  const abas = Array.from(raiz.querySelectorAll('[role="tab"]'));
  const paineis = Array.from(raiz.querySelectorAll('[role="tabpanel"]'));
  if (!lista || abas.length === 0 || abas.length !== paineis.length) return;

  const estreito = window.matchMedia("(max-width: 900px)");
  let atual = Math.max(0, abas.findIndex((a) => a.getAttribute("aria-selected") === "true"));

  // Celular: mantém o círculo ativo no centro da fileira rolável
  function centralizar(aba) {
    if (!estreito.matches) return;
    lista.scrollTo({
      left: aba.offsetLeft - (lista.clientWidth - aba.offsetWidth) / 2,
      behavior: "smooth",
    });
  }

  function ir(i, opcoes = {}) {
    atual = (i + abas.length) % abas.length;

    abas.forEach((aba, n) => {
      const ativa = n === atual;
      aba.setAttribute("aria-selected", String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      aba.classList.toggle("is-active", ativa);
      aba.classList.toggle("is-done", n < atual);      // linha acesa até a etapa atual
      paineis[n].classList.toggle("is-active", ativa);
    });

    if (opcoes.focarAba) abas[atual].focus();
    // depois de "Próximo tópico" o botão clicado some; o foco vai para o novo painel
    if (opcoes.focarPainel) paineis[atual].focus({ preventScroll: true });
    centralizar(abas[atual]);
  }

  abas.forEach((aba, n) => aba.addEventListener("click", () => ir(n)));

  lista.addEventListener("keydown", (e) => {
    const teclas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key in teclas) { e.preventDefault(); ir(atual + teclas[e.key], { focarAba: true }); }
    else if (e.key === "Home") { e.preventDefault(); ir(0, { focarAba: true }); }
    else if (e.key === "End") { e.preventDefault(); ir(abas.length - 1, { focarAba: true }); }
  });

  raiz.querySelectorAll("[data-proximo]").forEach((btn) =>
    btn.addEventListener("click", () => ir(atual + 1, { focarPainel: true }))
  );

  ir(atual);
})();

/* ---------- 2. Mapa ---------- */
(function () {
  const botao = document.querySelector("[data-abrir-mapa]");
  const janela = document.getElementById("modal-mapa");
  if (!botao || !janela) return;

  const quadro = janela.querySelector("[data-mapa-frame]");
  const link = janela.querySelector("[data-mapa-link]");
  const fechar = janela.querySelector(".map-modal__close");

  const busca = botao.dataset.mapaBusca || "";
  const embed = botao.dataset.mapaEmbed || "";      // opcional: endereço completo do iframe (com chave de API)

  // Link normal do Maps: oficial e não precisa de chave
  const urlLink = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(busca);
  // Mapa dentro da janela: usa o endereço "embed" se houver; senão, a busca
  const urlMapa = embed || "https://www.google.com/maps?q=" + encodeURIComponent(busca) + "&output=embed";

  link.href = urlLink;

  function abrir() {
    // navegador sem <dialog>: abre o Maps em outra aba
    if (typeof janela.showModal !== "function") {
      window.open(urlLink, "_blank", "noopener");
      return;
    }
    if (!quadro.querySelector("iframe")) {            // carrega o mapa só na primeira vez
      const mapa = document.createElement("iframe");
      mapa.src = urlMapa;
      mapa.title = "Mapa com a localização do festival";
      mapa.loading = "lazy";
      mapa.referrerPolicy = "no-referrer-when-downgrade";
      mapa.allowFullscreen = true;
      quadro.appendChild(mapa);
    }
    janela.showModal();
  }

  botao.addEventListener("click", abrir);
  fechar.addEventListener("click", () => janela.close());
  janela.addEventListener("click", (e) => { if (e.target === janela) janela.close(); });   // clique fora
})();
