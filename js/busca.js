
const API_URL = "https://chegoapi.onrender.com";

// Elementos HTML
const campoBusca = document.getElementById("campo-busca");
const resultadosBusca = document.getElementById("resultados-busca");

let restaurantes = [];
let produtos = [];

// Carrega os dados da API
async function carregarDadosBusca() {

    try {

        const [respostaRestaurantes, respostaProdutos] =
            await Promise.all([
                fetch(`${API_URL}/restaurantes`),
                fetch(`${API_URL}/produtos`)
            ]);

        if (!respostaRestaurantes.ok || !respostaProdutos.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        restaurantes = await respostaRestaurantes.json();
        produtos = await respostaProdutos.json();

    } catch (erro) {

        console.error("Erro ao carregar dados da busca:", erro);

    }

}

// Pesquisa
function pesquisar() {

    const termo = campoBusca.value.trim().toLowerCase();

    resultadosBusca.innerHTML = "";

    if (termo.length === 0) {
        resultadosBusca.style.display = "none";
        return;
    }

    const restaurantesEncontrados = restaurantes.filter(restaurante =>
        restaurante.nome?.toLowerCase().includes(termo)
    );

    const produtosEncontrados = produtos.filter(produto =>
        produto.nome?.toLowerCase().includes(termo)
    );

    if (
        restaurantesEncontrados.length === 0 &&
        produtosEncontrados.length === 0
    ) {

        resultadosBusca.innerHTML = `
            <div class="mensagem-busca">
                Nenhum resultado encontrado.
            </div>
        `;

        resultadosBusca.style.display = "block";
        return;

    }

    // Resultados de restaurantes
    restaurantesEncontrados.forEach(restaurante => {

        const item = document.createElement("a");

        item.className = "resultado-item";
        item.href = `restaurante.html?id=${restaurante.id}`;

        const imagem = document.createElement("img");

        imagem.className = "resultado-imagem";
        imagem.alt = restaurante.nome;
        imagem.src = restaurante.imagem || "";

        const informacoes = document.createElement("div");

        informacoes.className = "resultado-info";

        informacoes.innerHTML = `
            <span class="resultado-tipo">Restaurante</span>
            <b></b>
        `;

        informacoes.querySelector("b").textContent = restaurante.nome;

        item.appendChild(imagem);
        item.appendChild(informacoes);

        resultadosBusca.appendChild(item);

    });

    // Resultados de produtos
    produtosEncontrados.forEach(produto => {

        const item = document.createElement("a");

        item.className = "resultado-item";

        // Destino provisório: depende dos campos do seu DTO.
        // Será ajustado conforme a estrutura de ProdutoResponseDTO.

        item.href = `#`;

        const imagem = document.createElement("img");

        imagem.className = "resultado-imagem";
        imagem.alt = produto.nome;
        imagem.src = produto.imagem || "";

        const informacoes = document.createElement("div");

        informacoes.className = "resultado-info";

        informacoes.innerHTML = `
            <span class="resultado-tipo">Produto</span>
            <b></b>
        `;

        informacoes.querySelector("b").textContent = produto.nome;

        item.appendChild(imagem);
        item.appendChild(informacoes);

        resultadosBusca.appendChild(item);

    });

    resultadosBusca.style.display = "block";

}

// Pesquisa enquanto digita
campoBusca.addEventListener("input", pesquisar);

// Fecha a caixa ao clicar fora
document.addEventListener("click", function(event) {

    if (!event.target.closest(".busca-container")) {
        resultadosBusca.style.display = "none";
    }

});

// Carrega os dados ao abrir a página
carregarDadosBusca();
