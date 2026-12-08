
const SUPABASE_URL = "https://amkbperxzyrrbtvpjtnt.supabase.co";
const SUPABASE_KEY = "sb_publishable_IW7TZ4pIBIBgUtky-XOk0w_6O-GvUH7";

const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let eventos = [];

let indiceEventoSelecionado = null;

const listaEventos = document.getElementById("lista-eventos");


async function carregarEventos() {
    listaEventos.innerHTML = "<p>Carregando eventos...</p>";

    const { data, error } = await clienteSupabase
        .from("eventos")
        .select("*")
        .order("data_evento", { ascending: true });

    if (error) {
        console.log("Erro ao carregar eventos:", error.message);
        listaEventos.innerHTML = "<p>Não foi possível carregar os eventos.</p>";
        return;
    }

    eventos = data;

    if (eventos.length === 0) {
        listaEventos.innerHTML = "<p>Nenhum evento disponível no momento.</p>";
        return;
    }

    listaEventos.innerHTML = "";

    eventos.forEach(function(evento, indice) {
        const dataFormatada = new Date(evento.data_evento + "T00:00:00")
            .toLocaleDateString("pt-BR");

        listaEventos.innerHTML += `
            <div class="card-evento">
                <img
                    class="imagem-evento"
                    src="${evento.imagem_url || 'https://placehold.co/600x350?text=Conect+Eventos'}"
                    alt="Imagem do evento ${evento.nome}"
                    onerror="this.src='https://placehold.co/600x350?text=Conect+Eventos'"
                >

                <span class="categoria">${evento.categoria}</span>
                <h3>${evento.nome}</h3>
                <p>Data: ${dataFormatada}</p>
                <p>Local: ${evento.local}</p>
                <p>Vagas: ${evento.vagas_disponiveis}</p>

                <button class="btn-inscrever" onclick="verDetalhes(${indice})">
                    Ver detalhes
                </button>
            </div>
        `;
    });
}


function verDetalhes(indice) {
    indiceEventoSelecionado = indice;
    const evento = eventos[indice];

    const dataFormatada = new Date(evento.data_evento + "T00:00:00")
        .toLocaleDateString("pt-BR");

    document.getElementById("modal-categoria").textContent = evento.categoria;
    document.getElementById("modal-nome").textContent = evento.nome;
    document.getElementById("modal-data").textContent = "Data: " + dataFormatada;
    document.getElementById("modal-local").textContent = "Local: " + evento.local;
    document.getElementById("modal-vagas").textContent =
        "Vagas disponíveis: " + evento.vagas_disponiveis;
    document.getElementById("modal-descricao").textContent = evento.descricao;

    document.getElementById("modal-evento").style.display = "flex";
}

function fecharDetalhes() {
    document.getElementById("modal-evento").style.display = "none";
}



async function inscreverEvento() {
    const nome = document.getElementById("nome-aluno").value.trim();
    const email = document.getElementById("email-aluno").value.trim();

    if (!nome || !email) {
        alert("Preencha seu nome e e-mail.");
        return;
    }

    if (!email.includes("@")) {
        alert("Digite um e-mail válido.");
        return;
    }

    const evento = eventos[indiceEventoSelecionado];

    const { error } = await clienteSupabase.rpc(
        "realizar_inscricao",
        {
            p_nome: nome,
            p_email: email,
            p_evento_id: evento.id
        }
    );

   if (error) {
    console.error("Erro na inscrição:", error);
    alert("Erro: " + error.message);
    return;
}

    alert("Inscrição realizada com sucesso!");

    document.getElementById("nome-aluno").value = "";
    document.getElementById("email-aluno").value = "";

    fecharDetalhes();

    await carregarEventos();
}
carregarEventos();
function abrirLogin() {
    document.getElementById("modal-login").style.display = "flex";
}

function fecharLogin() {
    document.getElementById("modal-login").style.display = "none";
}

function abrirCadastro() {
    document.getElementById("modal-cadastro").style.display = "flex";
}

