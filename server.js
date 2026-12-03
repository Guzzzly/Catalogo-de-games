//esse arquivo é apenas para teste do front enquanto o banco não está de fato pronto, ele também é apenas um place holder para testar as funções que substituem os placeholders (ironico), se você ta vendo ele, eu provavelmente esqueci de deletar, ou não deu tempo de terminar tudo :P, e se for o caso, o banco só tem uma tabela, a de jogos.

const path = require("path");
require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

function paraTextoAtivo(ativo) {
    return ativo ? "ATIVO" : "INATIVO";
}

function serializarJogo(linha) {
    if (!linha) return linha;
    return {
        ...linha,
        ativo: linha.ativo === "ATIVO"
    };
}

//aqui fica parte da api
//o site só mostra os jogos ativos
app.get("/api/jogos", async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM jogos WHERE ativo = 'ATIVO' ORDER BY id");
        res.json(rows.map(serializarJogo));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar jogos" });
    }
});

app.get("/api/jogos/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: "id inválido" });
    }

    try {
        const { rows } = await pool.query("SELECT * FROM jogos WHERE id = $1 AND ativo = 'ATIVO'", [id]);

        if (rows.length === 0) {
            return res.status(404).json({ erro: "Jogo não encontrado" });
        }

        res.json(serializarJogo(rows[0]));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar o jogo" });
    }
});

//parte do admin (crud)

//confere os dados que chegam do formulário antes de ir pro banco
function validarJogo(corpo) {
    const texto = (v) => (typeof v === "string" ? v.trim() : "");
    const lista = (v) => (Array.isArray(v) ? v.map(texto).filter(Boolean) : []);
    const linkValido = (v) => /^(https?:\/\/|\/)/i.test(v);

    const nome = texto(corpo.nome);
    const genero = texto(corpo.genero);
    const subtitulo = texto(corpo.subtitulo);
    const desenvolvedora = texto(corpo.desenvolvedora);
    const publisher = texto(corpo.publisher);
    const descricao = texto(corpo.descricao);
    const capa = texto(corpo.capa);
    const plataformas = lista(corpo.plataformas);
    const screenshots = lista(corpo.screenshots);

    if (!nome) return { erro: "Preencha o nome do jogo" };
    if (nome.length > 150) return { erro: "O nome pode ter no máximo 150 caracteres" };
    if (!genero) return { erro: "Preencha o gênero" };
    if (genero.length > 50) return { erro: "O gênero pode ter no máximo 50 caracteres" };
    if (subtitulo.length > 200) return { erro: "O subtítulo pode ter no máximo 200 caracteres" };
    if (desenvolvedora.length > 100) return { erro: "A desenvolvedora pode ter no máximo 100 caracteres" };
    if (publisher.length > 100) return { erro: "A publisher pode ter no máximo 100 caracteres" };

    const valor = corpo.valor === undefined || corpo.valor === null || corpo.valor === "" ? 0 : Number(corpo.valor);
    if (!Number.isFinite(valor) || valor < 0 || valor > 999999.99) {
        return { erro: "O valor precisa ser um número entre 0 e 999999,99" };
    }

    let nota = null;
    if (corpo.nota !== undefined && corpo.nota !== null && corpo.nota !== "") {
        nota = Number(corpo.nota);
        if (!Number.isFinite(nota) || nota < 0 || nota > 10) {
            return { erro: "A nota precisa ser um número entre 0 e 10" };
        }
        nota = Math.round(nota * 10) / 10;
    }

    if (capa && !linkValido(capa)) return { erro: "O link da capa precisa começar com http://, https:// ou /" };
    if (screenshots.some(url => !linkValido(url))) {
        return { erro: "Os links das screenshots precisam começar com http://, https:// ou /" };
    }

    return {
        dados: {
            nome,
            subtitulo: subtitulo || null,
            valor,
            nota,
            descricao: descricao || null,
            genero,
            desenvolvedora: desenvolvedora || null,
            publisher: publisher || null,
            plataformas,
            capa: capa || null,
            screenshots,
            ativo: corpo.ativo === undefined ? true : corpo.ativo === true
        }
    };
}

function lerId(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        res.status(400).json({ erro: "id inválido" });
        return null;
    }
    return id;
}

