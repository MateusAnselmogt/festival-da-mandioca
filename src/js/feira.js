/* =========================================================
   Aba Feira — carrossel, galeria e visualizador de fotos
   • CARROSSEL: passa sozinho a cada 5 s e volta ao início depois da última.
       AUTOPLAY: no HTML, <div class="feira" data-autoplay="5000">
         - mude o número para trocar o tempo (em milissegundos)
         - use data-autoplay="0" para DESLIGAR (só o usuário passa as fotos)
       Pausa com o mouse em cima, com o foco no carrossel, com a aba escondida,
       com a seção fora da tela e enquanto uma foto está ampliada.
   • CLICAR NA FOTO: abre o visualizador (foto grande, zoom, setas, teclado, arrastar no celular).
       No carrossel, clicar numa foto do lado primeiro centraliza; clicar na central amplia.
   • VER GALERIA: janela grande com todas as fotos, montada sozinha a partir dos slides.
       Para adicionar uma foto, basta copiar um <figure class="feira__slide"> no HTML.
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
  let pausado = false;        // mouse/foco em cima
  let visivel = true;         // seção na tela
  let ampliada = false;       // visualizador aberto
  let abrirFoto = function () {};   // definida abaixo, se existir o visualizador no HTML

  const txt = (el, sel) => ((el.querySelector(sel) || {}).textContent || "").trim();

  // Dados de cada foto, lidos do HTML (uma única fonte para carrossel, galeria e visualizador)
  const fotos = slides.map((s) => ({
    media: s.querySelector("img, .placeholder"),
    titulo: txt(s, ".feira__titulo"),
    desc: txt(s, ".feira__desc"),
    foto: txt(s, ".feira__foto"),      // legenda da foto: "[Ano] — ..."
    fonte: txt(s, ".feira__fonte"),    // opcional: "Fonte: ..."
  }));

  /* ---------------- Carrossel ---------------- */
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

  function ir(i, instantaneo) {
    const alvo = slides[(i + slides.length) % slides.length];
    pista.scrollTo({
      left: alvo.offsetLeft - (pista.clientWidth - alvo.offsetWidth) / 2,
      behavior: instantaneo || menosMovimento.matches ? "auto" : "smooth",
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

  // Autoplay
  function parar() { clearTimeout(temporizador); temporizador = null; }
  function agendar() {
    parar();
    if (!intervalo || pausado || ampliada || !visivel || document.hidden || menosMovimento.matches) return;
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

  raiz.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(atual + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); ir(atual - 1); }
    else if ((e.key === "Enter" || e.key === " ") && e.target === pista) { e.preventDefault(); abrirFoto(atual); }
  });

  // Clique numa foto: lateral → centraliza; central → amplia
  slides.forEach((slide, n) =>
    slide.addEventListener("click", () => { if (n === atual) abrirFoto(n); else { ir(n); agendar(); } })
  );

  window.addEventListener("resize", () => ir(atual, true));
  marcar(0);
  agendar();

  /* ---------------- Visualizador (foto ampliada) ---------------- */
  const viewer = document.getElementById("visualizador");
  let indiceViewer = 0;

  if (viewer) {
    const palco = viewer.querySelector("[data-viewer-stage]");
    const tTitulo = viewer.querySelector("[data-viewer-titulo]");
    const tDesc = viewer.querySelector("[data-viewer-desc]");
    const tFoto = viewer.querySelector("[data-viewer-foto]");
    const tFonte = viewer.querySelector("[data-viewer-fonte]");
    const tContador = viewer.querySelector("[data-viewer-contador]");

    function mostrar(i) {
      indiceViewer = (i + fotos.length) % fotos.length;
      const f = fotos[indiceViewer];
      palco.classList.remove("is-zoom");
      palco.innerHTML = "";
      if (f.media) {
        const m = f.media.cloneNode(true);
        if (m.tagName === "IMG") { m.className = "viewer__img"; m.removeAttribute("loading"); m.draggable = false; }
        palco.appendChild(m);
      }
      tTitulo.textContent = f.titulo;
      tDesc.textContent = f.desc;
      tFoto.textContent = f.foto;
      tFonte.textContent = f.fonte;
      tContador.textContent = (indiceViewer + 1) + " / " + fotos.length;
    }

    abrirFoto = function (i) {
      mostrar(i);
      if (typeof viewer.showModal === "function") viewer.showModal();
      ampliada = true; parar();
    };
    viewer.addEventListener("close", () => {
      ampliada = false;
      ir(indiceViewer, true);           // o carrossel fica na foto que a pessoa estava vendo
      agendar();
    });

    viewer.querySelector(".viewer__close").addEventListener("click", () => viewer.close());
    viewer.querySelector(".viewer__nav--prev").addEventListener("click", () => mostrar(indiceViewer - 1));
    viewer.querySelector(".viewer__nav--next").addEventListener("click", () => mostrar(indiceViewer + 1));

    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); mostrar(indiceViewer + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(indiceViewer - 1); }
    });

    // Zoom: clique alterna; com zoom, mexer o mouse/dedo move a foto
    function origem(e) {
      const img = palco.querySelector(".viewer__img");
      if (!img) return;
      const r = img.getBoundingClientRect();
      const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
      img.style.transformOrigin = x + "% " + y + "%";
    }
    let inicioX = null, moveu = false;
    palco.addEventListener("pointerdown", (e) => { inicioX = e.clientX; moveu = false; });
    palco.addEventListener("pointermove", (e) => {
      if (palco.classList.contains("is-zoom")) origem(e);
      if (inicioX !== null && Math.abs(e.clientX - inicioX) > 8) moveu = true;
    });
    palco.addEventListener("pointerup", (e) => {
      const dx = e.clientX - inicioX;
      const zoom = palco.classList.contains("is-zoom");
      if (inicioX !== null && !zoom && Math.abs(dx) > 60) { mostrar(indiceViewer + (dx < 0 ? 1 : -1)); }   // arrastar troca de foto
      else if (!moveu) { origem(e); palco.classList.toggle("is-zoom"); }                                  // toque/clique dá zoom
      inicioX = null;
    });
    // clicar fora da foto (no fundo escuro) fecha
    viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  }

  /* ---------------- Janela "Ver galeria" ---------------- */
  const botao = document.querySelector("[data-abrir-galeria]");
  const janela = document.getElementById("modal-galeria");
  if (!botao || !janela) return;

  const grade = janela.querySelector(".feira-modal__grid");
  fotos.forEach((f, n) => {
    const item = document.createElement("figure");
    item.className = "feira-modal__item";
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", "Ampliar: " + (f.titulo || "foto " + (n + 1)));
    if (f.media) item.appendChild(f.media.cloneNode(true));
    if (f.titulo) {
      const legenda = document.createElement("figcaption");
      legenda.textContent = f.titulo;
      item.appendChild(legenda);
    }
    item.addEventListener("click", () => abrirFoto(n));
    item.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirFoto(n); } });
    grade.appendChild(item);
  });

  botao.addEventListener("click", () => {
    if (typeof janela.showModal === "function") janela.showModal();
  });
  janela.querySelector(".feira-modal__close").addEventListener("click", () => janela.close());
  janela.addEventListener("click", (e) => { if (e.target === janela) janela.close(); });
})();
