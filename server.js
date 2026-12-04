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


//login do administrador
const crypto = require("crypto");

const NOME_COOKIE = "gatalogo_admin";
const DURACAO_SESSAO = 1000 * 60 * 60 * 8; //8 horas
//coloque SESSION_SECRET no .env, senão o login cai toda vez que o servidor reiniciar
const SEGREDO = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

//a senha no banco fica no formato scrypt$sal$hash (nunca em texto puro)
function conferirSenha(senha, guardada) {
    const [tipo, sal, hash] = String(guardada).split("$");
    if (tipo !== "scrypt" || !sal || !hash) return false;
    const esperado = Buffer.from(hash, "hex");
    const calculado = crypto.scryptSync(senha, sal, esperado.length);
    return crypto.timingSafeEqual(calculado, esperado);
}

function assinar(corpo) {
    return crypto.createHmac("sha256", SEGREDO).update(corpo).digest("hex");
}

function criarToken(id) {
    const corpo = `${id}.${Date.now() + DURACAO_SESSAO}`;
    return `${corpo}.${assinar(corpo)}`;
}

//devolve o id do admin se o token for válido e não tiver expirado
function lerToken(token) {
    const partes = String(token || "").split(".");
    if (partes.length !== 3) return null;

    const a = Buffer.from(partes[2]);
    const b = Buffer.from(assinar(`${partes[0]}.${partes[1]}`));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    if (Number(partes[1]) < Date.now()) return null;

    const id = Number(partes[0]);
    return Number.isInteger(id) ? id : null;
}

function lerCookie(req, nome) {
    for (const parte of (req.headers.cookie || "").split(";")) {
        const [chave, ...valor] = parte.trim().split("=");
        if (chave === nome) return decodeURIComponent(valor.join("="));
    }
    return null;
}

function opcoesCookie(maxAgeMs) {
    return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(maxAgeMs / 1000)}` +
        (process.env.NODE_ENV === "production" ? "; Secure" : "");
}

//confere no banco se o admin do cookie ainda existe e está ativo
async function buscarAdmin(req) {
    const id = lerToken(lerCookie(req, NOME_COOKIE));
    if (id === null) return null;
    const { rows } = await pool.query("SELECT id, nome FROM usuarios_adm WHERE id = $1 AND ativo = 'ATIVO'", [id]);
    return rows[0] || null;
}

//protege as rotas da api
async function exigirAdmin(req, res, next) {
    try {
        const admin = await buscarAdmin(req);
        if (!admin) return res.status(401).json({ erro: "Acesso restrito ao administrador" });
        req.admin = admin;
        next();
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao verificar o login" });
    }
}

//protege a página do admin (sem login volta pra home)
async function exigirPaginaAdmin(req, res, next) {
    try {
        if (await buscarAdmin(req)) return next();
        res.redirect("/home/index.html");
    } catch (erro) {
        console.error(erro);
        res.redirect("/home/index.html");
    }
}

//limite de tentativas: 5 erros por ip = bloqueio de 15 minutos
const tentativas = new Map();
const MAX_TENTATIVAS = 5;
const BLOQUEIO = 1000 * 60 * 15;

function estaBloqueado(ip) {
    const t = tentativas.get(ip);
    if (!t) return false;
    if (t.ate && t.ate > Date.now()) return true;
    if (t.ate) tentativas.delete(ip);
    return false;
}

function registrarFalha(ip) {
    const t = tentativas.get(ip) || { falhas: 0, ate: 0 };
    t.falhas++;
    if (t.falhas >= MAX_TENTATIVAS) t.ate = Date.now() + BLOQUEIO;
    tentativas.set(ip, t);
}

//hash falso só pra o tempo de resposta ser parecido quando o email não existe
const HASH_FALSO = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;

app.post("/api/auth/login", async (req, res) => {
    const ip = req.ip;
    if (estaBloqueado(ip)) {
        return res.status(429).json({ erro: "Muitas tentativas. Aguarde alguns minutos e tente de novo." });
    }

    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const senha = typeof req.body?.senha === "string" ? req.body.senha : "";
    if (!email || !senha) return res.status(400).json({ erro: "Informe o email e a senha" });

    try {
        const { rows } = await pool.query(
            "SELECT id, nome, senha FROM usuarios_adm WHERE lower(email) = lower($1) AND ativo = 'ATIVO'",
            [email]
        );
        const admin = rows[0];
        const senhaOk = conferirSenha(senha, admin ? admin.senha : HASH_FALSO);

        if (!admin || !senhaOk) {
            registrarFalha(ip);
            return res.status(401).json({ erro: "Email ou senha incorretos" });
        }

        tentativas.delete(ip);
        res.setHeader("Set-Cookie", `${NOME_COOKIE}=${criarToken(admin.id)}; ${opcoesCookie(DURACAO_SESSAO)}`);
        res.json({ nome: admin.nome });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao fazer login" });
    }
});

//a home usa essa rota pra saber se o botão é "Entrar" ou "Acesso"
app.get("/api/auth/me", exigirAdmin, (req, res) => {
    res.json({ nome: req.admin.nome });
});

app.post("/api/auth/logout", (req, res) => {
    res.setHeader("Set-Cookie", `${NOME_COOKIE}=; ${opcoesCookie(0)}`);
    res.status(204).end();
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
app.get("/api/admin/jogos", exigirAdmin, async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM jogos ORDER BY id");
        res.json(rows.map(serializarJogo));
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar jogos" });
    }
});

//cadastrar jogo
app.post("/api/jogos", exigirAdmin, async (req, res) => {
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
app.put("/api/jogos/:id", exigirAdmin, async (req, res) => {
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
app.patch("/api/jogos/:id/ativo", exigirAdmin, async (req, res) => {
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
app.delete("/api/jogos/:id", exigirAdmin, async (req, res) => {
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
app.use("/admin", exigirPaginaAdmin, express.static(path.join(__dirname, "Pagina adm")));

const PORTA = 3000;
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});