//o admin vê todos os jogos tanto ativo quanto inativo
app.get("/api/admin/jogos", async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM jogos ORDER BY id");
        res.json(rows.map(serializarJogo));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar jogos" });
    }
});

//cadastrar jogo
app.post("/api/jogos", async (req, res) => {
    const { dados, erro } = validarJogo(req.body ?? {});
    if (erro) return res.status(400).json({ erro });

    try {
        const { rows } = await pool.query(
            `INSERT INTO jogos
                (nome, subtitulo, valor, nota, descricao, genero, desenvolvedora, publisher, plataformas, capa, screenshots, ativo)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
             RETURNING *`,
            [dados.nome, dados.subtitulo, dados.valor, dados.nota, dados.descricao, dados.genero,
             dados.desenvolvedora, dados.publisher, dados.plataformas, dados.capa, dados.screenshots, paraTextoAtivo(dados.ativo)]
        );
        res.status(201).json(serializarJogo(rows[0]));
    } catch (erroBanco) {
        console.error(erroBanco);
        res.status(500).json({ erro: "Erro ao cadastrar o jogo" });
    }
});

//alterar jogo
app.put("/api/jogos/:id", async (req, res) => {
    const id = lerId(req, res);
    if (id === null) return;

    const { dados, erro } = validarJogo(req.body ?? {});
    if (erro) return res.status(400).json({ erro });

    try {
        const { rows } = await pool.query(
            `UPDATE jogos SET
                nome = $1, subtitulo = $2, valor = $3, nota = $4, descricao = $5, genero = $6,
                desenvolvedora = $7, publisher = $8, plataformas = $9, capa = $10, screenshots = $11, ativo = $12
             WHERE id = $13
             RETURNING *`,
            [dados.nome, dados.subtitulo, dados.valor, dados.nota, dados.descricao, dados.genero,
             dados.desenvolvedora, dados.publisher, dados.plataformas, dados.capa, dados.screenshots, paraTextoAtivo(dados.ativo), id]
        );
        if (rows.length === 0) return res.status(404).json({ erro: "Jogo não encontrado" });
        res.json(serializarJogo(rows[0]));
    } catch (erroBanco) {
        console.error(erroBanco);
        res.status(500).json({ erro: "Erro ao alterar o jogo" });
    }
});

//ativar ou desativar jogo (jogo inativo some do site)
app.patch("/api/jogos/:id/ativo", async (req, res) => {
    const id = lerId(req, res);
    if (id === null) return;

    const ativo = (req.body ?? {}).ativo;
    if (typeof ativo !== "boolean") {
        return res.status(400).json({ erro: "ativo precisa ser true ou false" });
    }

    try {
        const { rows } = await pool.query(
            "UPDATE jogos SET ativo = $1 WHERE id = $2 RETURNING *",
            [paraTextoAtivo(ativo), id]
        );
        if (rows.length === 0) return res.status(404).json({ erro: "Jogo não encontrado" });
        res.json(serializarJogo(rows[0]));
    } catch (erroBanco) {
        console.error(erroBanco);
        res.status(500).json({ erro: "Erro ao mudar o status do jogo" });
    }
});

//remover jogo
app.delete("/api/jogos/:id", async (req, res) => {
    const id = lerId(req, res);
    if (id === null) return;

    try {
        const { rowCount } = await pool.query("DELETE FROM jogos WHERE id = $1", [id]);
        if (rowCount === 0) return res.status(404).json({ erro: "Jogo não encontrado" });
        res.status(204).end();
    } catch (erroBanco) {
        console.error(erroBanco);
        res.status(500).json({ erro: "Erro ao remover o jogo" });
    }
});

//se mandarem um json quebrado responde com erro 400 em vez de cair
app.use((erro, req, res, next) => {
    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "JSON inválido" });
    }
    next(erro);
});

//aqui fica parte do front
app.use("/home", express.static(path.join(__dirname, "Pagina inicial")));
app.use("/catalogo", express.static(path.join(__dirname, "Tela catalogo")));
app.use("/admin", express.static(path.join(__dirname, "Pagina adm")));
app.use("/login", express.static(path.join(__dirname, "Pagina Login")));

const PORTA = 3000;
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});