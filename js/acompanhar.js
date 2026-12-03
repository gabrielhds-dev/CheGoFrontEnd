const API_URL = "https://chegoapi.onrender.com";

// ELEMENTOS
const listaPedidos = document.getElementById("lista-pedidos");
const mensagemPedidos = document.getElementById("mensagem-pedidos");
const detalhesPedido = document.getElementById("detalhes-pedido");

const btnVoltarPedidos = document.getElementById("btn-voltar-pedidos");
const btnEditarPedido = document.getElementById("btn-editar-pedido");
const btnExcluirPedido = document.getElementById("btn-excluir-pedido");

const editorPedido = document.getElementById("editor-pedido");
const listaEdicaoPedido = document.getElementById("lista-edicao-pedido");
const produtoAdicionar = document.getElementById("produto-adicionar");

const btnAdicionarProduto = document.getElementById("btn-adicionar-produto");
const btnSalvarEdicao = document.getElementById("btn-salvar-edicao");
const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");

const novoTotalPedido = document.getElementById("novo-total-pedido");
const mensagemEdicao = document.getElementById("mensagem-edicao");

const enderecoCliente = document.getElementById("endereco-cliente");
const avatarCliente = document.getElementById("avatar-cliente");

// CLIENTE
const cliente = JSON.parse(sessionStorage.getItem("cliente") || "null");

// DADOS
let pedidos = [];
let pedidoSelecionado = null;
let itensEdicao = [];
let produtos = [];
let restauranteIdSelecionado = null;


// FORMATAÇÃO
function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    if (!data) return "Data não informada";

    const dataFormatada = new Date(data);

    if (isNaN(dataFormatada.getTime())) {
        return "Data não informada";
    }

    return dataFormatada.toLocaleString("pt-BR");
}

function formatarStatus(status) {
    const mapa = {
        RECEBIDO: "Pedido recebido",
        CONFIRMADO: "Pedido confirmado",
        PREPARANDO: "Em preparação",
        "EM PREPARO": "Em preparação",
        SAIU_PARA_ENTREGA: "Saiu para entrega",
        ENTREGUE: "Entregue",
        CANCELADO: "Cancelado"
    };

    const chave = (status || "RECEBIDO").toUpperCase();

    return mapa[chave] || chave;
}

function descricaoStatus(status) {
    const mapa = {
        RECEBIDO: "Seu pedido foi recebido com sucesso.",
        CONFIRMADO: "Seu pedido foi confirmado.",
        PREPARANDO: "O restaurante está preparando seu pedido.",
        "EM PREPARO": "O restaurante está preparando seu pedido.",
        SAIU_PARA_ENTREGA: "Seu pedido saiu para entrega.",
        ENTREGUE: "Seu pedido foi entregue.",
        CANCELADO: "Este pedido foi cancelado."
    };

    const chave = (status || "RECEBIDO").toUpperCase();

    return mapa[chave] || "Consulte o status atual do seu pedido.";
}


// IDENTIFICAR RESTAURANTE DE UM PRODUTO
function obterRestauranteId(produto) {
    const restaurante = produto?.restaurante;

    return restaurante?.id
        ?? produto?.restauranteId
        ?? (typeof restaurante === "number" || typeof restaurante === "string"
            ? restaurante
            : null);
}

function obterNomeRestaurante(produto) {
    const nome = produto?.restaurante?.nome
        ?? produto?.restaurante?.nomeRestaurante
        ?? produto?.restaurante?.nomeFantasia
        ?? produto?.nomeRestaurante
        ?? produto?.restauranteNome;

    // Não considera o texto genérico "Restaurante" como nome válido.
    if (typeof nome === "string" && nome.trim() &&
        nome.trim().toLowerCase() !== "restaurante") {
        return nome.trim();
    }

    return null;
}


// BUSCAR NOME DO RESTAURANTE PELA API
async function buscarNomeRestaurante(restauranteId) {

    if (restauranteId == null || restauranteId === "") {
        return "Restaurante não identificado";
    }

    const resposta = await fetch(
        `${API_URL}/restaurantes/${restauranteId}`
    );

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar os dados do restaurante.");
    }

    const restaurante = await resposta.json();

    const nome = restaurante?.nome
        ?? restaurante?.nomeRestaurante
        ?? restaurante?.nomeFantasia
        ?? restaurante?.razaoSocial;

    return typeof nome === "string" && nome.trim()
        ? nome.trim()
        : "Restaurante não identificado";
}


// INICIALIZAÇÃO
if (!cliente || !cliente.id) {

    alert("Você precisa estar logado para visualizar seus pedidos.");
    window.location.href = "login.html";

} else {

    if (enderecoCliente) {
        enderecoCliente.textContent =
            cliente.endereco || "Endereço não cadastrado";
    }

    if (avatarCliente) {
        avatarCliente.textContent =
            cliente.nome ? cliente.nome.charAt(0).toUpperCase() : "?";
    }

    carregarPedidos();
}


