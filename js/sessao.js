
// Recupera os dados do cliente que realizou login
const clienteSalvo = sessionStorage.getItem("cliente");

// Verifica se existe um cliente conectado
if (!clienteSalvo) {

    // Se não existir, volta para a tela de login
    window.location.href = "login.html";

} else {

    try {

        // Converte os dados salvos em objeto JavaScript
        const cliente = JSON.parse(clienteSalvo);

        // Elementos da página
        const enderecoElemento = document.getElementById("endereco-cliente");
        const avatarElemento = document.getElementById("avatar-cliente");

        // Mostra o endereço do cliente
        if (enderecoElemento) {
            enderecoElemento.innerHTML = `
                <b>ENTREGAR EM</b>
                ${cliente.endereco || "Endereço não cadastrado"}
            `;
        }

        // Mostra a primeira letra do nome do cliente
        if (avatarElemento) {
            avatarElemento.textContent = cliente.nome
                ? cliente.nome.charAt(0).toUpperCase()
                : "?";
        }

    } catch (erro) {

        console.error("Erro ao recuperar os dados do cliente:", erro);

        // Remove dados inválidos
        sessionStorage.removeItem("cliente");

        // Retorna para o login
        window.location.href = "login.html";
    }
}
