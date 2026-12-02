# Festival da Mandioca | Lagarto/SE

Site de página única (one-page) que documenta o **Festival da Mandioca**, de Lagarto/SE: a origem, a história, a culinária, a Praça do Tanque Grande e a equipe do projeto.

Projeto acadêmico, sem fins lucrativos, desenvolvido por alunos do **IFS - Campus Lagarto**, na disciplina de Gerência de Projetos, sob orientação da **Prof.ª Rosana Rocha Siqueira**.

Feito só com HTML, CSS e JavaScript puro, sem framework e sem etapa de build.

---

## Abas do site

Todas as abas do menu são **seções dentro do mesmo `index.html`** (o `href="#historia"` leva até a `<section id="historia">`).

| Menu | Seção (`id`) | O que tem |
|---|---|---|
| Início | `#inicio` | Imagem principal e chamada |
| Linha do Tempo | `#linha-do-tempo` | Marcos da história com caminho e luz que acompanham a rolagem |
| História | `#historia` | Etapas (Origem, Suspensão, Local, Perda de tradições) e mapa do local |
| Sabores | `#galeria` | Carrossel de fotos da culinária e janela "Ver galeria" |
| O Palco | `#praca` | Praça do Tanque Grande, A Feira, Mais festividades (com vídeo) e mapa |
| Sobre nós | `#quem-somos` | Apresentação e equipe |
| LGPD | `#lgpd` | Política de Privacidade (e aviso de cookies no rodapé) |

---

## Estrutura de pastas

```
index.html
css/
  style.css         base: layout, menu, hero, seções
  tema.css          CORES e fontes (paleta neon fica aqui)
  timeline.css      Linha do Tempo
  historia.css      História + janela do mapa
  feira.css         Sabores: carrossel, galeria e visualizador
  praca.css         O Palco: fotos, A Feira, festividades, vídeo e mapa
  lgpd.css          Política de Privacidade e aviso de cookies
  sobre.css         Sobre Nós
  menu-rodape.css   menu em cápsula (compacta ao rolar) e rodapé
  fundo.css         foto de fundo fixa
  animacoes.css     animações de entrada e efeitos de hover
  neon.css          brilho neon
js/
  script.js         menu (item ativo, barra ao rolar) e botão do vídeo do hero
  timeline.js       caminho e luz da Linha do Tempo
  historia.js       etapas e mapa da História
  feira.js          carrossel, galeria e visualizador
  praca.js          vídeo da Praça (autoplay, mudo, em loop)
  lgpd.js           aviso de cookies (guarda a escolha no navegador)
  sobre.js          parallax das folhas do Sobre Nós
  animacoes.js      entrada suave dos elementos ao rolar
assets/
  icons/            logo
  img/              fotos (Historia, Comida, Local, Feira, Integrantes, Fundo.png, Principal.jpeg ...)
  Video/            Festa_vid.mp4
```

> **Atenção a maiúsculas/minúsculas:** na Vercel o nome do arquivo precisa ser *idêntico* ao usado no código (`Video` ≠ `video`, `script.js` ≠ `Script.js`). Evite espaços e acentos em novos nomes de arquivo.

---

## Como rodar no computador

Não precisa instalar nada. Duas opções:

1. Abrir o `index.html` direto no navegador; ou
2. Subir um servidor local (recomendado, funciona igual ao site publicado):

```bash
python3 -m http.server 8000
# depois abra http://localhost:8000
```

---

## Como editar

Os arquivos têm comentários explicando cada bloco. O essencial:

- **Cores:** `css/tema.css`. A cor de destaque (verde neon) é `--cor-destaque` e, em RGB, `--destaque-rgb`. Troque nos dois.
- **Brilho neon:** `css/neon.css` (para tirar, apague o arquivo e a linha `<link>` dele no `index.html`).
- **Foto de fundo fixa:** `css/fundo.css` (`--fundo-foto` e `--fundo-escuro`).
- **Imagem principal do Início:** `assets/img/Principal.jpeg` (há também um bloco de vídeo comentado no `index.html`).
- **Linha do Tempo / História:** copie ou apague blocos `<li class="timeline__item">` e, na História, um `<button class="step">` junto com o `<article class="panel">` correspondente.
- **Sabores (carrossel):** cada `<figure class="feira__slide">` é um card. O tempo da passagem automática está em `data-autoplay="5000"` (use `0` para desligar).
- **O Palco:** fotos, créditos, textos e o vídeo (`<video src="assets/Video/Festa_vid.mp4">`). O endereço do mapa fica nos links do Google Maps da seção.
- **Equipe:** um `<article class="equipe__card">` por pessoa, com fotos em `assets/img/Integrantes/`.
- **Foto das folhas do Sobre Nós:** variável `--sobre-foto` no topo de `css/sobre.css`.
- **Animações:** a lista de elementos animados está no topo de `js/animacoes.js`; tempo e distância, no topo de `css/animacoes.css`.
- **Menu:** para criar uma aba nova, copie uma linha `<a class="pill" href="#id">` e crie a `<section id="id">` correspondente.

---

## Publicação (Vercel)

O site é publicado na Vercel a partir do GitHub (branch `develop`). Como é um site estático, não há build:

1. Faça as alterações e confira localmente.
2. Envie para o repositório:

```bash
git add .
git commit -m "Descreva a mudança"
git push origin develop
```

3. A Vercel publica automaticamente a cada push.

---

## Serviços externos

- **Google Fonts** (Inter, Cormorant Garamond e Dancing Script)
- **Google Maps** (mapas incorporados, sem chave de API)

Ambos estão descritos na seção de LGPD. Se incluir outro serviço externo, atualize o texto da política.

---

## Pendências

- Aba/formulário de **Contato** (a LGPD ainda cita a "aba Contato", que não existe).
- Conferir a lista de estudantes citada na LGPD com a equipe exibida no Sobre Nós.
- Substituir a foto das folhas do Sobre Nós por uma foto de mandioca.
- Rolagem automática suave entre as abas (ideia futura).
- Ícones no menu (ideia futura).

---

## Créditos

- **Equipe:** Jimmy Henrique Santana Santos (Fotografia), Gustavo dos Anjos Menezes (Gerência), Mateus Anselmo Rodrigues do Nascimento (Desenvolvimento Web), Jamisson Filipe Batista de Souza (Design) e João Vitor Oliveira Santos (Pesquisa).
- **Orientação:** Prof.ª Rosana Rocha Siqueira, IFS - Campus Lagarto.
- **Fotos e vídeo:** conforme os créditos exibidos em cada imagem do site (acervo da Prof.ª Rosana Rocha Siqueira, Gustavo dos Anjos, Luis Antônio, Jimmy Henrique e outros).
