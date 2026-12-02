
const API_URL = "https://chegoapi.onrender.com";

// Elemento HTML onde os restaurantes serão exibidos
const listaRestaurantes = document.getElementById("lista-restaurantes");

// Busca os restaurantes na API
async function carregarRestaurantes() {
    try {
        const resposta = await fetch(`${API_URL}/restaurantes`);

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar os restaurantes.");
        }

        const restaurantes = await resposta.json();

        // Limpa a mensagem de carregamento
        listaRestaurantes.innerHTML = "";

        // Verifica se existem restaurantes cadastrados
        if (restaurantes.length === 0) {
            listaRestaurantes.textContent = "Nenhum restaurante encontrado.";
            return;
        }

        // Cria um card para cada restaurante recebido da API
        restaurantes.forEach(restaurante => {

            const card = document.createElement("a");
            card.className = "card r";

            // Ao clicar, abre a página do restaurante enviando seu ID
            card.href = `restaurante.html?id=${restaurante.id}`;

            // Área da imagem
            const areaImagem = document.createElement("div");
            areaImagem.className = "ph bg-or";

            const imagem = document.createElement("img");
            imagem.className = "cover";
            imagem.alt = restaurante.nome;

            if (restaurante.imagem) {
                imagem.src = restaurante.imagem;
            } else {
                imagem.hidden = true;
            }

            areaImagem.appendChild(imagem);

            // Informações do restaurante
            const informacoes = document.createElement("div");
            informacoes.className = "in";

            const linha = document.createElement("div");
            linha.className = "row";

            const nome = document.createElement("b");
            nome.textContent = restaurante.nome;

            linha.appendChild(nome);

            const descricao = document.createElement("p");
            descricao.className = "mut";
            descricao.textContent = "Confira nosso cardápio!";

            informacoes.appendChild(linha);
            informacoes.appendChild(descricao);

            // Monta o card
            card.appendChild(areaImagem);
            card.appendChild(informacoes);

            // Adiciona o card à página
            listaRestaurantes.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar restaurantes:", erro);

        listaRestaurantes.textContent =
            "Não foi possível carregar os restaurantes. Tente novamente.";
    }
}

// Executa a função quando a página carregar
carregarRestaurantes();

// Atualiza o contador da sacola
function atualizarContadorSacola() {

    const carrinho = JSON.parse(
        sessionStorage.getItem("carrinho")
    ) || [];

    const quantidade = carrinho.reduce(
        (total, produto) =>
            total + Number(produto.quantidade || 0),
        0
    );

    const contador = document.getElementById("contador-sacola");

    if (contador) {
        contador.textContent = quantidade;
    }

}

// Executa ao abrir a Home
atualizarContadorSacola();
