/* =========================================================
   Aba Praça — vídeo do YouTube
   O vídeo só é carregado quando a pessoa clica em reproduzir
   (nada do YouTube/Google carrega antes disso; usa youtube-nocookie.com).

   COMO COLOCAR O VÍDEO: no HTML, no bloco <div class="praca__video" data-youtube="...">,
   troque ID_DO_VIDEO pelo código do vídeo.
     link: https://www.youtube.com/watch?v=AbC123xyz   ->   data-youtube="AbC123xyz"
   Capa opcional (uma foto sua, sem pedir nada ao Google): data-capa="assets/img/Praca/capa-video.jpg"
   ========================================================= */
(function () {
  document.querySelectorAll("[data-youtube]").forEach((caixa) => {
    const id = (caixa.dataset.youtube || "").trim();
    const botao = caixa.querySelector(".praca__play");
    if (!botao) return;

    // Capa opcional (imagem local)
    if (caixa.dataset.capa) {
      const capa = document.createElement("img");
      capa.className = "praca__capa";
      capa.src = caixa.dataset.capa;
      capa.alt = "";
      capa.loading = "lazy";
      caixa.insertBefore(capa, botao);
    }

    // Ainda sem vídeo: mostra "em breve" e não faz nada ao clicar
    if (!id || id === "U3MbAMR8cPE") {
      caixa.classList.add("is-vazio");
      botao.querySelector(".praca__play-texto").textContent = "Vídeo em breve";
      botao.disabled = true;
      return;
    }

    botao.addEventListener("click", () => {
      const quadro = document.createElement("iframe");
      quadro.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      quadro.title = caixa.dataset.titulo || "Vídeo sobre a Praça do Tanque Grande";
      quadro.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      quadro.allowFullscreen = true;
      quadro.referrerPolicy = "strict-origin-when-cross-origin";
      caixa.innerHTML = "";
      caixa.appendChild(quadro);
    });
  });
})();
