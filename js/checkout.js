
const API_URL = "https://chegoapi.onrender.com";

// ==========================================
// ELEMENTOS DA PÁGINA
// ==========================================

const listaCarrinho = document.getElementById("lista-carrinho");
const tituloItens = document.getElementById("titulo-itens");

const enderecoCabecalho = document.getElementById("endereco-cabecalho");
const enderecoEntrega = document.getElementById("endereco-entrega");
const avatarCliente = document.getElementById("avatar-cliente");

const contadorSacola = document.getElementById("contador-sacola");

const subtotalElemento = document.getElementById("subtotal");
const totalElemento = document.getElementById("total");

const suaParteElemento = document.getElementById("sua-parte");
const valorSuaParteElemento = document.getElementById("valor-sua-parte");

const botaoConfirmar = document.getElementById("btn-confirmar-pedido");
const mensagemCheckout = document.getElementById("mensagem-checkout");

// ==========================================
// DADOS
// ==========================================

let carrinho = JSON.parse(sessionStorage.getItem("carrinho")) || [];

const cliente = JSON.parse(sessionStorage.getItem("cliente"));

// ==========================================
// FORMATAÇÃO
// ==========================================

function formatarMoeda(valor) {

    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}

function escaparHTML(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, caractere => {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];

    });

}

function salvarCarrinho() {

    sessionStorage.setItem("carrinho", JSON.stringify(carrinho));

}

// ==========================================
// DADOS DO CLIENTE
// ==========================================

function carregarCliente() {

    if (!cliente || !cliente.id) {

        alert("Você precisa fazer login para finalizar seu pedido.");

        window.location.href = "login.html";

        return false;

    }

    const nome = cliente.nome || "Cliente";
    const endereco = cliente.endereco || "Endereço não cadastrado";

    enderecoCabecalho.textContent = endereco;
    enderecoEntrega.textContent = endereco;

    avatarCliente.textContent = nome.charAt(0).toUpperCase();

    return true;

}

// ==========================================
// CONTADOR DA SACOLA
// ==========================================

function atualizarContador() {

    const quantidadeTotal = carrinho.reduce((total, produto) => {

        return total + Number(produto.quantidade || 0);

    }, 0);

    contadorSacola.textContent = quantidadeTotal;

}

// ==========================================
// EXIBIR PRODUTOS
// ==========================================

function renderizarCarrinho() {

    listaCarrinho.innerHTML = "";

    if (carrinho.length === 0) {

        listaCarrinho.innerHTML = `
            <p class="mut">
                Sua sacola está vazia.
            </p>
        `;

        tituloItens.textContent = "Nenhum item no pedido";

        botaoConfirmar.disabled = true;

        atualizarContador();
        calcularValores();

        return;

    }

    botaoConfirmar.disabled = false;

    tituloItens.textContent = "Itens do pedido";

    carrinho.forEach(produto => {

        const quantidade = Number(produto.quantidade || 1);
        const preco = Number(produto.preco || 0);

        const imagem = produto.imagem
            ? `
                <img
                    src="${escaparHTML(produto.imagem)}"
                    alt="${escaparHTML(produto.nome)}"
                >
            `
            : "";

        const item = document.createElement("div");

        item.className = "line";

        item.innerHTML = `

            <div class="ph">
                ${imagem}
            </div>

            <div class="gr">

                <b>${escaparHTML(produto.nome)}</b>

                <p>${formatarMoeda(preco)}</p>

                <div class="quantidade">

                    <button
                        type="button"
                        data-acao="diminuir"
                        data-id="${escaparHTML(produto.id)}">
                        −
                    </button>

                    <span>${quantidade}</span>

                    <button
                        type="button"
                        data-acao="aumentar"
                        data-id="${escaparHTML(produto.id)}">
                        +
                    </button>

                </div>

                <button
                    type="button"
                    class="remover"
                    data-acao="remover"
                    data-id="${escaparHTML(produto.id)}">

                    Remover

                </button>

            </div>

            <b>${formatarMoeda(preco * quantidade)}</b>

        `;

        listaCarrinho.appendChild(item);

    });

    atualizarContador();
    calcularValores();

}

// ==========================================
// AUMENTAR, DIMINUIR E REMOVER
// ==========================================

listaCarrinho.addEventListener("click", function(evento) {

    const botao = evento.target.closest("button");

    if (!botao) return;

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;

    const indice = carrinho.findIndex(produto =>
        String(produto.id) === String(id)
    );

    if (indice === -1) return;

    if (acao === "aumentar") {

        carrinho[indice].quantidade++;

    }

    if (acao === "diminuir") {

        carrinho[indice].quantidade--;

        if (carrinho[indice].quantidade <= 0) {

            carrinho.splice(indice, 1);

        }

    }

    if (acao === "remover") {

        carrinho.splice(indice, 1);

    }

    salvarCarrinho();
    renderizarCarrinho();

});