// CARREGAR PEDIDOS
async function carregarPedidos() {

    try {

        mensagemPedidos.style.display = "block";
        mensagemPedidos.textContent = "Carregando seus pedidos...";

        const resposta = await fetch(`${API_URL}/pedidos`);

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar os pedidos.");
        }

        const todosPedidos = await resposta.json();

        pedidos = todosPedidos.filter(pedido =>
            Number(pedido.clienteId ?? pedido.cliente?.id) === Number(cliente.id)
        );

        pedidos.sort((a, b) =>
            new Date(b.dataPedido) - new Date(a.dataPedido)
        );

        renderizarPedidos();

    } catch (erro) {

        console.error(erro);

        mensagemPedidos.style.display = "block";
        mensagemPedidos.textContent =
            "Não foi possível carregar seus pedidos.";
    }
}


// CARREGAR CATÁLOGO DE PRODUTOS
async function carregarProdutos() {

    const resposta = await fetch(`${API_URL}/produtos`);

    if (!resposta.ok) {
        throw new Error("Não foi possível carregar os produtos.");
    }

    produtos = await resposta.json();
}


// ENCONTRAR PRODUTO PELO ID
function encontrarProduto(produtoId) {

    return produtos.find(produto =>
        Number(produto.id) === Number(produtoId)
    );
}


// DESCOBRIR RESTAURANTE PELOS ITENS DO PEDIDO
function identificarRestaurantePedido(pedido) {

    if (!pedido.itens || pedido.itens.length === 0) {
        return null;
    }

    const primeiroProduto = encontrarProduto(
        pedido.itens[0].produtoId
    );

    if (!primeiroProduto) {
        return null;
    }

    return obterRestauranteId(primeiroProduto);
}


// RENDERIZAR LISTA DE PEDIDOS
function renderizarPedidos() {

    listaPedidos.innerHTML = "";
    listaPedidos.style.display = "grid";

    if (pedidos.length === 0) {

        mensagemPedidos.style.display = "block";
        mensagemPedidos.textContent =
            "Você ainda não realizou nenhum pedido.";

        return;
    }

    mensagemPedidos.style.display = "none";

    pedidos.forEach(pedido => {

        const card = document.createElement("article");
        card.className = "pedido-item";

        const informacoes = document.createElement("div");
        informacoes.className = "pedido-info";

        const titulo = document.createElement("h3");
        titulo.textContent = `Pedido #${pedido.id}`;

        const data = document.createElement("p");
        data.textContent =
            `Realizado em: ${formatarData(pedido.dataPedido)}`;

        const quantidade = document.createElement("p");
        quantidade.textContent =
            `${pedido.itens?.length || 0} produto(s)`;

        const valor = document.createElement("div");
        valor.className = "pedido-valor";
        valor.textContent = formatarMoeda(pedido.valorTotal);

        informacoes.append(titulo, data, quantidade, valor);

        const acoes = document.createElement("div");
        acoes.className = "pedido-acoes";

        const status = document.createElement("span");
        status.className = "status-badge";
        status.textContent = formatarStatus(pedido.status);

        const botaoDetalhes = document.createElement("button");
        botaoDetalhes.className = "btn-detalhes";
        botaoDetalhes.type = "button";
        botaoDetalhes.textContent = "Ver detalhes";

        botaoDetalhes.addEventListener("click", () => {
            abrirDetalhesPedido(pedido);
        });

        acoes.append(status, botaoDetalhes);
        card.append(informacoes, acoes);

        listaPedidos.appendChild(card);
    });
}


