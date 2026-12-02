// ===== PÁGINA INICIAL =====
// Busca os jogos na API (/api/jogos) e monta as seções de slider.

const CAMINHO_DETALHE = "/catalogo/index.html"; // página de detalhe do jogo
const QTD_DESTAQUES = 6;

const catalogo = document.getElementById("catalogo");
const caixa = document.getElementById("caixatexto");
const semResultados = document.getElementById("sem-resultados");

// Protege contra HTML vindo do banco (a área admin vai cadastrar textos livres).
function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ===== CRIAÇÃO DOS CARDS E SEÇÕES =====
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

    // Os destaques são os jogos mais bem avaliados (jogo sem nota fica por último).
    const destaques = [...jogos]
        .sort((a, b) => (Number(b.nota) || 0) - (Number(a.nota) || 0))
        .slice(0, QTD_DESTAQUES);

    // As categorias vêm dos próprios dados: novo gênero no banco = nova seção.
    const categorias = [...new Set(jogos.map(j => j.genero))];

    let html = criarSecao("Jogos em destaque", destaques, "h2", "secao-destaque");
    html += `<h2 class="grupo-titulo">Jogos por categoria</h2>`;
    categorias.forEach(cat => {
        const lista = jogos.filter(j => j.genero === cat);
        html += criarSecao(cat, lista, "h3", "secao-categoria");
    });

    catalogo.innerHTML = html;
}

// ===== CARREGAR DA API =====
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

// ===== SETAS =====
catalogo.addEventListener("click", (e) => {
    const seta = e.target.closest(".arrow");
    if (!seta) return;

    const rail = seta.parentElement.querySelector(".rail");
    const direcao = seta.classList.contains("next") ? 1 : -1;
    rail.scrollBy({ left: direcao * rail.clientWidth * 0.8, behavior: "smooth" });
});

// ===== CAPA QUE NÃO CARREGA =====
// (o evento "error" não "borbulha", por isso o true no final)
catalogo.addEventListener("error", (e) => {
    if (e.target.tagName !== "IMG") return;
    const aviso = document.createElement("div");
    aviso.className = "game-card-img placeholder";
    aviso.textContent = "Capa";
    e.target.replaceWith(aviso);
}, true);

// ===== BUSCA =====
caixa.addEventListener("input", () => {
    const termo = caixa.value.trim().toLowerCase();
    let totalVisiveis = 0;

    document.querySelectorAll(".game-card").forEach(card => {
        const mostra = card.dataset.nome.includes(termo);
        card.hidden = !mostra;
        if (mostra) totalVisiveis++;
    });

    // esconde as seções que ficaram sem nenhum card
    document.querySelectorAll(".secao").forEach(secao => {
        secao.hidden = !secao.querySelector(".game-card:not([hidden])");
    });

    // o título "Jogos por categoria" some se nenhuma categoria sobrou
    const titulo = document.querySelector(".grupo-titulo");
    if (titulo) {
        titulo.hidden = ![...document.querySelectorAll(".secao-categoria")].some(s => !s.hidden);
    }

    semResultados.hidden = totalVisiveis > 0;
});

iniciar();