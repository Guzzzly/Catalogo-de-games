//cria um administrador (ou troca a senha se o email já existir)
//uso: node criar-admin.js "Nome" email@exemplo.com senha

require("dotenv").config();
const crypto = require("crypto");
const { Pool } = require("pg");

const [nome, email, senha] = process.argv.slice(2);

if (!nome || !email || !senha) {
    console.log('Uso: node criar-admin.js "Nome" email@exemplo.com senha');
    process.exit(1);
}

if (senha.length < 8) {
    console.log("A senha precisa ter pelo menos 8 caracteres.");
    process.exit(1);
}

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

//mesmo formato que o server.js confere: scrypt$sal$hash
const sal = crypto.randomBytes(16).toString("hex");
const hash = crypto.scryptSync(senha, sal, 64).toString("hex");
const senhaHash = `scrypt$${sal}$${hash}`;

(async () => {
    try {
        await pool.query(
            `INSERT INTO usuarios_adm (nome, email, senha)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, senha = EXCLUDED.senha, ativo = 'ATIVO'`,
            [nome.trim(), email.trim().toLowerCase(), senhaHash]
        );
        console.log(`Administrador "${nome}" pronto. Já pode logar com ${email}.`);
    } catch (erro) {
        console.error("Erro:", erro.message);
    } finally {
        await pool.end();
    }
})();