
const API_URL = "https://chegoapi.onrender.com";

// Recupera os dados do cliente conectado
const clienteSalvo = sessionStorage.getItem("cliente");
const avatarUsuario = document.getElementById("avatar-usuario");

if (clienteSalvo && avatarUsuario) {
    const cliente = JSON.parse(clienteSalvo);

    avatarUsuario.textContent = cliente.nome
        ? cliente.nome.charAt(0).toUpperCase()
        : "?";
}

const listaProdutos = document.getElementById("lista-produtos");
const nomeRestaurante = document.getElementById("nome-restaurante");
const imagemRestaurante = document.getElementById("imagem-restaurante");

const parametros = new URLSearchParams(window.location.search);
const restauranteId = parametros.get("id");

let restauranteAtual = null;

// Formata o preço para o padrão brasileiro
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Recupera o carrinho salvo
function recuperarCarrinho() {
    return JSON.parse(sessionStorage.getItem("carrinho")) || [];
}

// Salva o carrinho
function salvarCarrinho(carrinho) {
    sessionStorage.setItem("carrinho", JSON.stringify(carrinho));
}

// Atualiza os valores da sacola
function atualizarSacola() {
    const carrinho = recuperarCarrinho();

    const quantidade = carrinho.reduce(
        (total, produto) => total + produto.quantidade,
        0
    );

    const valorTotal = carrinho.reduce(
        (total, produto) =>
            total + Number(produto.preco) * produto.quantidade,
        0
    );

    const sacola = document.querySelector(".sacola");

    if (sacola) {
        sacola.querySelector("span").innerHTML =
            `🛍️ ${quantidade} itens selecionados · <b>${formatarPreco(valorTotal)}</b>`;
    }

    const contadorCabecalho = document.querySelector(".bag i");

    if (contadorCabecalho) {
        contadorCabecalho.textContent = quantidade;
    }
}

// Adiciona um produto ao carrinho
function adicionarAoCarrinho(produto) {
    let carrinho = recuperarCarrinho();

    if (
        carrinho.length > 0 &&
        String(carrinho[0].restauranteId) !== String(restauranteId)
    ) {
        const confirmar = confirm(
            "Sua sacola possui produtos de outro restaurante. Deseja esvaziá-la e adicionar este produto?"
        );

        if (!confirmar) return;

        carrinho = [];
    }

    const produtoExistente = carrinho.find(
        item => String(item.id) === String(produto.id)
    );

    if (produtoExistente) {
        produtoExistente.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: Number(produto.preco),
            imagem: produto.imagem || "",
            quantidade: 1,
            restauranteId: restauranteId,
            restauranteNome: restauranteAtual
        });
    }

    salvarCarrinho(carrinho);
    atualizarSacola();
}

// Busca os dados do restaurante
async function carregarRestaurante() {
    try {
        const resposta = await fetch(
            `${API_URL}/restaurantes/${restauranteId}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o restaurante.");
        }

        const restaurante = await resposta.json();

        restauranteAtual = restaurante.nome;
        nomeRestaurante.textContent = restaurante.nome;

        if (restaurante.imagem) {
            const imagem = document.createElement("img");

            imagem.src = restaurante.imagem;
            imagem.alt = restaurante.nome;
            imagem.style.width = "100px";
            imagem.style.height = "100px";
            imagem.style.objectFit = "cover";

            imagemRestaurante.innerHTML = "";
            imagemRestaurante.appendChild(imagem);
        }
    } catch (erro) {
        console.error("Erro ao carregar restaurante:", erro);
        nomeRestaurante.textContent = "Restaurante não encontrado.";
    }
}

// Busca os produtos do restaurante
async function carregarProdutos() {
    try {
        const resposta = await fetch(`${API_URL}/produtos`);

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar os produtos.");
        }

        const produtos = await resposta.json();

        const produtosDoRestaurante = produtos.filter(produto => {
            const idDoRestaurante =
                typeof produto.restaurante === "object"
                    ? produto.restaurante?.id
                    : produto.restaurante;

            return String(idDoRestaurante) === String(restauranteId);
        });

        listaProdutos.innerHTML = "";

        if (produtosDoRestaurante.length === 0) {
            listaProdutos.textContent =
                "Este restaurante ainda não possui produtos cadastrados.";
            return;
        }

        produtosDoRestaurante.forEach(produto => {
            const card = document.createElement("div");
            card.className = "card it";

            const areaImagem = document.createElement("div");
            areaImagem.className = "ph sm bg-or";

            if (produto.imagem) {
                const imagem = document.createElement("img");

                imagem.className = "cover";
                imagem.src = produto.imagem;
                imagem.alt = produto.nome;

                areaImagem.appendChild(imagem);
            } else {
                areaImagem.textContent = "🍽️";
            }

            const informacoes = document.createElement("div");
            informacoes.className = "gr";

            const nome = document.createElement("b");
            nome.textContent = produto.nome;

            const preco = document.createElement("b");
            preco.textContent = formatarPreco(produto.preco);

            informacoes.appendChild(nome);
            informacoes.appendChild(document.createTextNode(" "));
            informacoes.appendChild(preco);

            const botaoAdicionar = document.createElement("button");

            botaoAdicionar.type = "button";
            botaoAdicionar.className = "add";
            botaoAdicionar.innerHTML = "<span>+</span>";
            botaoAdicionar.setAttribute(
                "aria-label",
                `Adicionar ${produto.nome} à sacola`
            );

            botaoAdicionar.addEventListener("click", () => {
                adicionarAoCarrinho(produto);
            });

            card.appendChild(areaImagem);
            card.appendChild(informacoes);
            card.appendChild(botaoAdicionar);

            listaProdutos.appendChild(card);
        });
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);

        listaProdutos.textContent =
            "Não foi possível carregar os produtos. Tente novamente.";
    }
}

// Verifica se o ID foi recebido
if (!restauranteId) {
    nomeRestaurante.textContent = "Restaurante não informado.";

    listaProdutos.textContent =
        "Volte à página inicial e selecione um restaurante.";
} else {
    carregarRestaurante();
    carregarProdutos();
}

// Atualiza a sacola ao abrir a página
atualizarSacola();
