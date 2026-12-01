# CheGo! - front-end (HTML + CSS, sem JS)

## Como abrir
1. VS Code > File > Open Folder > escolha a pasta `chego-projeto`.
2. Instale a extensão recomendada (Live Server).
3. Botão direito em `index.html` > **Open with Live Server**.

## Estrutura
```
chego-projeto/
├── index.html              splash (mascote; abre o onboarding sozinha)
├── pages/
│   ├── onboarding.html
│   ├── login.html          entrar e cadastrar (com mascote)
│   ├── home.html           banner com mascote e restaurantes com fotos
│   ├── restaurante.html    cardápio com fotos dos itens
│   ├── checkout.html       cupom, dividir conta (até 6) e pix/débito/crédito
│   └── acompanhar.html
├── css/
│   ├── base.css            cores (:root), reset, botões, formulários
│   ├── components.css      topo, banner, cards, chips, grid
│   ├── auth.css            splash, onboarding, login
│   ├── restaurante.css  checkout.css  acompanhar.css
│   └── responsive.css      carregar sempre por último
└── assets/
    ├── img/                mascote.png e fotos (sprint, vibe, pizza, nonna, fogo, kaito, cebola, batata)
    └── icons/              favicon, ícones do app e site.webmanifest
```

## Como o código está organizado
- Cada tela tem um comentário no topo (`<!-- Tela: ... -->`) e comentários por seção.
- No CSS cada declaração fica em uma linha e os grupos têm títulos (`/* === Banner === */`).
- Os "truques" sem JavaScript (filtros, abas, divisão da conta, pagamento) usam `radio/checkbox` escondidos + `:has()` no CSS.

## Como adicionar uma tela nova
1. Copie `pages/home.html` para `pages/minha-tela.html`.
2. Crie `css/minha-tela.css` e inclua o `<link>` antes do `responsive.css`.
3. Ligue as telas com `<a href="minha-tela.html">`.

## Trocar uma foto
Coloque a imagem em `assets/img/` e troque o `src` do `<img>` no `home.html`.
Classes das imagens dos cards: `cut` (recorte sem fundo, mostra a cor do card), `mul` (foto com fundo branco, mistura com a cor) e `cover` (foto cheia).
