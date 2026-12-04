//página inicial
//busca os jogos na api e monta as seções com os sliders

const CAMINHO_DETALHE = "/catalogo/index.html"; //página dedicada do jogo
const QTD_DESTAQUES = 6;

const catalogo = document.getElementById("catalogo");
const caixa = document.getElementById("caixatexto");
const semResultados = document.getElementById("sem-resultados");

//troca os caracteres especiais do texto que vem do banco porque a área admin vai cadastrar texto livre
function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

//monta os cards e as seções
function criarCard(jogo) {
    const capa = jogo.capa
        ? `<img src="${esc(jogo.capa)}" class="game-card-img" alt="${esc(jogo.nome)}" loading="lazy">`
        : `<div class="game-card-img placeholder">Capa</div>`;

    return `
        <a class="game-card" href="${CAMINHO_DETALHE}?id=${encodeURIComponent(jogo.id)}" data-nome="${esc(String(jogo.nome).toLowerCase())}">
            ${capa}
            <h3>${esc(jogo.nome)}</h3>
        </a>`;
}

function criarSecao(titulo, lista, tag, classeExtra) {
    return `
        <div class="secao ${classeExtra}">
            <${tag} class="secao-titulo">${esc(titulo)}</${tag}>
            <section class="slider">
                <button class="arrow prev" type="button" aria-label="Anterior">&#10094;</button>
                <div class="rail">${lista.map(criarCard).join("")}</div>
                <button class="arrow next" type="button" aria-label="Próximo">&#10095;</button>
            </section>
        </div>`;
}

function montarCatalogo(jogos) {
    if (jogos.length === 0) {
        catalogo.innerHTML = `<p class="aviso">Nenhum jogo cadastrado ainda.</p>`;
        return;
    }

    //os destaques são os jogos com maior nota e quem não tem nota fica por último
    const destaques = [...jogos]
        .sort((a, b) => (Number(b.nota) || 0) - (Number(a.nota) || 0))
        .slice(0, QTD_DESTAQUES);

    //as categorias vem dos dados do banco então gênero novo cria seção nova
    const categorias = [...new Set(jogos.map(j => j.genero))];

    let html = criarSecao("Jogos em destaque", destaques, "h2", "secao-destaque");
    html += `<h2 class="grupo-titulo">Jogos por categoria</h2>`;
    categorias.forEach(cat => {
        const lista = jogos.filter(j => j.genero === cat);
        html += criarSecao(cat, lista, "h3", "secao-categoria");
    });

    catalogo.innerHTML = html;
}

//pega os jogos da api
async function iniciar() {
    catalogo.innerHTML = `<p class="aviso">Carregando jogos...</p>`;

    try {
        const resposta = await fetch("/api/jogos");
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        montarCatalogo(await resposta.json());
    } catch (erro) {
        console.error("Falha ao carregar os jogos:", erro);
        catalogo.innerHTML = `<p class="aviso">Não foi possível carregar os jogos. Tente novamente em instantes.</p>`;
    }
}

//setas do slider
catalogo.addEventListener("click", (e) => {
    const seta = e.target.closest(".arrow");
    if (!seta) return;

    const rail = seta.parentElement.querySelector(".rail");
    const direcao = seta.classList.contains("next") ? 1 : -1;
    rail.scrollBy({ left: direcao * rail.clientWidth * 0.8, behavior: "smooth" });
});

//se a capa não carregar troca por um quadrado escrito capa
//o evento error não sobe pro elemento pai por isso o true no final
catalogo.addEventListener("error", (e) => {
    if (e.target.tagName !== "IMG") return;
    const aviso = document.createElement("div");
    aviso.className = "game-card-img placeholder";
    aviso.textContent = "Capa";
    e.target.replaceWith(aviso);
}, true);

//busca pelo nome
caixa.addEventListener("input", () => {
    const termo = caixa.value.trim().toLowerCase();
    let totalVisiveis = 0;

    document.querySelectorAll(".game-card").forEach(card => {
        const mostra = card.dataset.nome.includes(termo);
        card.hidden = !mostra;
        if (mostra) totalVisiveis++;
    });

    //esconde as seções que ficaram vazias
    document.querySelectorAll(".secao").forEach(secao => {
        secao.hidden = !secao.querySelector(".game-card:not([hidden])");
    });

    //se não sobrou nenhuma categoria esconde o título jogos por categoria
    const titulo = document.querySelector(".grupo-titulo");
    if (titulo) {
        titulo.hidden = ![...document.querySelectorAll(".secao-categoria")].some(s => !s.hidden);
    }

    semResultados.hidden = totalVisiveis > 0;
});

//login do administrador
const CAMINHO_ADMIN = "/admin/Index.html";

const btnAcesso = document.getElementById("acess");
const modal = document.getElementById("modal-login");
const formLogin = document.getElementById("form-login");
const campoEmail = document.getElementById("login-email");
const campoSenha = document.getElementById("login-senha");
const msgLogin = document.getElementById("msg-login");
const btnLogin = document.getElementById("btn-login");

let logado = false;

function marcarLogado() {
    logado = true;
    btnAcesso.textContent = "Acesso";
}

function abrirModal() {
    msgLogin.textContent = "";
    modal.hidden = false;
    campoEmail.focus();
}

function fecharModal() {
    modal.hidden = true;
    formLogin.reset();
    msgLogin.textContent = "";
}

//se já tem sessão de admin aberta o botão já nasce como "Acesso"
async function verificarSessao() {
    try {
        const resposta = await fetch("/api/auth/me");
        if (resposta.ok) marcarLogado();
    } catch (erro) {
        console.error("Não deu pra verificar o login:", erro);
    }
}

btnAcesso.addEventListener("click", () => {
    if (logado) {
        window.location.href = CAMINHO_ADMIN;
    } else {
        abrirModal();
    }
});

document.getElementById("modal-fechar").addEventListener("click", fecharModal);

//clicar fora da caixa ou apertar esc também fecha
modal.addEventListener("click", (e) => {
    if (e.target === modal) fecharModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) fecharModal();
});

formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;
    if (!email || !senha) {
        msgLogin.textContent = "Informe o email e a senha.";
        return;
    }

    btnLogin.disabled = true;
    msgLogin.textContent = "";

    try {
        const resposta = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) throw new Error(dados.erro || `Erro ${resposta.status}`);

        marcarLogado();
        fecharModal();
    } catch (erro) {
        msgLogin.textContent = erro.message;
    } finally {
        btnLogin.disabled = false;
    }
});

verificarSessao();
iniciar();