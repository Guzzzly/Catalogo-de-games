//esse arquivo é apenas para teste do front enquanto o banco não está de fato pronto, ele também é apenas um place holder para testar as funções que substituem os placeholders (ironico), se você ta vendo ele, eu provavelmente esqueci de deletar, ou não deu tempo de terminar tudo :P.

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

// aqui fica parte da api
app.get("/api/jogos", async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM jogos ORDER BY id");
        res.json(rows);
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
        const { rows } = await pool.query("SELECT * FROM jogos WHERE id = $1", [id]);

        if (rows.length === 0) {
            return res.status(404).json({ erro: "Jogo não encontrado" });
        }

        res.json(rows[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao buscar o jogo" });
    }
});

// aqui fica parte do front-end
app.use("/home", express.static(path.join(__dirname, "Pagina inicial")));
app.use("/catalogo", express.static(path.join(__dirname, "Tela catalogo")));
app.use("/admin", express.static(path.join(__dirname, "Pagina adm")));
app.use("/login", express.static(path.join(__dirname, "Pagina Login")));

const PORTA = 3000;
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});