// ABRIR DETALHES
async function abrirDetalhesPedido(pedido) {

    pedidoSelecionado = pedido;

    listaPedidos.style.display = "none";
    mensagemPedidos.style.display = "none";

    detalhesPedido.hidden = false;

    if (editorPedido) {
        editorPedido.hidden = true;
    }

    document.getElementById("detalhe-numero").textContent =
        `Pedido #${pedido.id}`;

    document.getElementById("detalhe-id").textContent =
        `#${pedido.id}`;

    document.getElementById("detalhe-data").textContent =
        formatarData(pedido.dataPedido);

    document.getElementById("detalhe-total").textContent =
        formatarMoeda(pedido.valorTotal);

    const status = formatarStatus(pedido.status);

    document.getElementById("detalhe-status").textContent = status;

    document.getElementById("detalhe-status-descricao").textContent =
        descricaoStatus(pedido.status);

    document.getElementById("entrega-nome").textContent =
        cliente.nome || "Não informado";

    document.getElementById("entrega-endereco").textContent =
        cliente.endereco || "Endereço não cadastrado";

    document.getElementById("entrega-status").textContent = status;


    // IDENTIFICAR O RESTAURANTE
    try {

        await carregarProdutos();

        restauranteIdSelecionado =
            identificarRestaurantePedido(pedido);

        const primeiroProduto = pedido.itens?.length
            ? encontrarProduto(pedido.itens[0].produtoId)
            : null;

        const nomeNoProduto = primeiroProduto
            ? obterNomeRestaurante(primeiroProduto)
            : null;

        if (nomeNoProduto) {

            document.getElementById("detalhe-restaurante").textContent =
                nomeNoProduto;

        } else {

            document.getElementById("detalhe-restaurante").textContent =
                await buscarNomeRestaurante(restauranteIdSelecionado);

        }

    } catch (erro) {

        console.error(erro);

        document.getElementById("detalhe-restaurante").textContent =
            "Não foi possível identificar";
    }


    renderizarProdutosDetalhes(pedido);

    detalhesPedido.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// MOSTRAR ITENS DO PEDIDO
function renderizarProdutosDetalhes(pedido) {

    const lista = document.getElementById("detalhe-produtos");

    lista.innerHTML = "";

    if (!pedido.itens || pedido.itens.length === 0) {

        lista.textContent = "Este pedido não possui itens registrados.";
        return;
    }

    pedido.itens.forEach(item => {

        const linha = document.createElement("div");
        linha.className = "produto-pedido";

        const nome = document.createElement("span");
        nome.textContent = `${item.quantidade}x ${item.nomeProduto}`;

        const preco = document.createElement("span");

        const subtotal = item.subtotal ??
            Number(item.precoUnitario) * Number(item.quantidade);

        preco.textContent = formatarMoeda(subtotal);

        linha.append(nome, preco);
        lista.appendChild(linha);
    });
}


// ABRIR EDITOR
btnEditarPedido?.addEventListener("click", async () => {

    if (!pedidoSelecionado) return;

    const status = (pedidoSelecionado.status || "").toUpperCase();

    if (status === "ENTREGUE" || status === "CANCELADO") {

        mensagemEdicao.textContent =
            "Pedidos entregues ou cancelados não podem ser editados.";

        editorPedido.hidden = false;
        return;
    }

    try {

        mensagemEdicao.textContent = "Carregando produtos...";

        await carregarProdutos();

        restauranteIdSelecionado =
            identificarRestaurantePedido(pedidoSelecionado);

        if (!restauranteIdSelecionado) {

            throw new Error(
                "Não foi possível identificar o restaurante deste pedido."
            );
        }

        itensEdicao = pedidoSelecionado.itens.map(item => ({

            produtoId: item.produtoId,
            nomeProduto: item.nomeProduto,
            quantidade: item.quantidade,
            precoUnitario: Number(item.precoUnitario)

        }));

        carregarProdutosParaAdicionar();

        mensagemEdicao.textContent = "";
        editorPedido.hidden = false;

        renderizarEdicao();

        editorPedido.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (erro) {

        console.error(erro);
        mensagemEdicao.textContent = erro.message;
    }
});


// PRODUTOS DISPONÍVEIS DO MESMO RESTAURANTE
function carregarProdutosParaAdicionar() {

    produtoAdicionar.innerHTML =
        '<option value="">Selecione um produto</option>';

    const produtosDoRestaurante = produtos.filter(produto =>
        String(obterRestauranteId(produto)) ===
        String(restauranteIdSelecionado)
    );

    produtosDoRestaurante.forEach(produto => {

        const option = document.createElement("option");

        option.value = produto.id;
        option.textContent =
            `${produto.nome} - ${formatarMoeda(produto.preco)}`;

        produtoAdicionar.appendChild(option);
    });
}


// RENDERIZAR EDITOR
function renderizarEdicao() {

    listaEdicaoPedido.innerHTML = "";

    if (itensEdicao.length === 0) {

        listaEdicaoPedido.textContent =
            "Adicione pelo menos um produto ao pedido.";
    }

    itensEdicao.forEach((item, indice) => {

        const linha = document.createElement("div");
        linha.className = "produto-pedido";

        const nome = document.createElement("span");
        nome.textContent =
            `${item.nomeProduto} - ${formatarMoeda(item.precoUnitario)}`;

        const controles = document.createElement("div");

        const diminuir = document.createElement("button");
        diminuir.type = "button";
        diminuir.textContent = "−";

        diminuir.addEventListener("click", () => {

            item.quantidade--;

            if (item.quantidade <= 0) {
                itensEdicao.splice(indice, 1);
            }

            renderizarEdicao();
        });

        const quantidade = document.createElement("span");
        quantidade.textContent = item.quantidade;

        const aumentar = document.createElement("button");
        aumentar.type = "button";
        aumentar.textContent = "+";

        aumentar.addEventListener("click", () => {

            item.quantidade++;
            renderizarEdicao();
        });

        const remover = document.createElement("button");
        remover.type = "button";
        remover.textContent = "Remover";

        remover.addEventListener("click", () => {

            itensEdicao.splice(indice, 1);
            renderizarEdicao();
        });

        controles.append(diminuir, quantidade, aumentar, remover);
        linha.append(nome, controles);

        listaEdicaoPedido.appendChild(linha);
    });

    novoTotalPedido.textContent =
        formatarMoeda(calcularNovoTotal());
}


// CALCULAR NOVO TOTAL
function calcularNovoTotal() {

    return itensEdicao.reduce((total, item) => {

        return total +
            Number(item.precoUnitario) * Number(item.quantidade);

    }, 0);
}


// ADICIONAR PRODUTO
btnAdicionarProduto?.addEventListener("click", () => {

    const produtoId = produtoAdicionar.value;

    if (!produtoId) {

        mensagemEdicao.textContent = "Selecione um produto.";
        return;
    }

    const produto = encontrarProduto(produtoId);

    if (!produto) return;

    const existente = itensEdicao.find(item =>
        Number(item.produtoId) === Number(produto.id)
    );

    if (existente) {

        existente.quantidade++;

    } else {

        itensEdicao.push({

            produtoId: produto.id,
            nomeProduto: produto.nome,
            quantidade: 1,
            precoUnitario: Number(produto.preco)

        });
    }

    produtoAdicionar.value = "";
    mensagemEdicao.textContent = "";

    renderizarEdicao();
});


// SALVAR EDIÇÃO
btnSalvarEdicao?.addEventListener("click", async () => {

    if (!pedidoSelecionado) return;

    if (itensEdicao.length === 0) {

        mensagemEdicao.textContent =
            "O pedido precisa ter pelo menos um produto.";

        return;
    }

    if (itensEdicao.some(item => item.quantidade <= 0)) {

        mensagemEdicao.textContent =
            "Todas as quantidades devem ser maiores que zero.";

        return;
    }

    if (!confirm("Deseja salvar as alterações deste pedido?")) {
        return;
    }

    btnSalvarEdicao.disabled = true;
    mensagemEdicao.textContent = "Salvando alterações...";

    try {

        const dadosAtualizados = {

            clienteId: cliente.id,

            itens: itensEdicao.map(item => ({

                produtoId: item.produtoId,
                quantidade: item.quantidade

            }))
        };

        const resposta = await fetch(
            `${API_URL}/pedidos/${pedidoSelecionado.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosAtualizados)
            }
        );

        if (!resposta.ok) {

            const erro = await resposta.text();

            throw new Error(erro || "Não foi possível atualizar o pedido.");
        }

        const idPedidoAtualizado = pedidoSelecionado.id;

        await carregarPedidos();

        const pedidoAtualizado = pedidos.find(pedido =>
            Number(pedido.id) === Number(idPedidoAtualizado)
        );

        if (!pedidoAtualizado) {

            throw new Error("Não foi possível recarregar o pedido atualizado.");
        }

        await abrirDetalhesPedido(pedidoAtualizado);

        alert("Pedido atualizado com sucesso!");

    } catch (erro) {

        console.error(erro);
        mensagemEdicao.textContent = erro.message;

    } finally {

        btnSalvarEdicao.disabled = false;
    }
});


// CANCELAR EDIÇÃO
btnCancelarEdicao?.addEventListener("click", () => {

    editorPedido.hidden = true;
    mensagemEdicao.textContent = "";
});


// EXCLUIR PEDIDO
async function excluirPedido(pedido) {

    if (!confirm(`Deseja realmente excluir o pedido #${pedido.id}?`)) {
        return;
    }

    try {

        const resposta = await fetch(
            `${API_URL}/pedidos/${pedido.id}`,
            {
                method: "DELETE"
            }
        );

        if (!resposta.ok) {

            throw new Error("Não foi possível excluir o pedido.");
        }

        alert("Pedido excluído com sucesso!");

        detalhesPedido.hidden = true;
        pedidoSelecionado = null;

        await carregarPedidos();

    } catch (erro) {

        console.error(erro);
        alert(erro.message);
    }
}

btnExcluirPedido?.addEventListener("click", () => {

    if (pedidoSelecionado) {
        excluirPedido(pedidoSelecionado);
    }
});


// VOLTAR À LISTA
btnVoltarPedidos?.addEventListener("click", () => {

    detalhesPedido.hidden = true;

    if (editorPedido) {
        editorPedido.hidden = true;
    }

    listaPedidos.style.display = "grid";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});