// ==========================================
// DIVIDIR A CONTA
// ==========================================

function atualizarDivisao(total) {

    const divisaoSelecionada =
        document.querySelector('input[name="n"]:checked');

    const quantidadePessoas = divisaoSelecionada
        ? Number(divisaoSelecionada.id.replace("n-", ""))
        : 3;

    const valorIndividual = total / quantidadePessoas;

    valorSuaParteElemento.textContent =
        formatarMoeda(valorIndividual);

    suaParteElemento.textContent =
        formatarMoeda(valorIndividual);

    const participantes =
        document.querySelectorAll("#valores-divisao > div");

    participantes.forEach((participante, indice) => {

        const valor = participante.querySelector("b");

        participante.style.display =
            indice < quantidadePessoas ? "" : "none";

        if (valor) {

            valor.textContent = formatarMoeda(valorIndividual);

        }

    });

}

// ==========================================
// CALCULAR VALORES
// ==========================================

function calcularValores() {

    const subtotal = carrinho.reduce((total, produto) => {

        return total +
            Number(produto.preco || 0) *
            Number(produto.quantidade || 1);

    }, 0);

    // Não existem taxas ou descontos.
    // O total é exatamente o subtotal dos produtos.

    const total = subtotal;

    subtotalElemento.textContent = formatarMoeda(subtotal);

    totalElemento.textContent = formatarMoeda(total);

    atualizarDivisao(total);

    return total;

}

// ==========================================
// ATUALIZAR DIVISÃO
// ==========================================

document.querySelectorAll('input[name="n"]').forEach(divisao => {

    divisao.addEventListener("change", calcularValores);

});

// ==========================================
// FINALIZAR PEDIDO
// ==========================================

botaoConfirmar.addEventListener("click", async function() {

    if (!cliente || !cliente.id) {

        alert("Faça login antes de finalizar o pedido.");

        window.location.href = "login.html";

        return;

    }

    if (carrinho.length === 0) {

        alert("Adicione produtos à sua sacola.");

        return;

    }

    // Verifica se todos os produtos possuem dados válidos.
    const itensValidos = carrinho.every(produto =>
        produto.id &&
        Number(produto.quantidade) > 0
    );

    if (!itensValidos) {

        alert("Existe algum produto inválido na sua sacola.");

        return;

    }

    const total = calcularValores();

    const confirmar = confirm(
        `Confirma seu pedido no valor de ${formatarMoeda(total)}?`
    );

    if (!confirmar) return;

    botaoConfirmar.disabled = true;
    botaoConfirmar.textContent = "Enviando pedido...";

    mensagemCheckout.textContent = "";

    try {

        // ==========================================
        // DADOS ENVIADOS PARA O BACKEND
        // ==========================================

        const pedido = {

            clienteId: cliente.id,

            itens: carrinho.map(produto => ({

                produtoId: produto.id,

                quantidade: Number(produto.quantidade)

            }))

        };

        // ==========================================
        // REQUISIÇÃO POST
        // ==========================================

        const resposta = await fetch(`${API_URL}/pedidos`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(pedido)

        });

        if (!resposta.ok) {

            const erro = await resposta.text();

            throw new Error(
                erro || "Não foi possível registrar o pedido."
            );

        }

        const pedidoCriado = await resposta.json();

        // Guarda os dados do pedido retornados pela API
        sessionStorage.setItem(
            "pedido",
            JSON.stringify(pedidoCriado)
        );

        // Guarda os itens do carrinho para compatibilidade
        // com páginas que ainda utilizem esse armazenamento.
        sessionStorage.setItem(
            "itensPedido",
            JSON.stringify(carrinho)
        );

        // Limpa a sacola
        sessionStorage.removeItem("carrinho");

        alert("Pedido registrado com sucesso!");

        window.location.href = "acompanhar.html";

    } catch (erro) {

        console.error("Erro ao finalizar pedido:", erro);

        mensagemCheckout.textContent =
            erro.message ||
            "Não foi possível finalizar seu pedido. Tente novamente.";

        alert(
            "Erro ao enviar pedido. Verifique sua conexão e tente novamente."
        );

        botaoConfirmar.disabled = false;

        botaoConfirmar.textContent = "Confirmar pedido";

    }

});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

if (carregarCliente()) {

    renderizarCarrinho();

}