function fecharCadastro() {
    document.getElementById("modal-cadastro").style.display = "none";
}
async function fazerCadastro() {

    alert("A função de cadastro foi chamada!");
    const nome = document.getElementById("nome-cadastro").value.trim();
    const email = document.getElementById("email-cadastro").value.trim();
    const senha = document.getElementById("senha-cadastro").value;

    if (!nome || !email || !senha) {
        alert("Preencha todos os campos.");
        return;
    }

    if (senha.length < 6) {
        alert("A senha precisa ter pelo menos 6 caracteres.");
        return;
    }

    const { data, error } = await clienteSupabase.auth.signUp({
        email: email,
        password: senha,
        options: {
            data: {
                options: {
                    data: { nome: nome },
                    emailRedirectTo: "https://andersonpajeu-dev.github.io/Conect-Eventos/"
}
            }
        }
    });

    if (error) {
        alert("Erro no cadastro: " + error.message);
        return;
    }

    alert("Cadastro realizado! Verifique seu e-mail, caso seja solicitada confirmação.");

    fecharCadastro();
}
async function fazerLogin() {
    const email = document.getElementById("email-login").value.trim();
    const senha = document.getElementById("senha-login").value;

    if (!email || !senha) {
        alert("Preencha seu e-mail e sua senha.");
        return;
    }

    const { data, error } = await clienteSupabase.auth.signInWithPassword({
        email: email,
        password: senha
    });

    if (error) {
        alert("Erro ao entrar: " + error.message);
        return;
    }

    alert("Login realizado com sucesso!");

    fecharLogin();
    document.getElementById("acoes-visitante").style.display = "none";
    document.getElementById("acoes-aluno").style.display = "flex";
}
async function fazerLogout() {
    const { error } = await clienteSupabase.auth.signOut();

    if (error) {
        alert("Erro ao sair: " + error.message);
        return;
    }

    document.getElementById("acoes-visitante").style.display = "flex";
    document.getElementById("acoes-aluno").style.display = "none";

    alert("Você saiu da sua conta!");
}
async function abrirMinhaConta() {
    const { data, error } = await clienteSupabase.auth.getUser();

    if (error || !data.user) {
        alert("Não foi possível carregar os dados da conta.");
        return;
    }

    const usuario = data.user;

    const nome = usuario.user_metadata.nome || "Nome não informado";

    document.getElementById("conta-nome").textContent = nome;
    document.getElementById("conta-email").textContent = usuario.email;

    document.getElementById("modal-conta").style.display = "flex";
}

function fecharMinhaConta() {
    document.getElementById("modal-conta").style.display = "none";
}

async function abrirMinhasInscricoes() {
    const lista = document.getElementById("lista-minhas-inscricoes");

    lista.innerHTML = "<p>Carregando inscrições...</p>";

    const { data: usuarioData, error: usuarioErro } =
        await clienteSupabase.auth.getUser();

    if (usuarioErro || !usuarioData.user) {
        lista.innerHTML = "<p>Faça login para consultar suas inscrições.</p>";
        return;
    }

    const email = usuarioData.user.email;

    const { data: inscricoes, error } = await clienteSupabase
        .from("inscricoes")
        .select("id, evento_id, status")
        .ilike("email_aluno", email);

    if (error) {
        console.error("Erro ao buscar inscrições:", error);
        lista.innerHTML = "<p>Erro ao carregar inscrições: " + error.message + "</p>";
        return;
    }

    if (!inscricoes || inscricoes.length === 0) {
        lista.innerHTML = "<p>Você ainda não possui inscrições.</p>";
        return;
    }

    lista.innerHTML = "";

    for (const inscricao of inscricoes) {
        const { data: evento, error: eventoErro } = await clienteSupabase
            .from("eventos")
            .select("nome, data_evento, local")
            .eq("id", inscricao.evento_id)
            .single();

        if (eventoErro || !evento) {
            console.error("Erro ao buscar evento:", eventoErro);
            continue;
        }

        const dataFormatada = new Date(evento.data_evento + "T00:00:00")
            .toLocaleDateString("pt-BR");


lista.innerHTML += `
    <div class="card-evento">
        <h3>${evento.nome}</h3>
        <p>Data: ${dataFormatada}</p>
        <p>Local: ${evento.local}</p>
        <p>Status: ${inscricao.status}</p>

        ${
            inscricao.status === "confirmada"
                ? `<button onclick="gerarComprovante(${inscricao.id})">
                    Imprimir comprovante
                   </button>`
                : ""
        }

        ${
            inscricao.status === "confirmada"
                ? `<button onclick="cancelarInscricao(${inscricao.id})">
                    Cancelar inscrição
                   </button>`
                : ""
        }
    </div>
`;


    }

    if (lista.innerHTML === "") {
        lista.innerHTML = "<p>Não foi possível exibir os eventos inscritos.</p>";
    }
}

