/* =========================================================
   Aba Feira — carrossel de fotos
   • Passa sozinho a cada 5 s e volta ao início depois da última.
   • AUTOPLAY: no HTML, <div class="feira" data-autoplay="5000">
       - mude o número para trocar o tempo (em milissegundos)
       - use data-autoplay="0" para DESLIGAR (só o usuário passa as fotos)
   • O autoplay pausa com o mouse em cima, com o foco no carrossel, com a aba do navegador
     escondida e quando a seção não está visível. Qualquer clique/toque reinicia a contagem.
   • A janela "Ver galeria" é montada sozinha a partir dos mesmos slides:
     para adicionar uma foto, basta copiar um <figure class="feira__slide">.
   ========================================================= */
(function () {
  const raiz = document.querySelector("[data-feira]");
  if (!raiz) return;

  const pista = raiz.querySelector(".feira__track");
  const slides = Array.from(raiz.querySelectorAll(".feira__slide"));
  const dotsBox = raiz.querySelector(".feira__dots");
  const anterior = raiz.querySelector(".feira__btn--prev");
  const proximo = raiz.querySelector(".feira__btn--next");
  if (!pista || slides.length === 0) return;

  const intervalo = parseInt(raiz.dataset.autoplay, 10) || 0;       // 0 = desligado
  const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  let atual = 0;
  let temporizador = null;
  let pausado = false;      // mouse/foco em cima
  let visivel = true;       // seção na tela

  // ----- bolinhas -----
  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "feira__dot";
    b.setAttribute("aria-label", "Ir para a foto " + (i + 1));
    b.addEventListener("click", () => { ir(i); agendar(); });
    dotsBox.appendChild(b);
    return b;
  });

  function marcar(i) {
    atual = i;
    slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
    dots.forEach((d, n) => {
      d.classList.toggle("is-active", n === i);
      if (n === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
  }

  function ir(i) {
    const alvo = slides[(i + slides.length) % slides.length];
    pista.scrollTo({
      left: alvo.offsetLeft - (pista.clientWidth - alvo.offsetWidth) / 2,
      behavior: menosMovimento.matches ? "auto" : "smooth",
    });
    marcar(slides.indexOf(alvo));
  }

  // Quem rola com o dedo/mouse: descobre qual foto está mais perto do centro
  let quadro = 0;
  pista.addEventListener("scroll", () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      const centro = pista.scrollLeft + pista.clientWidth / 2;
      let melhor = 0, menor = Infinity;
      slides.forEach((s, n) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - centro);
        if (d < menor) { menor = d; melhor = n; }
      });
      if (melhor !== atual) marcar(melhor);
    });
  }, { passive: true });

  // ----- autoplay -----
  function parar() { clearTimeout(temporizador); temporizador = null; }
  function agendar() {
    parar();
    if (!intervalo || pausado || !visivel || document.hidden || menosMovimento.matches) return;
    temporizador = setTimeout(() => { ir(atual + 1); agendar(); }, intervalo);   // depois da última volta à 1ª
  }

  anterior && anterior.addEventListener("click", () => { ir(atual - 1); agendar(); });
  proximo && proximo.addEventListener("click", () => { ir(atual + 1); agendar(); });

  raiz.addEventListener("mouseenter", () => { pausado = true; parar(); });
  raiz.addEventListener("mouseleave", () => { pausado = false; agendar(); });
  raiz.addEventListener("focusin", () => { pausado = true; parar(); });
  raiz.addEventListener("focusout", () => { pausado = false; agendar(); });
  ["touchstart", "wheel", "pointerdown"].forEach((ev) =>
    pista.addEventListener(ev, agendar, { passive: true })
  );
  document.addEventListener("visibilitychange", agendar);

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; agendar(); }, { threshold: 0.4 }).observe(raiz);

  // teclado: setas esquerda/direita com o carrossel focado
  raiz.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(atual + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); ir(atual - 1); }
  });

  // re-centraliza se a tela mudar de tamanho
  window.addEventListener("resize", () => ir(atual));

  marcar(0);
  agendar();

  // ----- Janela "Ver galeria" -----
  const botao = document.querySelector("[data-abrir-galeria]");
  const janela = document.getElementById("modal-galeria");
  if (!botao || !janela) return;

  const grade = janela.querySelector(".feira-modal__grid");
  slides.forEach((slide) => {
    const item = document.createElement("figure");
    item.className = "feira-modal__item";
    const media = slide.querySelector("img, .placeholder");
    if (media) item.appendChild(media.cloneNode(true));
    const titulo = slide.querySelector("h3");
    if (titulo) {
      const legenda = document.createElement("figcaption");
      legenda.textContent = titulo.textContent;
      item.appendChild(legenda);
    }
    grade.appendChild(item);
  });

  botao.addEventListener("click", () => {
    if (typeof janela.showModal === "function") janela.showModal();
  });
  janela.querySelector(".feira-modal__close").addEventListener("click", () => janela.close());
  janela.addEventListener("click", (e) => { if (e.target === janela) janela.close(); });
})();
