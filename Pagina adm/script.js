// painel admin
// aqui o admin cadastra altera, ativa, desativa e remove jogos usando a api

const GENEROS_PADRAO = ["Ação/Aventura", "Terror/Horror", "Esportes", "RPG", "FPS"];

const form = document.getElementById("form-jogo");
const lista = document.getElementById("lista");
const msg = document.getElementById("msg");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");
const tituloForm = document.getElementById("titulo-form");
const busca = document.getElementById("busca");
const filtroStatus = document.getElementById("filtro-status");

let jogos = []; // todos os jogos que vieram do banco
let editandoId = null; // id do jogo que está sendo editado (null = cadastrando)

//troca os caracteres especiais pra não quebrar o html
function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function mostrar(texto, tipo) {
    msg.textContent = texto;
    msg.className = "msg " + (tipo || "");
}

//o postgres manda valor e nota como texto então converte antes de usar
function formatarPreco(valor) {
    const numero = Number(valor);
    if (numero === 0) return "Grátis";
    return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

//função que fala com a api e já trata os erros
async function chamar(url, metodo, corpo) {
    const opcoes = { method: metodo || "GET" };
    if (corpo !== undefined) {
        opcoes.headers = { "Content-Type": "application/json" };
        opcoes.body = JSON.stringify(corpo);
    }

    const resposta = await fetch(url, opcoes);
    if (resposta.status === 204) return null;

    //sessão expirou ou foi derrubada: volta pra home
    if (resposta.status === 401) {
        window.location.href = "/home/index.html";
        throw new Error("Sessão expirada");
    }

    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(dados.erro || `Erro ${resposta.status}`);
    return dados;
}

//carregar e desenhar
async function carregar() {
    try {
        jogos = await chamar("/api/admin/jogos");
        atualizar();
    } catch (erro) {
        console.error(erro);
        lista.innerHTML = `<li class="vazio">Não foi possível carregar os jogos. O servidor está rodando?</li>`;
    }
}

function atualizar() {
    atualizarDashboard();
    atualizarGeneros();
    desenharLista();
}

function atualizarDashboard() {
    const ativos = jogos.filter(j => j.ativo).length;
    document.getElementById("total").textContent = jogos.length;
    document.getElementById("ativos").textContent = ativos;
    document.getElementById("inativos").textContent = jogos.length - ativos;
}

//sugestões de gênero no formulário, o gênero vira seção na página inicial então tem que ser igual
function atualizarGeneros() {
    const generos = [...new Set([...GENEROS_PADRAO, ...jogos.map(j => j.genero)])];
    document.getElementById("lista-generos").innerHTML =
        generos.map(g => `<option value="${esc(g)}"></option>`).join("");
}

function desenharItem(jogo) {
    const capa = jogo.capa
        ? `<div class="mini-capa com-imagem"><img src="${esc(jogo.capa)}" alt="" loading="lazy"></div>`
        : `<div class="mini-capa">sem capa</div>`;

    const nota = jogo.nota !== null && jogo.nota !== undefined
        ? `Nota ${Number(jogo.nota).toFixed(1).replace(".", ",")}`
        : "Sem nota";

    return `
        <li class="item ${jogo.ativo ? "" : "fora-do-ar"}">
            ${capa}
            <div class="item-info">
                <strong>${esc(jogo.nome)}</strong>
                <span class="item-meta">${esc(jogo.genero)} · ${esc(formatarPreco(jogo.valor))} · ${nota}</span>
            </div>
            <span class="status ${jogo.ativo ? "ativo" : "inativo"}">${jogo.ativo ? "Ativo" : "Inativo"}</span>
            <div class="acoes">
                <button type="button" class="botao pequeno" data-acao="editar" data-id="${jogo.id}">Editar</button>
                <button type="button" class="botao pequeno" data-acao="alternar" data-id="${jogo.id}">${jogo.ativo ? "Desativar" : "Ativar"}</button>
                <button type="button" class="botao pequeno perigo" data-acao="excluir" data-id="${jogo.id}">Excluir</button>
            </div>
        </li>`;
}

function desenharLista() {
    const termo = busca.value.trim().toLowerCase();
    const status = filtroStatus.value;

    const filtrados = jogos.filter(j => {
        if (status === "ativos" && !j.ativo) return false;
        if (status === "inativos" && j.ativo) return false;
        return j.nome.toLowerCase().includes(termo);
    });

    if (filtrados.length === 0) {
        lista.innerHTML = `<li class="vazio">${jogos.length === 0 ? "Nenhum jogo cadastrado ainda." : "Nenhum jogo encontrado."}</li>`;
        return;
    }

    lista.innerHTML = filtrados.map(desenharItem).join("");
}

busca.addEventListener("input", desenharLista);
filtroStatus.addEventListener("change", desenharLista);

//capa quebrada vira o quadrado "sem capa"
lista.addEventListener("error", (e) => {
    if (e.target.tagName !== "IMG") return;
    const wrap = e.target.parentElement;
    wrap.classList.remove("com-imagem");
    wrap.textContent = "sem capa";
}, true);

//formulário
function lerFormulario() {
    return {
        nome: form.elements.nome.value.trim(),
        genero: form.elements.genero.value.trim(),
        subtitulo: form.elements.subtitulo.value.trim(),
        valor: form.elements.valor.value === "" ? 0 : Number(form.elements.valor.value),
        nota: form.elements.nota.value === "" ? null : Number(form.elements.nota.value),
        desenvolvedora: form.elements.desenvolvedora.value.trim(),
        publisher: form.elements.publisher.value.trim(),
        plataformas: form.elements.plataformas.value.split(",").map(p => p.trim()).filter(Boolean),
        capa: form.elements.capa.value.trim(),
        screenshots: form.elements.screenshots.value.split("\n").map(s => s.trim()).filter(Boolean),
        descricao: form.elements.descricao.value.trim(),
        ativo: form.elements.ativo.checked
    };
}

function preencherFormulario(jogo) {
    form.elements.nome.value = jogo.nome ?? "";
    form.elements.genero.value = jogo.genero ?? "";
    form.elements.subtitulo.value = jogo.subtitulo ?? "";
    form.elements.valor.value = jogo.valor ?? "";
    form.elements.nota.value = jogo.nota ?? "";
    form.elements.desenvolvedora.value = jogo.desenvolvedora ?? "";
    form.elements.publisher.value = jogo.publisher ?? "";
    form.elements.plataformas.value = (jogo.plataformas || []).join(", ");
    form.elements.capa.value = jogo.capa ?? "";
    form.elements.screenshots.value = (jogo.screenshots || []).join("\n");
    form.elements.descricao.value = jogo.descricao ?? "";
    form.elements.ativo.checked = jogo.ativo;
}

function modoCadastro() {
    editandoId = null;
    form.reset();
    form.elements.ativo.checked = true;
    tituloForm.textContent = "Cadastrar jogo";
    btnSalvar.textContent = "Cadastrar jogo";
    btnCancelar.hidden = true;
}

function modoEdicao(jogo) {
    editandoId = jogo.id;
    preencherFormulario(jogo);
    tituloForm.textContent = `Editando: ${jogo.nome}`;
    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;
    mostrar("", "");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.nome.focus({ preventScroll: true });
}

btnCancelar.addEventListener("click", () => {
    modoCadastro();
    mostrar("", "");
});

//validação rápida no navegador (o servidor confere tudo de novo)
function validar(dados) {
    if (!dados.nome) return "Preencha o nome do jogo.";
    if (!dados.genero) return "Preencha o gênero.";
    if (dados.valor < 0) return "O valor não pode ser negativo.";
    if (dados.nota !== null && (dados.nota < 0 || dados.nota > 10)) return "A nota precisa estar entre 0 e 10.";

    const linkOk = (url) => /^(https?:\/\/|\/)/i.test(url);
    if (dados.capa && !linkOk(dados.capa)) return "O link da capa precisa começar com http://, https:// ou /";
    if (dados.screenshots.some(s => !linkOk(s))) return "Os links das screenshots precisam começar com http://, https:// ou /";
    return "";
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const dados = lerFormulario();
    const problema = validar(dados);
    if (problema) {
        mostrar(problema, "erro");
        return;
    }

    const editando = editandoId !== null;
    btnSalvar.disabled = true;

    try {
        if (editando) {
            await chamar(`/api/jogos/${editandoId}`, "PUT", dados);
        } else {
            await chamar("/api/jogos", "POST", dados);
        }
        await carregar();
        modoCadastro();
        mostrar(editando ? "Jogo alterado com sucesso!" : "Jogo cadastrado com sucesso!", "ok");
    } catch (erro) {
        mostrar(erro.message, "erro");
    } finally {
        btnSalvar.disabled = false;
    }
});

//botões da lista editar, ativar, desativar, excluir
lista.addEventListener("click", async (e) => {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const jogo = jogos.find(j => j.id === id);
    if (!jogo) return;

    if (botao.dataset.acao === "editar") {
        modoEdicao(jogo);
        return;
    }

    botao.disabled = true;

    try {
        if (botao.dataset.acao === "alternar") {
            await chamar(`/api/jogos/${id}/ativo`, "PATCH", { ativo: !jogo.ativo });
            mostrar(`"${jogo.nome}" agora está ${jogo.ativo ? "inativo e saiu do site" : "ativo e aparece no site"}.`, "ok");
        }

        if (botao.dataset.acao === "excluir") {
            if (!confirm(`Excluir "${jogo.nome}" de vez? Isso não tem volta. Se só quer tirar do site use Desativar.`)) {
                botao.disabled = false;
                return;
            }
            await chamar(`/api/jogos/${id}`, "DELETE");
            if (editandoId === id) modoCadastro();
            mostrar(`"${jogo.nome}" foi excluído.`, "ok");
        }

        await carregar();
    } catch (erro) {
        mostrar(erro.message, "erro");
        botao.disabled = false;
    }
});

//botão sair
document.getElementById("sair").addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.href = "/home/index.html";
});

carregar();