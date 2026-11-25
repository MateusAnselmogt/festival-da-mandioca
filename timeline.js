/* =========================================================
   Linha do tempo com caminho.
   - Desenha um caminho curvo passando pela bolinha de cada marco.
   - Uma luz anda por esse caminho conforme a página rola.
   - Cada marco "acende" quando a luz chega nele.
   Não precisa mexer aqui: para adicionar/remover marcos, edite só o HTML.
   ========================================================= */
(function () {
  const raiz = document.querySelector("[data-timeline]");
  if (!raiz) return;

  const svg = raiz.querySelector(".timeline__path");
  const trilha = raiz.querySelector(".timeline__track");
  const percorrido = raiz.querySelector(".timeline__trail");
  const orbe = raiz.querySelector(".timeline__orb");
  const itens = Array.from(raiz.querySelectorAll(".timeline__item"));
  if (!svg || !trilha || !percorrido || !orbe || itens.length === 0) return;

  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const arredonda = (v) => Math.round(v * 10) / 10;

  // Posição da "linha de leitura": a luz fica a essa altura da tela (0 = topo, 1 = base)
  const ALTURA_DA_SETA = 0.55;

  let alturasMarcos = [];   // altura (y) de cada bolinha, relativa à linha do tempo
  let comprimento = 0;      // comprimento total do caminho
  let atualizando = false;
  let medindo = false;

  /* ---------- 1. Mede os marcos e desenha o caminho ---------- */
  function medir() {
    const caixa = raiz.getBoundingClientRect();
    const largura = raiz.clientWidth;
    const altura = raiz.clientHeight;
    if (!largura || !altura) return false;

    const marcos = itens.map((item) => {
      const r = item.querySelector(".timeline__dot").getBoundingClientRect();
      return {
        x: r.left - caixa.left + r.width / 2,
        y: r.top - caixa.top + r.height / 2,
      };
    });
    alturasMarcos = marcos.map((m) => m.y);

    const primeiro = marcos[0];
    const ultimo = marcos[marcos.length - 1];
    const inicio = { x: primeiro.x, y: Math.max(0, primeiro.y - 70) };
    const fim = { x: ultimo.x, y: Math.max(ultimo.y + 30, Math.min(altura, ultimo.y + 100)) };
    const pontos = [inicio, ...marcos, fim];

    // Entre dois pontos entra um ponto deslocado para o lado (alternando),
    // o que faz o caminho serpentear em vez de ser uma linha reta.
    const amplitude = window.innerWidth > 720 ? 30 : 8;
    const ancoras = [pontos[0]];
    for (let i = 1; i < pontos.length; i++) {
      const a = pontos[i - 1];
      const b = pontos[i];
      const lado = i % 2 ? 1 : -1;
      ancoras.push({ x: (a.x + b.x) / 2 + lado * amplitude, y: (a.y + b.y) / 2 });
      ancoras.push(b);
    }

    // Curva suave passando por todas as âncoras (Catmull-Rom convertida em Bézier)
    let d = `M ${arredonda(ancoras[0].x)} ${arredonda(ancoras[0].y)}`;
    for (let i = 0; i < ancoras.length - 1; i++) {
      const p0 = ancoras[Math.max(i - 1, 0)];
      const p1 = ancoras[i];
      const p2 = ancoras[i + 1];
      const p3 = ancoras[Math.min(i + 2, ancoras.length - 1)];
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${arredonda(c1x)} ${arredonda(c1y)} ${arredonda(c2x)} ${arredonda(c2y)} ${arredonda(p2.x)} ${arredonda(p2.y)}`;
    }

    svg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
    trilha.setAttribute("d", d);
    percorrido.setAttribute("d", d);

    comprimento = trilha.getTotalLength();
    percorrido.style.strokeDasharray = comprimento;
    return true;
  }

  /* ---------- 2. Posiciona a luz de acordo com a rolagem ---------- */
  function atualizar() {
    atualizando = false;
    if (!comprimento) return;

    const caixa = raiz.getBoundingClientRect();
    const alvo = window.innerHeight * ALTURA_DA_SETA - caixa.top;   // y da linha de leitura na linha do tempo

    // Procura no caminho o ponto que está nessa altura (busca binária)
    const yMin = trilha.getPointAtLength(0).y;
    const yMax = trilha.getPointAtLength(comprimento).y;
    const y = Math.min(Math.max(alvo, yMin), yMax);

    let menor = 0;
    let maior = comprimento;
    for (let i = 0; i < 20; i++) {
      const meio = (menor + maior) / 2;
      if (trilha.getPointAtLength(meio).y < y) menor = meio;
      else maior = meio;
    }
    const posicao = (menor + maior) / 2;
    const ponto = trilha.getPointAtLength(posicao);


    orbe.style.transform = `translate(${arredonda(ponto.x)}px, ${arredonda(ponto.y)}px)`;
    percorrido.style.strokeDashoffset = comprimento - posicao;

    // Acende os marcos que a luz já alcançou
    itens.forEach((item, i) => {
      item.classList.toggle("is-reached", alvo >= alturasMarcos[i]);
    });
  }

  function pedirAtualizacao() {
    if (atualizando) return;
    atualizando = true;
    requestAnimationFrame(atualizar);
  }

  /* ---------- 3. Menos movimento: mostra tudo já aceso ---------- */
  function mostrarTudo() {
    raiz.classList.add("is-static");
    percorrido.style.strokeDashoffset = 0;
    itens.forEach((item) => item.classList.add("is-reached"));
  }

  function remedir() {
    if (medindo) return;
    medindo = true;
    requestAnimationFrame(() => {
      medindo = false;
      if (!medir()) return;
      if (reduzMovimento) mostrarTudo();
      else atualizar();
    });
  }

  /* ---------- Início ---------- */
  if (!medir()) return;
  raiz.classList.add("is-ready");
  if (reduzMovimento) mostrarTudo();
  else atualizar();

  if (!reduzMovimento) window.addEventListener("scroll", pedirAtualizacao, { passive: true });
  window.addEventListener("resize", remedir);
  window.addEventListener("load", remedir);                 // imagens mudam a altura dos marcos
  if ("ResizeObserver" in window) new ResizeObserver(remedir).observe(raiz);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remedir);
})();
