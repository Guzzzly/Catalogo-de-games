// esse script é pra página de detalhe expecifica de cada jogo
// pega o id da url (?id=5) busca o jogo em /api/jogos/5 e preenche a página

const id = new URLSearchParams(window.location.search).get("id");

// funções uteis
function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

const temValor = (v) => v !== null && v !== undefined && v !== "";

// preenche o campo com textContent e esconde o item da ficha se vier vazio
function preencher(idElemento, valor) {
    const el = document.getElementById(idElemento);
    el.textContent = temValor(valor) ? valor : "";
    const item = el.closest("[data-campo]");
    if (item) item.hidden = !temValor(valor);
}

// o postgres manda o numeric como texto ("349.90") então converte pra número antes de formatar
function formatarPreco(valor) {
    const numero = Number(valor);
    if (numero === 0) return "Grátis";
    return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarData(valor) {
    const data = new Date(valor);
    if (isNaN(data)) return "";
    return data.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function mostrarErro(mensagem) {
    document.title = "Jogo não encontrado | Gatálogo";
    document.getElementById("jogo").innerHTML = `
        <section class="bloco">
            <h2>${esc(mensagem)}</h2>
            <p><a href="/home/index.html">Voltar para a página inicial</a></p>
        </section>`;
}

// monta a página
function montarCapa(jogo) {
    const capa = document.getElementById("capa");
    if (jogo.capa) {
        capa.classList.add("com-imagem");
        capa.innerHTML = `<img src="${esc(jogo.capa)}" alt="Capa de ${esc(jogo.nome)}">`;
    } else {
        capa.textContent = "Sem capa";
    }
}

function montarNota(jogo) {
    const nota = document.getElementById("nota");
    if (temValor(jogo.nota)) {
        const valor = Number(jogo.nota).toFixed(1).replace(".", ",");
        nota.innerHTML = `
            <span class="nota-valor">${valor}</span>
            <span class="nota-texto">Nota dos usuários</span>`;
    } else {
        nota.innerHTML = `<span class="nota-texto">Sem avaliações ainda</span>`;
    }
}

function montarScreenshots(jogo) {
    const bloco = document.getElementById("bloco-screenshots");
    const lista = Array.isArray(jogo.screenshots) ? jogo.screenshots : [];

    bloco.hidden = lista.length === 0;
    document.getElementById("galeria").innerHTML = lista.map((url, i) => `
        <div class="shot com-imagem ${i === 0 ? "shot-principal" : ""}">
            <img src="${esc(url)}" alt="Screenshot ${i + 1} de ${esc(jogo.nome)}" loading="lazy">
        </div>`).join("");
}

function montarPagina(jogo) {
    document.title = `${jogo.nome} | Gatálogo`;

    document.getElementById("nome").textContent = jogo.nome;
    document.getElementById("subtitulo").textContent = jogo.subtitulo ?? "";

    preencher("lancamento", temValor(jogo.data_lancamento) ? formatarData(jogo.data_lancamento) : "");
    preencher("desenvolvedora", jogo.desenvolvedora);
    preencher("publisher", jogo.publisher);
    preencher("genero", jogo.genero);
    preencher("plataformas", Array.isArray(jogo.plataformas) ? jogo.plataformas.join(", ") : jogo.plataformas);

    document.getElementById("preco").innerHTML =
        `<span class="preco-valor">${esc(formatarPreco(jogo.valor))}</span>`;

    document.getElementById("descricao").textContent = jogo.descricao ?? "";

    montarCapa(jogo);
    montarNota(jogo);
    montarScreenshots(jogo);
}

// se a imagem não carregar troca por um aviso em vez de ficar o ícone de imagem quebrada
document.addEventListener("error", (e) => {
    if (e.target.tagName !== "IMG" || !e.target.closest("#jogo")) return;
    const aviso = document.createElement("span");
    aviso.textContent = "Imagem indisponível";
    e.target.replaceWith(aviso);
}, true);

// busca o jogo na api
async function carregarJogo() {
    if (!id) {
        mostrarErro("Nenhum jogo foi selecionado");
        return;
    }

    try {
        const resposta = await fetch(`/api/jogos/${encodeURIComponent(id)}`);

        if (resposta.status === 404 || resposta.status === 400) {
            mostrarErro("Jogo não encontrado");
            return;
        }
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

        montarPagina(await resposta.json());
    } catch (erro) {
        console.error("Falha ao carregar o jogo:", erro);
        mostrarErro("Não foi possível carregar o jogo");
    }
}

carregarJogo();