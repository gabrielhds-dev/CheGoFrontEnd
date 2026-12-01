
const API_URL = "https://chegoapi.onrender.com";

// Recupera os dados do cliente conectado
const clienteSalvo = sessionStorage.getItem("cliente");

if (!clienteSalvo) {

    window.location.href = "login.html";

} else {

    try {

        let cliente = JSON.parse(clienteSalvo);

        // Elementos da página
        const visualizacao = document.getElementById("visualizacao-conta");
        const formularioEdicao = document.getElementById("formulario-edicao");
        const formulario = document.getElementById("form-editar-conta");
        const mensagem = document.getElementById("mensagem-conta");

        const nome = document.getElementById("conta-nome");
        const email = document.getElementById("conta-email");
        const endereco = document.getElementById("conta-endereco");
        const avatar = document.getElementById("conta-avatar");

        const campoNome = document.getElementById("editar-nome");
        const campoEmail = document.getElementById("editar-email");
        const campoEndereco = document.getElementById("editar-endereco");
        const campoSenha = document.getElementById("editar-senha");

        const botaoEditar = document.getElementById("btn-editar");
        const botaoCancelar = document.getElementById("btn-cancelar");
        const botaoSair = document.getElementById("btn-sair");
        const botaoExcluir = document.getElementById("btn-excluir");
        const botaoSalvar = document.getElementById("btn-salvar");

        // Preenche os dados do cliente
        function atualizarTela() {

            nome.textContent = cliente.nome || "Não informado";
            email.textContent = cliente.email || "Não informado";
            endereco.textContent = cliente.endereco || "Não informado";

            avatar.textContent = cliente.nome
                ? cliente.nome.charAt(0).toUpperCase()
                : "?";

        }

        atualizarTela();

        // Abre o formulário de edição
        botaoEditar.addEventListener("click", function () {

            campoNome.value = cliente.nome || "";
            campoEmail.value = cliente.email || "";
            campoEndereco.value = cliente.endereco || "";
            campoSenha.value = "";

            visualizacao.classList.add("oculto");
            formularioEdicao.classList.remove("oculto");

            mensagem.textContent = "";

        });

        // Cancela a edição
        botaoCancelar.addEventListener("click", function () {

            formularioEdicao.classList.add("oculto");
            visualizacao.classList.remove("oculto");

            mensagem.textContent = "";

        });

        // Salva as alterações
        formulario.addEventListener("submit", async function (event) {

            event.preventDefault();

            const novoNome = campoNome.value.trim();
            const novoEndereco = campoEndereco.value.trim();
            const novaSenha = campoSenha.value;

            if (!novoNome || !novoEndereco) {
                mensagem.style.color = "red";
                mensagem.textContent = "Preencha o nome e o endereço.";
                return;
            }

            if (novaSenha && novaSenha.length < 6) {
                mensagem.style.color = "red";
                mensagem.textContent = "A senha precisa ter pelo menos 6 caracteres.";
                return;
            }

            try {

                botaoSalvar.disabled = true;
                botaoSalvar.textContent = "Salvando...";

                const resposta = await fetch(`${API_URL}/clientes/${cliente.id}`, {

                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        nome: novoNome,
                        email: cliente.email,
                        endereco: novoEndereco,
                        senha: novaSenha
                    })

                });

                if (!resposta.ok) {
                    throw new Error("Não foi possível atualizar seus dados.");
                }

                // Atualiza os dados locais do cliente
                cliente.nome = novoNome;
                cliente.endereco = novoEndereco;

                sessionStorage.setItem("cliente", JSON.stringify(cliente));

                atualizarTela();

                formularioEdicao.classList.add("oculto");
                visualizacao.classList.remove("oculto");

                mensagem.style.color = "green";
                mensagem.textContent = "Dados atualizados com sucesso!";

            } catch (erro) {

                console.error("Erro ao atualizar conta:", erro);

                mensagem.style.color = "red";
                mensagem.textContent = erro.message;

            } finally {

                botaoSalvar.disabled = false;
                botaoSalvar.textContent = "Salvar alterações";

            }

        });

        // Sai da conta
        botaoSair.addEventListener("click", function () {

            sessionStorage.removeItem("cliente");

            window.location.href = "login.html";

        });

        // Exclui a conta
        botaoExcluir.addEventListener("click", async function () {

            const confirmar = confirm(
                "Tem certeza que deseja excluir sua conta? Essa ação não poderá ser desfeita."
            );

            if (!confirmar) {
                return;
            }

            try {

                botaoExcluir.disabled = true;
                botaoExcluir.textContent = "Excluindo...";

                const resposta = await fetch(`${API_URL}/clientes/${cliente.id}`, {

                    method: "DELETE"

                });

                if (!resposta.ok) {
                    throw new Error("Não foi possível excluir sua conta.");
                }

                sessionStorage.removeItem("cliente");

                alert("Sua conta foi excluída com sucesso!");

                window.location.href = "login.html";

            } catch (erro) {

                console.error("Erro ao excluir conta:", erro);

                mensagem.style.color = "red";
                mensagem.textContent = erro.message;

                botaoExcluir.disabled = false;
                botaoExcluir.textContent = "Excluir minha conta";

            }

        });

    } catch (erro) {

        console.error("Erro ao carregar os dados da conta:", erro);

        sessionStorage.removeItem("cliente");

        window.location.href = "login.html";

    }

}
