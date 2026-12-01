
const API_URL = "https://chegoapi.onrender.com";

const formularioCadastro = document.getElementById("cad");

formularioCadastro.addEventListener("submit", async function (event) {

    event.preventDefault();

    const nome = document.getElementById("cad-nome").value.trim();
    const email = document.getElementById("cad-email").value.trim();
    const endereco = document.getElementById("cad-endereco").value.trim();
    const senha = document.getElementById("cad-senha").value;

    const mensagem = document.getElementById("cad-mensagem");

    const botao = formularioCadastro.querySelector("button[type='submit']");

    // Validação dos campos

    if (!nome || !email || !endereco || !senha) {
        mensagem.textContent = "Preencha todos os campos.";
        return;
    }

    if (senha.length < 6) {
        mensagem.textContent = "A senha precisa ter pelo menos 6 caracteres.";
        return;
    }

    // Dados que serão enviados para a API

    const cliente = {
        nome: nome,
        email: email,
        endereco: endereco,
        senha: senha
    };

    try {

        botao.disabled = true;
        botao.textContent = "Cadastrando...";

        mensagem.style.color = "inherit";
        mensagem.textContent = "Enviando seus dados...";

        // Requisição POST

        const resposta = await fetch(`${API_URL}/clientes`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(cliente)

        });

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        // Resposta da API

        const clienteCadastrado = await resposta.json();

        console.log("Cliente cadastrado:", clienteCadastrado);

        mensagem.style.color = "green";
        mensagem.textContent = "Cadastro realizado com sucesso!";

        // Redirecionamento

        setTimeout(() => {
            window.location.href = "home.html";
        }, 1500);

    } catch (erro) {

        console.error("Erro ao cadastrar cliente:", erro);

        mensagem.style.color = "red";

        mensagem.textContent =
            "Não foi possível realizar o cadastro. Tente novamente.";

        botao.disabled = false;
        botao.textContent = "Criar minha conta";

    }

});
