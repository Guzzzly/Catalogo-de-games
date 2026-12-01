// cria as listas com categorias e jogos.
const categorias = ["Terror/Horror", "Ação/Aventura", "Esportes", "RPG"];
const jogos = [];

// cria 7 jogos place holder para cada categoria, sendo os 2 primeiros como destaque.
categorias.forEach((categoria, c) => {
    for (let i = 1; i <= 7; i++) {
        jogos.push({
            id: c * 10 + i,
            nome: `Jogo ${i}`,
            imagem: "",              
            categoria: categoria,
            destaque: i <= 2
        });
    }
});

// variavel para o caminho da tela de detalhe, que será usado na criação dos cards.
const CAMINHO_DETALHE = "../Tela catalogo/index.html";


// função para criar o card de cada jogo, com ou sem imagem no html.
function criarCard(jogo) {
    const capa = jogo.imagem
        ? `<img src="${jogo.imagem}" class="game-card-img" alt="${jogo.nome}">`
        : `<div class="game-card-img placeholder">Capa</div>`;

    return `
        <a class="game-card" href="${CAMINHO_DETALHE}?id=${jogo.id}" data-nome="${jogo.nome.toLowerCase()}">
            ${capa}
            <h3>${jogo.nome}</h3>
        </a>`;
}

// função para criar a seção de cada categoria, com o título e a lista de cards.
function criarSecao(titulo, lista, tag) {
    return `
        <div class="secao">
            <${tag} class="secao-titulo">${titulo}</${tag}>
            <section class="slider">
                <button class="arrow prev" type="button" aria-label="Anterior">&#10094;</button>
                <div class="rail">${lista.map(criarCard).join("")}</div>
                <button class="arrow next" type="button" aria-label="Próximo">&#10095;</button>
            </section>
        </div>`;
}

// cria o html do catálogo, com a seção de destaque e as seções de cada categoria.
const catalogo = document.getElementById("catalogo");

let html = criarSecao("Jogos em destaque", jogos.filter(j => j.destaque), "h2");
html += `<h2 class="grupo-titulo">Jogos por categoria</h2>`;
categorias.forEach(cat => {
    html += criarSecao(cat, jogos.filter(j => j.categoria === cat), "h3");
});
catalogo.innerHTML = html;

// adiciona o evento de clique nas setas para rolar a lista de cards.
catalogo.addEventListener("click", (e) => {
    const seta = e.target.closest(".arrow");
    if (!seta) return;

    const rail = seta.parentElement.querySelector(".rail");
    const direcao = seta.classList.contains("next") ? 1 : -1;
    rail.scrollBy({ left: direcao * rail.clientWidth * 0.8, behavior: "smooth" });
});

// adiciona o evento de input na caixa de pesquisa para filtrar os jogos por nome.
const caixa = document.getElementById("caixatexto");
const semResultados = document.getElementById("sem-resultados");

caixa.addEventListener("input", () => {
    const termo = caixa.value.trim().toLowerCase();
    let totalVisiveis = 0;

    document.querySelectorAll(".game-card").forEach(card => {
        const mostra = card.dataset.nome.includes(termo);
        card.hidden = !mostra;
        if (mostra) totalVisiveis++;
    });

    // esconde seções que ficaram sem nenhum card
    document.querySelectorAll(".secao").forEach(secao => {
        secao.hidden = !secao.querySelector(".game-card:not([hidden])");
    });

    document.querySelector(".grupo-titulo").hidden = termo !== "" &&
        ![...document.querySelectorAll(".secao")].slice(1).some(s => !s.hidden);

    semResultados.hidden = totalVisiveis > 0;
});
