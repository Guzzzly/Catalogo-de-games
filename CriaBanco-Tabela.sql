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

-- crita tabela de usuarioadm

CREATE TABLE public.usuarios_adm (
    id integer GENERATED ALWAYS AS IDENTITY,
    nome character varying(150) NOT NULL,
    email character varying(255) NOT NULL,
    senha text NOT NULL,
    ativo character varying(10) NOT NULL DEFAULT 'ATIVO',
    criado_em timestamp with time zone NOT NULL DEFAULT now(),

    CONSTRAINT usuarios_adm_pkey PRIMARY KEY (id),
    CONSTRAINT usuarios_adm_email_unique UNIQUE (email),
    CONSTRAINT usuarios_adm_ativo_check CHECK (ativo::text = ANY (ARRAY['ATIVO'::character varying, 'INATIVO'::character varying]::text[]))
);