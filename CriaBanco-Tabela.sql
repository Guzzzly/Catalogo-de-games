CREATE DATABASE "Gatálogo"
    ENCODING 'UTF8';
    
-- cria tabela jogos

CREATE TABLE public.jogos (
    id integer CONSTRAINT jogos_id_not_null NOT NULL,
    nome character varying(150) CONSTRAINT jogos_nome_not_null NOT NULL,
    subtitulo character varying(200),
    valor numeric(8,2) DEFAULT 0 CONSTRAINT jogos_valor_not_null NOT NULL,
    nota numeric(3,1),
    descricao text,
    genero character varying(50) CONSTRAINT jogos_genero_not_null NOT NULL,
    desenvolvedora character varying(100),
    publisher character varying(100),
    plataformas text[] DEFAULT '{}'::text[] CONSTRAINT jogos_plataformas_not_null NOT NULL,
    capa text,
    screenshots text[] DEFAULT '{}'::text[] CONSTRAINT jogos_screenshots_not_null NOT NULL,
    ativo character varying(10) DEFAULT 'ATIVO'::character varying CONSTRAINT jogos_status_not_null NOT NULL,

    CONSTRAINT jogos_pkey PRIMARY KEY (id),
    CONSTRAINT jogos_valor_check CHECK (valor >= 0::numeric),
    CONSTRAINT jogos_nota_check CHECK (nota >= 0::numeric AND nota <= 10::numeric),
    CONSTRAINT jogos_status_check CHECK (ativo::text = ANY (ARRAY['ATIVO'::character varying, 'INATIVO'::character varying]::text[]))
);