INSERT INTO public.jogos (
    id,
    nome,
    subtitulo,
    valor,
    nota,
    descricao,
    genero,
    desenvolvedora,
    publisher,
    plataformas,
    capa,
    screenshots,
    ativo
)
VALUES
(
    18,
    'Persona 5',
    'Viva uma vida escolar e a noite enfrente perigos no Navigator!',
    249.99,
    8.9,
    'Persona 5 acompanha um estudante do ensino médio em Tóquio que, após ser acusado injustamente de um crime e transferido de escola, desperta poderes sobrenaturais e lidera os Phantom Thieves para mudar o coração de adultos corruptos no Metaverso.',
    'RPG',
    'P-Studio',
    'Atlus',
    ARRAY['Playstation 3', 'Playstation 4', 'Playstation 5', 'PC']::text[],
    'https://personacentral.com/wp-content/uploads/2017/07/Persona-5-Maniax-Cover.jpg',
    ARRAY[
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_sgXa2VZ-Ez7WeAn_CeAhGnvZNaF--KOOlYpl6zgSviAuvxFeIACeTVk&s=10',
        'https://i.redd.it/k7xgrnbjw3da1.png',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwX3nO8rnWQ1xUeRayMYAdIUJE8Wxc1sNCURew6mvEvTk2aoxBVkB8nQ0&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU9VNt4Feek8zuHINirmMa1Y3aaR8OapvOjuZKj1shI-UvPczM0rBAvMGm&s=10'
    ]::text[],
    'ATIVO'
),
(
    17,
    'Counter-Strike 2',
    'O clássico competitivo da Valve',
    0.00,
    NULL,
    'FPS tático em equipes, em que terroristas e antiterroristas disputam rodadas curtas de plantar ou desarmar a bomba. Usa o motor Source 2 e é gratuito.',
    'FPS',
    'Valve',
    'Valve',
    ARRAY['PC']::text[],
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiC9whbm0tXD5NcPCdbLnIPQ_KmnTeMAIuGmdlt0yI-qtj0SvqifV6o_w&s=10',
    ARRAY[
        'https://sm.ign.com/ign_br/gallery/c/counter-st/counter-strike-2-screenshots_uu7v.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvBfnuLR1S38ccZ0BJcx2sVzcZkUEnby7DI8pwxUvOCuLA7bSQUag2kyBG&s=10',
        'https://skinsniper.com/img/screenshot-guide/defaults.webp',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJyPzr5Yl-3QE4xOKj485_CSNgX8H-MKC-ADcqhf0my1aCG9g4CBq4fKY&s=10',
        'https://files.bo3.gg/uploads/image/70121/image/webp-3b275b20252943b4e9b1f381cba0cda5.webp',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVY6C2zZ8DJPa1d5EKTsHgIjhGJ6W_fBrnB7B7F18heX6o_Jj132PsNmdQ&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQunrTkwgYM5k1PtPzhh7DOnS7k23CJfVg5Zyb8G0Isp82EKIv9EYDGxhg&s=10'
    ]::text[],
    'ATIVO'
),
(
    19,
    'Alice: Madness Returns',
    'Retorne ao país das marvilhas!',
    49.99,
    9.0,
    'Alice: Madness Returns (2011) acompanha Alice Liddell, de 19 anos, na Londres vitoriana de 1875, um ano após deixar o Asilo Rutledge e onze anos depois do incêndio que matou sua família. Assombrada por traumas e alucinações, ela retorna a uma versão sombria e ameaçada do País das Maravilhas para buscar respostas sobre o passado e salvar sua própria mente.',
    'Ação/Aventura',
    'Spicy Horse',
    'EA Games',
    ARRAY['Xbox 360', 'Playstation 3', 'PC']::text[],
    'https://m.media-amazon.com/images/M/MV5BYWY5ZDA4MWItNmZlYi00MDFkLWI2MjctMjkxOGQ0ZTVkN2YyXkEyXkFqcGc@._V1_.jpg',
    ARRAY[
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxgH6b4CijYGNbS6lsp3RRYkc3NYVhp7FCzwytWj0eOIQtC8ior7kdpla9&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjM2UMf4lb2KdhZUejGwm5ldEdSn_Zc6DA6qogXu1fm9BjVOXqSIecNUE&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgP-R32YL2qVOD-hcbJ0vq7roisYZRp2SBm6U9nxMGgbSEHulYT2V7UftY&s=10',
        'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/19680/ss_948c256c34f6ef5773599991ba196749db6e35ab.jpg'
    ]::text[],
    'ATIVO'
),
(
    4,
    'God of War',
    'Uma jornada entre pai e filho',
    199.90,
    9.4,
    'Kratos vive agora nas terras nórdicas e viaja com seu filho Atreus para espalhar as cinzas da esposa. Combate brutal em câmera sobre o ombro e uma história focada nos personagens.',
    'Ação/Aventura',
    'Santa Monica Studio',
    'Sony Interactive Entertainment',
    ARRAY['PlayStation 4', 'PlayStation 5', 'PC']::text[],
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcVoaRc4XQ3euHqkYa-_AL_DaQqiAZH7uIYbdnuv_v1PmvDzGMcuGuaW5t&s=10',
    ARRAY[
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQrHwBVmsD0XlNGWz4cV-1QfXV3z9OtT0dn8oB4-uqKSDo6uAgNtXcyWo&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhRLKPOcFWsRgRRL4AkK_1FzY_05oxRQx4ih5vpN5SNbf7vg5o9rzr6S_4&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdfaXW20OI9sYX9RmNVphyYKu8k2HpTiD4UWvPQjCWqw&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQn0IWkHqDKnb5LDmOK7ywCqx6kkgys8HKXjZfXieD8Zp8B_JFjpFT9pk5&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqKuRHLtJ7JjQmc47iDLfvEPwIc8yIb7yG0TZIDvoC2Q&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRYCI1ymYPf_bdwkB6XxADOaf5uBTxC0rKHqIs-Ao9Mg&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5EJQkfgDjK1cq1xNwZy-mh4V_rK4BPKpSOlWG2mNLGQ&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcVoaRc4XQ3euHqkYa-_AL_DaQqiAZH7uIYbdnuv_v1PmvDzGMcuGuaW5t&s=10'
    ]::text[],
    'ATIVO'
),
(
    3,
    'The Legend of Zelda: Breath of the Wild',
    'Explore Hyrule sem limites',
    349.90,
    9.7,
    'Link acorda após um sono de cem anos e precisa derrotar o Calamity Ganon. O mundo aberto permite ir a qualquer lugar desde o início, com física e sistemas que premiam a experimentação.',
    'Ação/Aventura',
    'Nintendo EPD',
    'Nintendo',
    ARRAY['Nintendo Switch', 'Wii U']::text[],
    'https://upload.wikimedia.org/wikipedia/pt/0/0f/Legend_of_Zelda_Breath_of_the_Wild_capa.png?utm_source=pt.wikipedia.org&utm_campaign=index&utm_content=original',
    ARRAY[
        'https://blogs-images.forbes.com/games/files/2017/03/2017022609594700-F1C11A22FAEE3B82F21B330E1B786A39.jpg',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAZ0rwZqARbbncOEujnEzUCbdUAkbIObHU70c8aYCEcf0CGxKNbRJVG-8&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7_uX9HX_nLahwTQWAfzqWixNgK-wVSAGONkQkbXKZ_cDmUJ5PJXY2GG6v&s=10',
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfK0oJTdPCTrGBuKovp8WGV92p0b75TTYHZoSpj2jhIQ&s=10',
        'https://blogs-images.forbes.com/games/files/2017/03/2017022817414800-F1C11A22FAEE3B82F21B330E1B786A39.jpg',
        'https://images.gamebanana.com/img/ss/mods/sgi_feature_image_6ad16d9b38457_800.webp'
    ]::text[],
    'ATIVO'
);