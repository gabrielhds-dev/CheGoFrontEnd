

window.API_URL = "https://chegoapi.onrender.com";

const formularioLogin = document.getElementById("ent");

// Campos do formulário
const campoEmail = formularioLogin.querySelector("input[type='text']");
const campoSenha = formularioLogin.querySelector("input[type='password']");

// Cria uma área para exibir mensagens
const mensagem = document.createElement("p");

mensagem.className = "mut";
mensagem.style.textAlign = "center";
mensagem.style.margin = "12px 0";

formularioLogin.insertBefore(
    mensagem,
    formularioLogin.querySelector("button")
);

// Evento de envio do formulário
formularioLogin.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    const botao = formularioLogin.querySelector("button[type='submit']");

    // Validação
    if (!email || !senha) {
        mensagem.style.color = "red";
        mensagem.textContent = "Preencha o e-mail e a senha.";
        return;
    }

    try {

        botao.disabled = true;
        botao.textContent = "Entrando...";

        mensagem.style.color = "inherit";
        mensagem.textContent = "Verificando seus dados...";

        // Envia os dados para a API
        const resposta = await fetch(`${window.API_URL}/clientes/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                senha: senha
            })

        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.message || dados.mensagem || "E-mail ou senha incorretos."
            );
        }

        // Guarda somente os dados públicos do cliente na sessão
        sessionStorage.setItem("cliente", JSON.stringify(dados));

        mensagem.style.color = "green";
        mensagem.textContent = "Login realizado com sucesso!";

        // Redireciona para a página inicial
        setTimeout(() => {
            window.location.href = "home.html";
        }, 1000);

    } catch (erro) {

        console.error("Erro ao realizar login:", erro);

        mensagem.style.color = "red";
        mensagem.textContent = erro.message;

        botao.disabled = false;
        botao.textContent = "Entrar na CheGo!";

    }

});