window.abrirMinhasInscricoes = abrirMinhasInscricoes;

async function cancelarInscricao(id) {
    const confirmar = confirm("Deseja realmente cancelar sua inscrição?");

    if (!confirmar) {
        return;
    }

    const { error } = await clienteSupabase.rpc("cancelar_inscricao", {
        p_inscricao_id: id
    });

    if (error) {
        alert("Erro ao cancelar inscrição: " + error.message);
        return;
    }

    alert("Inscrição cancelada com sucesso!");

    await abrirMinhasInscricoes();
    await carregarEventos();
}

async function gerarComprovante(id) {
    const janela = window.open("", "_blank");

    if (!janela) {
        alert("Permita janelas pop-up para este site no navegador.");
        return;
    }

    janela.document.write("<h2>Gerando comprovante...</h2>");

    const { data: usuarioData, error: usuarioErro } =
        await clienteSupabase.auth.getUser();

    if (usuarioErro || !usuarioData.user) {
        janela.close();
        alert("Faça login para gerar o comprovante.");
        return;
    }

    const email = usuarioData.user.email;

    const { data: inscricao, error } = await clienteSupabase
        .from("inscricoes")
        .select("id, nome_aluno, email_aluno, evento_id, status")
        .eq("id", id)
        .ilike("email_aluno", email)
        .single();

    if (error || !inscricao || inscricao.status !== "confirmada") {
        janela.close();
        alert("Não foi possível gerar o comprovante.");
        return;
    }

    const { data: evento, error: eventoErro } = await clienteSupabase
        .from("eventos")
        .select("nome, data_evento, local")
        .eq("id", inscricao.evento_id)
        .single();

    if (eventoErro || !evento) {
        janela.close();
        alert("Não foi possível carregar os dados do evento.");
        return;
    }

    const escapar = (valor) => String(valor).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);

    const dataFormatada = new Date(evento.data_evento + "T00:00:00")
        .toLocaleDateString("pt-BR");

    janela.document.open();
    janela.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Comprovante de inscrição</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 40px;
                    color: #222;
                }

                .comprovante {
                    max-width: 650px;
                    margin: auto;
                    border: 2px solid #168344;
                    padding: 30px;
                    border-radius: 10px;
                }

                h1 {
                    color: #168344;
                    text-align: center;
                }

                p {
                    margin: 18px 0;
                }

                .status {
                    color: #168344;
                    font-weight: bold;
                }

                button {
                    display: block;
                    margin: 30px auto 0;
                    padding: 12px 25px;
                    background: #168344;
                    color: white;
                    border: none;
                    cursor: pointer;
                    border-radius: 5px;
                }

                @media print {
                    button {
                        display: none;
                    }
                }
            </style>
        </head>
        <body>
            <div class="comprovante">
                <h1>Conect Eventos</h1>
                <h2>Comprovante de inscrição</h2>

                <p><strong>Número da inscrição:</strong> ${inscricao.id}</p>
                <p><strong>Aluno:</strong> ${escapar(inscricao.nome_aluno)}</p>
                <p><strong>E-mail:</strong> ${escapar(inscricao.email_aluno)}</p>
                <p><strong>Evento:</strong> ${escapar(evento.nome)}</p>
                <p><strong>Data:</strong> ${dataFormatada}</p>
                <p><strong>Local:</strong> ${escapar(evento.local)}</p>

                <p class="status">INSCRIÇÃO CONFIRMADA</p>

                <button onclick="window.print()">
                    Imprimir comprovante
                </button>
            </div>
        </body>
        </html>
    `);
    janela.document.close();
}
window.gerarComprovante = gerarComprovante;

function atualizarBotoesConta(session) {
    const visitante = document.getElementById("acoes-visitante");
    const aluno = document.getElementById("acoes-aluno");

    if (session) {
        visitante.style.display = "none";
        aluno.style.display = "flex";
    } else {
        visitante.style.display = "flex";
        aluno.style.display = "none";
    }
}

clienteSupabase.auth.onAuthStateChange((evento, session) => {
    atualizarBotoesConta(session);
});