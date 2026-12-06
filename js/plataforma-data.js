/* Plataforma de aprendizagem — dados e estrutura modular.
   Reaproveita coleções existentes (Tecnologia) e adiciona matérias planejadas.
   Não inventa conteúdo completo para assuntos ainda não desenvolvidos. */
(function (global) {
  'use strict';

  const IMG = 'assets/images/';

  const MODOS = {
    aluno: {
      id: 'aluno',
      nome: 'Aluno',
      etiqueta: 'Estudo aprofundado',
      descricao: 'Explicações completas, capítulos organizados, exemplos e atividades para revisar o que aprendeu.',
      detalhes: ['Textos completos', 'Exemplos práticos', 'Perguntas com explicação'],
      icone: '◈'
    },
    curioso: {
      id: 'curioso',
      nome: 'Curioso',
      etiqueta: 'Descoberta interativa',
      descricao: 'Explicações objetivas, curiosidades, perguntas rápidas e jogos para aprender explorando.',
      detalhes: ['Linguagem leve', 'Curiosidades', 'Jogos e desafios'],
      icone: '✦'
    }
  };

  function topicoPlanejado(id, titulo, descricao, icone) {
    return {
      id: id,
      titulo: titulo,
      descricao: descricao,
      simbolo: icone || '◇',
      status: 'planejado'
    };
  }

  const MATERIAS = [
    {
      id: 'introducao-computacao',
      titulo: 'Introdução à Programação e à Computação',
      kicker: 'Matéria 01 · Base para entender o mundo digital',
      descricao: 'Conceitos essenciais de computação, memória, dados, algoritmos e a lógica por trás da tecnologia.',
      intro: 'Um ponto de partida para entender como computadores guardam informações, seguem instruções e resolvem problemas. Aqui a Memória Magnética passa a ser um conteúdo de estudo sobre memória e evolução da tecnologia.',
      imagem: IMG + 'tecnologia/tech-hero.svg',
      cor: 'tecnologia',
      simbolo: '⌘',
      status: 'disponivel',
      grupos: [
        { id: 'fundamentos', titulo: 'Fundamentos da computação', descricao: 'As ideias-base para entender máquinas, dados e instruções.' },
        { id: 'historia-memoria', titulo: 'História, memória e evolução', descricao: 'Como a humanidade passou a registrar, guardar e transformar informação.' },
        { id: 'tecnologias-em-acao', titulo: 'Tecnologias em ação', descricao: 'Sistemas que aprendem, sentem, agem e conectam o mundo.' }
      ],
      assuntos: [
        {
          id: 'memoria-magnetica',
          grupo: 'historia-memoria',
          titulo: 'Memória Magnética',
          descricao: 'A jornada da memória: da vida celular aos sistemas digitais, com linha do tempo, glossário e comparações.',
          simbolo: '🧠',
          status: 'disponivel',
          tipo: 'jornada',
          rota: '#/jornada-memoria'
        },
        {
          id: 'evolucao-tecnologia',
          grupo: 'historia-memoria',
          titulo: 'Evolução da Tecnologia',
          descricao: 'Das primeiras ferramentas aos computadores e à internet: uma linha do tempo de invenções.',
          simbolo: '🕰️',
          status: 'disponivel',
          tipo: 'colecao',
          colecao: 'tecnologia',
          tema: 'evolucao'
        },
        {
          id: 'hardware-software',
          grupo: 'fundamentos',
          titulo: 'Hardware e Software',
          descricao: 'O que é parte física, o que é programa e como os dois trabalham juntos.',
          simbolo: '🧩',
          status: 'planejado'
        },
        {
          id: 'dados-informacao',
          grupo: 'fundamentos',
          titulo: 'Dados e Informação',
          descricao: 'Como sinais viram dados, e como dados ganham significado.',
          simbolo: '📊',
          status: 'planejado'
        },
        {
          id: 'algoritmos-intro',
          grupo: 'fundamentos',
          titulo: 'O que é um Algoritmo',
          descricao: 'Sequências de passos para resolver problemas, do cotidiano ao código.',
          simbolo: '🪜',
          status: 'planejado'
        },
        {
          id: 'sistemas-operacionais',
          grupo: 'fundamentos',
          titulo: 'Sistemas Operacionais',
          descricao: 'O software que organiza o computador e faz os programas conversarem com o hardware.',
          simbolo: '🖥️',
          status: 'planejado'
        },
        {
          id: 'internet-redes',
          grupo: 'tecnologias-em-acao',
          titulo: 'Internet e Redes',
          descricao: 'Como computadores se conectam, trocam mensagens e compartilham serviços.',
          simbolo: '🌐',
          status: 'planejado'
        },
        {
          id: 'ia',
          grupo: 'tecnologias-em-acao',
          titulo: 'Inteligência Artificial',
          descricao: 'Como sistemas reconhecem padrões, aprendem com dados e onde é preciso cuidado.',
          simbolo: '🤖',
          status: 'disponivel',
          tipo: 'colecao',
          colecao: 'tecnologia',
          tema: 'ia'
        },
        {
          id: 'robotica',
          grupo: 'tecnologias-em-acao',
          titulo: 'Robótica',
          descricao: 'Sensores, motores e programação trabalhando juntos para agir no mundo físico.',
          simbolo: '🦾',
          status: 'disponivel',
          tipo: 'colecao',
          colecao: 'tecnologia',
          tema: 'robotica'
        },
        {
          id: 'seguranca-digital',
          grupo: 'tecnologias-em-acao',
          titulo: 'Segurança Digital',
          descricao: 'Cuidados, senhas, golpes e como proteger informações no dia a dia.',
          simbolo: '🔒',
          status: 'planejado'
        }
      ]
    },
    {
      id: 'analise-sistemas',
      titulo: 'Análise e Métodos para Sistemas',
      kicker: 'Matéria 02 · Planejar antes de construir',
      descricao: 'Como entender problemas, levantar requisitos e organizar soluções de software.',
      intro: 'Antes de programar, é preciso compreender o problema. Esta matéria reúne métodos para analisar necessidades, modelar sistemas e tomar decisões com clareza.',
      imagem: IMG + 'atlas/universo.svg',
      cor: 'universo',
      simbolo: '⌖',
      status: 'em-breve',
      assuntos: [
        topicoPlanejado('requisitos', 'Levantamento de Requisitos', 'Como descobrir o que um sistema precisa fazer e para quem.', '☰'),
        topicoPlanejado('casos-de-uso', 'Casos de Uso', 'Descrever interações entre pessoas e sistemas de forma clara.', '◫'),
        topicoPlanejado('modelagem', 'Modelagem de Sistemas', 'Representar ideias com diagramas e estruturas antes do código.', '⬒'),
        topicoPlanejado('ciclo-vida', 'Ciclo de Vida de Software', 'Etapas de criação, testes, entrega e manutenção.', '↻'),
        topicoPlanejado('metodos-ageis', 'Métodos Ágeis', 'Formas de organizar trabalho em equipe com entregas contínuas.', '⚑'),
        topicoPlanejado('qualidade', 'Qualidade e Testes', 'Como verificar se um sistema faz o que deveria fazer.', '✓')
      ]
    },
    {
      id: 'banco-dados',
      titulo: 'Banco de Dados',
      kicker: 'Matéria 03 · Organizar e guardar informação',
      descricao: 'Como dados são modelados, armazenados, consultados e protegidos.',
      intro: 'Aplicativos precisam guardar informações com segurança e encontrá-las rápido. Esta matéria apresenta os fundamentos de bancos de dados e da linguagem de consulta.',
      imagem: IMG + 'atlas/vida.svg',
      cor: 'vida',
      simbolo: '▤',
      status: 'em-breve',
      assuntos: [
        topicoPlanejado('conceitos-bd', 'O que é um Banco de Dados', 'Por que não basta salvar tudo em arquivos soltos.', '◍'),
        topicoPlanejado('modelo-relacional', 'Modelo Relacional', 'Tabelas, linhas, colunas e relações entre dados.', '▦'),
        topicoPlanejado('sql-basico', 'SQL: Consultas Básicas', 'Perguntar ao banco de dados com SELECT, filtros e ordenação.', '⌕'),
        topicoPlanejado('chaves-relacoes', 'Chaves e Relações', 'Como conectar informações de tabelas diferentes.', '⛓'),
        topicoPlanejado('modelagem-er', 'Modelagem Entidade-Relacionamento', 'Desenhar a estrutura dos dados antes de criar tabelas.', '◇'),
        topicoPlanejado('boas-praticas-bd', 'Boas Práticas e Segurança', 'Integridade, backup e cuidado com dados sensíveis.', '✧')
      ]
    },
    {
      id: 'logica-computacional',
      titulo: 'Lógica Computacional',
      kicker: 'Matéria 04 · O raciocínio por trás do código',
      descricao: 'Raciocínio lógico, condições, decisões e estruturas que fazem programas funcionarem.',
      intro: 'Programar é ensinar o computador a tomar decisões. A lógica computacional treina o pensamento necessário para transformar problemas em passos claros.',
      imagem: IMG + 'atlas/mente.svg',
      cor: 'mente',
      simbolo: '◉',
      status: 'em-breve',
      assuntos: [
        topicoPlanejado('proposicoes', 'Proposições e Verdade', 'Afirmações que podem ser verdadeiras ou falsas.', '◐'),
        topicoPlanejado('operadores-logicos', 'Operadores Lógicos', 'E, OU, NÃO: como combinar condições.', '⊕'),
        topicoPlanejado('condicionais', 'Condições e Decisões', 'Se isso acontecer, faça aquilo.', '⇄'),
        topicoPlanejado('repeticao', 'Repetição e Laços', 'Repetir ações com controle e propósito.', '↺'),
        topicoPlanejado('fluxogramas', 'Fluxogramas', 'Desenhar o caminho de uma solução antes de programar.', '▱'),
        topicoPlanejado('raciocinio-problemas', 'Resolução de Problemas', 'Dividir um desafio grande em partes possíveis.', '✎')
      ]
    },
    {
      id: 'backend',
      titulo: 'Back-end',
      kicker: 'Matéria 05 · O que acontece por trás das telas',
      descricao: 'Servidores, APIs, regras de negócio e a parte invisível das aplicações.',
      intro: 'Quando você clica em um botão, muita coisa acontece longe da tela. O back-end cuida das regras, dos dados e da comunicação que fazem um sistema funcionar.',
      imagem: IMG + 'atlas/humanidade.svg',
      cor: 'humanidade',
      simbolo: '⚙',
      status: 'em-breve',
      assuntos: [
        topicoPlanejado('o-que-e-backend', 'O que é Back-end', 'A diferença entre o que aparece na tela e o que roda no servidor.', '▣'),
        topicoPlanejado('apis', 'APIs e Comunicação', 'Como sistemas conversam entre si por meio de pedidos e respostas.', '⇆'),
        topicoPlanejado('servidores', 'Servidores e Requisições', 'Quem recebe um pedido, processa e devolve uma resposta.', '☁'),
        topicoPlanejado('autenticacao', 'Autenticação e Segurança', 'Como confirmar quem é o usuário e proteger acessos.', '🔒'),
        topicoPlanejado('regras-negocio', 'Regras de Negócio', 'As decisões que definem como um sistema deve se comportar.', '⚖'),
        topicoPlanejado('bancos-e-backend', 'Back-end e Banco de Dados', 'Como o servidor guarda e busca informações com segurança.', '▤')
      ]
    }
  ];

  global.PLATAFORMA = {
    modos: MODOS,
    materias: MATERIAS,
    modoPadrao: 'aluno',
    storageKey: 'plataforma-modo-v1'
  };

  /* Compatibilidade com o atlas/biblioteca existente. */
  global.ATLAS_UNIVERSOS = MATERIAS.map(function (m) {
    return {
      id: m.id,
      titulo: m.titulo,
      kicker: m.kicker,
      descricao: m.descricao,
      intro: m.intro,
      imagem: m.imagem,
      cor: m.cor,
      simbolo: m.simbolo,
      status: m.status === 'disponivel' ? 'disponivel' : 'preparacao',
      grupos: m.grupos || [],
      assuntos: (m.assuntos || []).map(function (a) {
        return {
          id: a.id,
          grupo: a.grupo,
          titulo: a.titulo,
          descricao: a.descricao,
          simbolo: a.simbolo,
          status: a.status,
          tipo: a.tipo,
          rota: a.rota,
          colecao: a.colecao,
          tema: a.tema
        };
      })
    };
  });
})(window);
