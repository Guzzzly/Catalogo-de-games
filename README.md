# Gatálogo

**Atividade em Dupla — ADS II Senac**  
**Integrantes:** Gustavo e Carine

---

## O que foi adicionado (02/12/2026 ~01:30)

Foi adicionado, alterado e excluido muita coisa entre um push e outro então segue por aqui as alterações:

* Finalizada html e css da pagina inicial e da pagina dedicada de cada jogo.
* Com isso foi retirado o index da página dedicada(placeholder) e deixado apenas a versão finalizada mesmo, mas por via das duvidas deixei ela em uma pasta separada (`/placeholder (lixeira)`).
* Eu estava começando a fazer os scripts antes e percebi que a gente fez do avesso, deveriamos ter iniciado pelo banco e após isso projetar o front e por ultimo back, mas fazer o que né, aprendizado.
* Com isso criei um banco rápido no postgres apenas com tabela de jogos e informações placeholder para testar o back e a conexão com a API, é temporário e apenas para testes, assim que o banco real for finalizado irei alterar e deixar tudo bonitinho (eu acho).
* Foi finalizado os scripts tanto da página e inicial e da página dedicada de cada jogo, inclui alguns comentários pois eu estava me perdendo pra c$#@$@lho entre o back, api e banco, meu deus.

---

## O que foi adicionado (ou alterado, lol) (03/12/2026 ~01:51)

Então, outro push bem recheado, esse principalmente pois foi serviço de corno (cof, cof ... crud)

Segue alterações e adições:

* Foi alterado index e style da pagina ADM, foi realizado alguns ajustes visuais mesmo para seguir o estilo do catpuccin, também foi adicionado novos campos para poder fazer as adições correspondentes.
* Foi adicionado e finalizado o script.js da Página ADM, com as devidas funções de crud em comunicação com o banco via API.
* Foi adicionada uma nova coluna no banco, "ativo" para indicar se o jogo está ativo ou não, para que o Administrador possa controlar os jogos que estão e não estão disponiveis no Gatálogo, a coluna indica o status por varchar `ATIVO` ou `INATIVO`.
* Foi retirado a seção de comentários da página dedicada de cada jogo, infelizmente não vai dar tempo de implementar.
* `server.js` foi atualizado e adicionado a devida parte do administrador.
* Comentado `script.js` da página inicial.
* Pequena alteração visual no footer da página inicial, ajustado cor para casar com as demais páginas.
* Próxima tela a ser ajustada (ou deletada) é a de login (se der tempo, lol).
* Adicionado `CriaBanco-Tabela.sql`, arquivo com a query para criar o banco e a até então unica tabela do banco.
* Adicionado `CriaRegistros.sql`, arquivo com a query para criar os registros de jogos no banco, tem alguns básicos, se quiser utilizar o sistema sem nenhum registro e adicionar diretamente pelo painel do ADM, ignore esse arquivo e não rode ele no postgres.

---

## O que foi adicionado (03/12/2026 ~23:00 -- final commit)

* Removemos o uso da pagina de login e cadastro, infelizmente não deu tempo de finalizar então procuramos reduzir, deixamos apenas uma janela pop-up para autenticar o usuario adm na página inicial apenas.
* Foi criado a tabela de `usuario_adm` no banco de dados da Gatáogo, guarda as informações de login do administrador como nome, email e senha.
* Alterações no `server.js`, `CriaBanco-Tabela.sql`, e arquivos da página inicial e ADM.
* O usuário adm pode ser criado diretamente pelo terminal, seguindo o comando:
  ```bash
  node criar-admin.js "Nome" email@exemplo.com senha
  ```
  *(em caso de duvidas consultar o `criar-admin.js`)*.

---

# Instruções para recriar o banco de dados

* O banco utilizado foi o **postgres**, então após instalar ele, seguir as demais instruções:
* Para recriar o banco de dados, favor verificar o arquivo `CriaBanco-Tabela.sql`, nele contém a query para criar o banco, e as duas tabelas que compoem o sistema, `jogos` e `usuarioadm`, ou você pode seguir os comandos mais a frente.
* Após recriar o banco, certifique-se de ter o **nodejs** instalado no computador, com isso você deve executar os demais comandos no terminal:
  * Após ter o nodejs devidamente instalado na máquina você vai executar o comando:
    ```bash
    npm install
    ```
    *(ele vai instalar todas as dependências)*.
  * Em seguida vai criar o `.env` na raiz com as informações do seu banco:
    ```env
    DB_HOST=localhost
    DB_PORT=5432
    DB_USER=postgres
    DB_PASSWORD=SUASENHA
    DB_NAME=Gatálogo
    ```
    *(Note: `DB_PORT=5432` é a porta padrão do postgres, se você colocou outra mude aqui)*.

* Este passo é opcional, caso queira você pode criar as tabelas diretamente pelo terminal só rodar o devido comando:
  ```bash
  psql -U postgres -f CriaBanco-Tabela.sql
  ```
* Em seguida com seu banco devidamente criado e o node configurado, só rodar o seguinte comando no terminal:
  ```bash
  node server.js
  ```
* Ou caso não queira ficar reiniciando o servidor a qualquer mudança, rode esse:
  ```bash
  node --watch server.js
  ```