/* Biblioteca interativa — roteador e renderizador
   Camada independente da jornada “A Evolução da Memória”.
   Estrutura: categoria > tema > capítulo. O progresso salvo é apenas de leitura. */
(function () {
  'use strict';

  const RAIZ = '#/';
  const CHAVE_PROGRESSO = 'biblioteca-progresso-leitura-v1';
  const TITULO_ORIGINAL = document.title;
  const COLECOES = (Array.isArray(window.BIBLIOTECA_COLECOES) && window.BIBLIOTECA_COLECOES.length)
    ? window.BIBLIOTECA_COLECOES
    : (window.BIBLIOTECA_DATA ? [window.BIBLIOTECA_DATA] : []);
  const ATLAS = Array.isArray(window.ATLAS_UNIVERSOS) ? window.ATLAS_UNIVERSOS : [];
  const LETRAS = ['A', 'B', 'C', 'D'];
  const ERAS = {
    pedra: 'Pedra e fogo',
    papel: 'Registro e cálculo',
    mecanica: 'Máquinas mecânicas',
    eletronica: 'Eletrônica',
    digital: 'Era digital',
    futuro: 'Futuro'
  };

  const $ = function (id) { return document.getElementById(id); };
  const esc = function (valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const dois = function (n) { return String(n).padStart(2, '0'); };
  const decoded = function (valor) {
    try { return decodeURIComponent(valor); } catch (e) { return valor; }
  };

  let main = null;
  let biblioteca = null;
  let secoesOrigem = [];
  let estadosOcultacao = [];
  let progresso = carregarProgresso();
  let rotaAtual = '';
  let primeiraRenderizacao = true;
  let perguntaAtual = null;
  let leituraAtiva = false;
  let quadroLeitura = 0;

  /* ---------------- Progresso neutro de leitura ---------------- */

  function carregarProgresso() {
    try {
      const bruto = localStorage.getItem(CHAVE_PROGRESSO);
      const dados = bruto ? JSON.parse(bruto) : null;
      return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};
    } catch (e) {
      return {};
    }
  }

  function salvarProgresso() {
    try { localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(progresso)); } catch (e) { /* segue em memória */ }
  }

  function visitados(categoriaId, temaId) {
    if (!progresso[categoriaId] || !Array.isArray(progresso[categoriaId][temaId])) return [];
    return progresso[categoriaId][temaId];
  }

  function jaVisitado(categoriaId, temaId, capituloId) {
    return visitados(categoriaId, temaId).indexOf(String(capituloId)) !== -1;
  }

  function registrarVisita(categoriaId, temaId, capituloId) {
    if (!progresso[categoriaId]) progresso[categoriaId] = {};
    if (!Array.isArray(progresso[categoriaId][temaId])) progresso[categoriaId][temaId] = [];
    const lista = progresso[categoriaId][temaId];
    const id = String(capituloId);
    if (lista.indexOf(id) === -1) {
      lista.push(id);
      salvarProgresso();
      if (window.dispatchEvent && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('memoria:progresso', {
          detail: { origem: 'biblioteca', tipo: 'visita', colecao: categoriaId, tema: temaId, capitulo: capituloId }
        }));
      }
    }
  }

  /* ---------------- Roteamento ---------------- */

  function partiesDaRota() {
    const bruto = (location.hash || '').replace(/^#\/?/, '');
    return bruto.split('/').filter(Boolean).map(decoded);
  }

  function colecaoPorId(id) {
    return COLECOES.find(function (c) { return c.id === id; }) || null;
  }

  function universoPorId(id) {
    return ATLAS.find(function (u) { return u.id === id; }) || null;
  }

  function assuntoPorId(universo, id) {
    return (universo.assuntos || []).find(function (a) { return a.id === id; }) || null;
  }

  function temaPorId(colecao, id) {
    return (colecao.temas || []).find(function (t) { return t.id === id; }) || null;
  }

  function capituloPorId(tema, id) {
    return (tema.capitulos || []).find(function (c) { return String(c.id) === String(id); }) || null;
  }

  function redirecionar(hash) {
    if (window.history && history.replaceState) history.replaceState(null, '', hash);
    else location.hash = hash;
    processarRota();
  }

  function aplicarModoBiblioteca(ativo, atlas) {
    document.body.classList.toggle('biblioteca-ativa', ativo);
    document.body.classList.toggle('atlas-ativa', Boolean(ativo && atlas));
    biblioteca.hidden = !ativo;
    secoesOrigem.forEach(function (secao, i) {
      secao.hidden = ativo ? true : estadosOcultacao[i];
    });

    document.querySelectorAll('.site-nav a').forEach(function (link) {
      if (link.classList.contains('nav-biblioteca')) link.classList.toggle('ativo', ativo);
      else if (ativo) link.classList.remove('ativo');
    });

    if (ativo) {
      const cabecalho = $('siteHeader');
      const menu = $('menuToggle');
      if (cabecalho) cabecalho.classList.remove('menu-aberto');
      if (menu) {
        menu.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-label', 'Abrir menu');
      }
    }
  }

  function finalizarRenderizacao() {
    rotaAtual = location.hash || '';
    const titulo = biblioteca.querySelector('.bib-view h1');
    document.title = titulo
      ? titulo.textContent + ' — Biblioteca'
      : TITULO_ORIGINAL;
    if (!primeiraRenderizacao) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (titulo) {
        titulo.setAttribute('tabindex', '-1');
        titulo.focus({ preventScroll: true });
      }
    }
    primeiraRenderizacao = false;

    /* A rota resolvida também chega à camada de medalhas quando há redirecionamento. */
    if (window.dispatchEvent && typeof CustomEvent === 'function') {
      const partes = partiesDaRota();
      const colecao = partes.length ? colecaoPorId(partes[0]) : null;
      let universoId = null;
      if (colecao) {
        const correspondente = ATLAS.find(function (u) {
          return u.id === colecao.id || u.rota === RAIZ + colecao.id;
        });
        universoId = correspondente ? correspondente.id : null;
      } else if (partes[0] && universoPorId(partes[0])) {
        universoId = partes[0];
      }
      window.dispatchEvent(new CustomEvent('memoria:rota', {
        detail: { universo: universoId, rota: location.hash || '' }
      }));
    }

    atualizarBarraLeitura();
  }

  function rotaEspecial(partes) {
    if (!partes.length) return false;
    if (partes[0] === 'jornada-memoria') {
      /* Rota da jornada original: plataforma.js controla a visibilidade. */
      rotaAtual = location.hash || '';
      return true;
    }
    return false;
  }

  function processarRota() {
    const partes = partiesDaRota();
    if (rotaEspecial(partes)) return;

    const colecao = partes.length ? colecaoPorId(partes[0]) : null;

    if (!colecao) {
      /* Seletor de matérias/bibliotecas. */
      if (partes[0] === 'bibliotecas' || partes[0] === 'biblioteca') {
        if (partes.length > 1) {
          redirecionar(RAIZ + 'biblioteca');
          return;
        }
        aplicarModoBiblioteca(true, true);
        perguntaAtual = null;
        leituraAtiva = false;
        renderizarSeletor();
        finalizarRenderizacao();
        return;
      }

      /* Universos novos: páginas de assuntos, sem conteúdo inventado. */
      const universo = partes.length ? universoPorId(partes[0]) : null;
      if (universo) {
        aplicarModoBiblioteca(true, true);
        perguntaAtual = null;
        leituraAtiva = false;
        if (partes.length === 1) {
          renderizarUniverso(universo);
        } else {
          const assunto = assuntoPorId(universo, partes[1]);
          if (!assunto) {
            redirecionar(RAIZ + universo.id);
            return;
          }
          if (partes.length === 2) renderizarAssunto(universo, assunto);
          else redirecionar(RAIZ + universo.id + '/' + assunto.id);
        }
        finalizarRenderizacao();
        return;
      }

      if (rotaAtual) {
        aplicarModoBiblioteca(false);
        rotaAtual = '';
        document.title = TITULO_ORIGINAL;
        /* As seções originais eram display:none durante a navegação; só agora
           o alvo da âncora existe para receber o scroll. */
        const alvo = (location.hash || '').replace(/^#/, '');
        if (alvo) {
          window.requestAnimationFrame(function () {
            const secaoAlvo = document.getElementById(alvo);
            if (secaoAlvo) secaoAlvo.scrollIntoView({ block: 'start' });
          });
        }
      }
      perguntaAtual = null;
      leituraAtiva = false;
      return;
    }

    aplicarModoBiblioteca(true);
    perguntaAtual = null;
    leituraAtiva = false;

    if (partes.length === 1) {
      renderizarCategoria(colecao);
    } else {
      const tema = temaPorId(colecao, partes[1]);
      if (!tema) {
        redirecionar(RAIZ + colecao.id);
        return;
      }
      if (partes.length === 2) {
        renderizarTema(colecao, tema);
      } else {
        const capitulo = capituloPorId(tema, partes[2]);
        if (!capitulo) {
          redirecionar(RAIZ + colecao.id + '/' + tema.id);
          return;
        }
        renderizarCapitulo(colecao, tema, capitulo);
      }
    }
    finalizarRenderizacao();
  }

  /* ---------------- Peças de interface ---------------- */

  function trilha(colecao, tema, capitulo) {
    const itens = [
      { href: RAIZ + 'biblioteca', texto: 'Biblioteca de matérias' },
      { href: RAIZ + colecao.id, texto: colecao.titulo, atual: !tema && !capitulo }
    ];
    if (tema) {
      itens.push({
        href: RAIZ + colecao.id + '/' + tema.id,
        texto: tema.titulo,
        atual: !capitulo
      });
    }
    if (capitulo) {
      itens.push({ texto: 'Capítulo ' + capitulo.numero, atual: true });
    }
    return '<nav class="bib-trilha" aria-label="Onde você está">' +
      '<ol>' + itens.map(function (item) {
        const conteudo = item.atual
          ? '<span aria-current="page">' + esc(item.texto) + '</span>'
          : '<a href="' + esc(item.href) + '">' + esc(item.texto) + '</a>';
        return '<li>' + conteudo + '</li>';
      }).join('') + '</ol></nav>';
  }

  function Progresso(colecao, tema) {
    const total = (tema.capitulos || []).length;
    const feitos = visitados(colecao.id, tema.id).length;
    const pct = total ? Math.round((feitos / total) * 100) : 0;
    return { total: total, feitos: feitos, pct: pct };
  }

  /* ---------------- Camada do atlas: capa, universos e assuntos ---------------- */

  function trilhaAtlas(universo, assunto) {
    const itens = [
      { href: RAIZ + 'biblioteca', texto: 'Biblioteca de matérias' },
      { href: RAIZ + universo.id, texto: universo.titulo, atual: !assunto }
    ];
    if (assunto) itens.push({ texto: assunto.titulo, atual: true });
    return '<nav class="bib-trilha" aria-label="Onde você está">' +
      '<ol>' + itens.map(function (item) {
        const conteudo = item.atual
          ? '<span aria-current="page">' + esc(item.texto) + '</span>'
          : '<a href="' + esc(item.href) + '">' + esc(item.texto) + '</a>';
        return '<li>' + conteudo + '</li>';
      }).join('') + '</ol></nav>';
  }

  function modoAtual() {
    return (window.PLATAFORMA_APP && window.PLATAFORMA_APP.obterModo && window.PLATAFORMA_APP.obterModo()) || 'aluno';
  }

  function statusDoUniverso(universo) {
    if (universo.status === 'disponivel') return 'Conteúdo disponível';
    return 'Estrutura pronta · em breve';
  }

  function statusDoAssunto(assunto) {
    if (assunto.status === 'disponivel' || assunto.tipo === 'colecao' || assunto.tipo === 'jornada') return 'Disponível';
    return 'Em breve';
  }

  function renderizarSeletor() {
    const modo = modoAtual();
    const rotuloModo = modo === 'curioso' ? 'Modo Curioso' : 'Modo Aluno';
    const leadModo = modo === 'curioso'
      ? 'Escolha uma matéria para explorar. No modo Curioso, os conteúdos aparecem de forma leve, com curiosidades, perguntas rápidas e jogos.'
      : 'Escolha uma matéria para estudar. No modo Aluno, os conteúdos aparecem com explicações completas, exemplos e atividades de revisão.';

    const cartoes = ATLAS.map(function (universo) {
      const disponivel = universo.status === 'disponivel';
      const totalAssuntos = (universo.assuntos || []).length;
      const disponiveis = (universo.assuntos || []).filter(function (a) {
        return a.status === 'disponivel' || a.tipo === 'colecao' || a.tipo === 'jornada';
      }).length;
      const meta = disponivel ? disponiveis + ' de ' + totalAssuntos + ' assuntos disponíveis' : totalAssuntos + ' assuntos planejados';
      return '' +
        '<a class="atlas-card atlas-card--' + esc(universo.cor) + (disponivel ? '' : ' is-em-breve') + '" ' +
        'href="' + esc(universo.rota || RAIZ + universo.id) + '">' +
        '<span class="atlas-card-imagem"><img src="' + esc(universo.imagem) +
        '" alt="" loading="lazy"></span>' +
        '<span class="atlas-card-corpo">' +
        '<span class="atlas-card-simbolo" aria-hidden="true">' + esc(universo.simbolo) + '</span>' +
        '<span class="atlas-card-kicker">' + esc(universo.kicker) + '</span>' +
        '<span class="atlas-card-titulo">' + esc(universo.titulo) + '</span>' +
        '<span class="atlas-card-descricao">' + esc(universo.descricao) + '</span>' +
        '<span class="atlas-card-meta">' + esc(meta) + '</span>' +
        '<span class="atlas-card-rodape">' +
        '<span class="atlas-card-status">' + esc(statusDoUniverso(universo)) + '</span>' +
        '<span class="atlas-card-cta">' + (disponivel ? 'Abrir matéria' : 'Ver estrutura') + ' <span aria-hidden="true">↗</span></span>' +
        '</span></span></a>';
    }).join('');

    biblioteca.innerHTML =
      '<nav class="bib-trilha" aria-label="Onde você está"><ol><li>' +
      '<span aria-current="page">Biblioteca de matérias</span></li></ol></nav>' +
      '<div class="bib-view atlas-view atlas-seletor">' +
      '<header class="atlas-intro">' +
      '<p class="bib-kicker">Biblioteca de aprendizagem · <span class="modo-badge">' + esc(rotuloModo) + '</span></p>' +
      '<h1>Escolha uma matéria</h1>' +
      '<p class="bib-lead">' + esc(leadModo) + '</p>' +
      '<div class="modo-troca-linha">' +
      '<span class="modo-troca-texto">Você está aprendendo no <strong>' + esc(rotuloModo) + '</strong>.</span>' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button>' +
      '</div>' +
      '</header>' +
      '<section class="atlas-grade" aria-label="Matérias da plataforma">' + cartoes + '</section>' +
      '<div class="bib-retorno-geral">' +
      '<a class="bib-btn bib-btn-quiet" href="#inicio">← Voltar à apresentação</a>' +
      '</div></div>';
  }

  function destinoAssunto(universo, assunto) {
    if (assunto.rota) return assunto.rota;
    if (assunto.tipo === 'jornada') return '#/jornada-memoria';
    if (assunto.tipo === 'colecao' && assunto.colecao && assunto.tema) return RAIZ + assunto.colecao + '/' + assunto.tema;
    return RAIZ + universo.id + '/' + assunto.id;
  }

  function renderizarUniverso(universo) {
    const modo = modoAtual();
    const rotuloModo = modo === 'curioso' ? 'Curioso' : 'Aluno';

    function cardAssunto(assunto, i, mostrarNumero) {
      const disponivel = assunto.status === 'disponivel' || assunto.tipo === 'colecao' || assunto.tipo === 'jornada';
      const numero = mostrarNumero ? '<span class="atlas-assunto-numero">' + dois(i + 1) + '</span>' : '';
      return '' +
        '<a class="atlas-assunto-card atlas-assunto--' + esc(assunto.id) + (disponivel ? '' : ' is-em-breve') + '" ' +
        'href="' + esc(destinoAssunto(universo, assunto)) + '">' +
        '<span class="atlas-assunto-simbolo" aria-hidden="true">' + esc(assunto.simbolo) + '</span>' +
        numero +
        '<span class="atlas-assunto-titulo">' + esc(assunto.titulo) + '</span>' +
        '<span class="atlas-assunto-descricao">' + esc(assunto.descricao) + '</span>' +
        '<span class="atlas-assunto-rodape">' +
        '<span class="atlas-assunto-status">' + esc(statusDoAssunto(assunto)) + '</span>' +
        '<span class="atlas-assunto-cta">' + (disponivel ? 'Abrir assunto' : 'Ver assunto') + ' <span aria-hidden="true">→</span></span>' +
        '</span></a>';
    }

    const grupos = Array.isArray(universo.grupos) ? universo.grupos : [];
    let blocosAssuntos = '';
    if (grupos.length) {
      blocosAssuntos = grupos.map(function (grupo) {
        const itens = (universo.assuntos || []).filter(function (a) { return a.grupo === grupo.id; });
        if (!itens.length) return '';
        const cards = itens.map(function (assunto, i) { return cardAssunto(assunto, i, false); }).join('');
        return '<section class="atlas-grupo" aria-labelledby="grupo-' + esc(grupo.id) + '">' +
          '<div class="atlas-grupo-head">' +
          '<p class="bib-kicker">Categoria</p>' +
          '<h3 id="grupo-' + esc(grupo.id) + '">' + esc(grupo.titulo) + '</h3>' +
          '<p>' + esc(grupo.descricao) + '</p>' +
          '</div>' +
          '<div class="atlas-assuntos-grid">' + cards + '</div>' +
          '</section>';
      }).join('');
      const semGrupo = (universo.assuntos || []).filter(function (a) { return !a.grupo || !grupos.some(function(g){return g.id===a.grupo;}); });
      if (semGrupo.length) {
        blocosAssuntos += '<section class="atlas-grupo" aria-labelledby="grupo-outros">' +
          '<div class="atlas-grupo-head"><p class="bib-kicker">Categoria</p><h3 id="grupo-outros">Outros assuntos</h3><p>Mais caminhos desta matéria.</p></div>' +
          '<div class="atlas-assuntos-grid">' + semGrupo.map(function(a,i){return cardAssunto(a,i,false);}).join('') + '</div></section>';
      }
    } else {
      const cartoes = (universo.assuntos || []).map(function (assunto, i) { return cardAssunto(assunto, i, true); }).join('');
      blocosAssuntos = '<div class="atlas-assuntos-grid">' + cartoes + '</div>';
    }

    const disponiveis = (universo.assuntos || []).filter(function (a) {
      return a.status === 'disponivel' || a.tipo === 'colecao' || a.tipo === 'jornada';
    }).length;
    const total = (universo.assuntos || []).length;

    biblioteca.innerHTML = trilhaAtlas(universo) +
      '<div class="bib-view atlas-view atlas-universo atlas-universo--' + esc(universo.cor) + '">' +
      '<header class="atlas-universo-hero">' +
      '<div class="atlas-universo-copy">' +
      '<p class="bib-kicker">' + esc(universo.kicker) + ' · modo ' + esc(rotuloModo) + '</p>' +
      '<h1>' + esc(universo.titulo) + '</h1>' +
      '<p class="bib-lead">' + esc(universo.intro) + '</p>' +
      '<p class="atlas-universo-descricao">' + esc(universo.descricao) + '</p>' +
      '<div class="atlas-universo-acoes">' +
      '<span class="atlas-selo">' + esc(statusDoUniverso(universo)) + '</span>' +
      '<span class="atlas-selo atlas-selo-suave">' + disponiveis + ' de ' + total + ' assuntos disponíveis</span>' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button>' +
      '</div>' +
      '</div>' +
      '<figure class="atlas-universo-arte">' +
      '<img src="' + esc(universo.imagem) + '" alt="Ambiência ilustrada de ' + esc(universo.titulo) + '">' +
      '</figure></header>' +
      '<section class="atlas-assuntos" aria-labelledby="atlasAssuntosTitulo">' +
      '<div class="bib-secao-titulo">' +
      '<p class="bib-kicker">Escolha um caminho</p>' +
      '<h2 id="atlasAssuntosTitulo">Assuntos desta matéria</h2>' +
      '<p>Você pode escolher livremente por onde começar. Os assuntos disponíveis abrem o conteúdo no modo ' + esc(rotuloModo) + '; os demais já estão organizados para receber conteúdo depois.</p>' +
      '</div>' +
      blocosAssuntos +
      '</section>' +
      '<div class="bib-retorno-geral">' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + 'biblioteca') + '">← Biblioteca de matérias</a>' +
      '<a class="bib-btn bib-btn-quiet" href="#inicio">Como funciona</a>' +
      '</div></div>';
  }
  function renderizarAssunto(universo, assunto) {
    const modo = modoAtual();
    const rotuloModo = modo === 'curioso' ? 'Curioso' : 'Aluno';
    const disponivel = assunto.status === 'disponivel' || assunto.tipo === 'colecao' || assunto.tipo === 'jornada';
    if (disponivel) {
      const destino = destinoAssunto(universo, assunto);
      if (destino && destino !== RAIZ + universo.id + '/' + assunto.id) {
        redirecionar(destino);
        return;
      }
    }
    biblioteca.innerHTML = trilhaAtlas(universo, assunto) +
      '<div class="bib-view atlas-view atlas-assunto atlas-universo--' + esc(universo.cor) + '">' +
      '<header class="atlas-assunto-hero">' +
      '<span class="atlas-assunto-simbolo-grande" aria-hidden="true">' + esc(assunto.simbolo) + '</span>' +
      '<p class="bib-kicker">' + esc(universo.titulo) + ' · assunto · modo ' + esc(rotuloModo) + '</p>' +
      '<h1>' + esc(assunto.titulo) + '</h1>' +
      '<p class="bib-lead">' + esc(assunto.descricao) + '</p>' +
      '<div class="atlas-universo-acoes">' +
      '<span class="atlas-selo">Estrutura pronta · conteúdo em breve</span>' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button>' +
      '</div>' +
      '</header>' +
      '<section class="atlas-preparacao" aria-labelledby="atlasPreparacaoTitulo">' +
      '<div class="atlas-preparacao-arte" aria-hidden="true"><img src="' + esc(universo.imagem) + '" alt=""></div>' +
      '<div class="atlas-preparacao-copy">' +
      '<p class="bib-kicker">Caminho em preparação</p>' +
      '<h2 id="atlasPreparacaoTitulo">Este assunto já tem lugar na plataforma</h2>' +
      '<p>Ele faz parte da estrutura de ' + esc(universo.titulo) + ' e foi organizado para receber conteúdo depois. No modo Aluno, ele terá explicações completas, exemplos e atividades. No modo Curioso, terá resumo, curiosidades e desafios interativos.</p>' +
      '<p class="atlas-preparacao-nota">Por enquanto, você pode explorar os assuntos já disponíveis nesta matéria ou voltar à biblioteca para escolher outro caminho.</p>' +
      '</div></section>' +
      '<div class="bib-retorno-geral">' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + universo.id) + '">← Voltar a ' + esc(universo.titulo) + '</a>' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + 'biblioteca') + '">Biblioteca de matérias</a>' +
      '</div></div>';
  }

  function renderizarCategoria(colecao) {
    const temas = colecao.temas || [];
    const totalCapitulos = temas.reduce(function (soma, tema) {
      return soma + (tema.capitulos || []).length;
    }, 0);

    const cartoes = temas.map(function (tema) {
      const p = Progresso(colecao, tema);
      return '' +
        '<a class="bib-tema-card bib-tema--' + esc(tema.cor || tema.id) + '" ' +
        'href="' + esc(RAIZ + colecao.id + '/' + tema.id) + '">' +
        '<span class="bib-tema-numero">' + esc(tema.numero) + '</span>' +
        '<span class="bib-tema-imagem"><img src="' + esc(tema.imagem) + '" alt="Ilustração do tema ' + esc(tema.titulo) + '" loading="lazy"></span>' +
        '<span class="bib-tema-corpo">' +
        '<span class="bib-tema-sub">' + esc(tema.subtitulo) + '</span>' +
        '<span class="bib-tema-titulo">' + esc(tema.titulo) + '</span>' +
        '<span class="bib-tema-resumo">' + esc(tema.resumo) + '</span>' +
        '<span class="bib-tema-rodape">' +
        '<span class="bib-tema-duracao">' + esc(tema.duracao) + ' · ' + p.feitos + '/' + p.total + ' visitados</span>' +
        '<span class="bib-explorar">Explorar tema <span aria-hidden="true">↗</span></span>' +
        '</span>' +
        '</span>' +
        '</a>';
    }).join('');

    biblioteca.innerHTML = trilha(colecao) +
      '<div class="bib-view bib-categoria" data-colecao="' + esc(colecao.id) + '">' +
      '<header class="bib-category-hero">' +
      '<div class="bib-hero-copy">' +
      '<p class="bib-kicker">' + esc(colecao.kicker) + '</p>' +
      '<h1>' + esc(colecao.titulo) + '</h1>' +
      '<p class="bib-lead">' + esc(colecao.intro) + '</p>' +
      '<p class="bib-hero-descricao">' + esc(colecao.descricao) + '</p>' +
      '<div class="bib-hero-fatos">' +
      '<span>' + temas.length + ' temas</span><span>' + totalCapitulos + ' capítulos</span><span>ilustrações autorais</span>' +
      '</div>' +
      '</div>' +
      '<figure class="bib-hero-arte">' +
      '<img src="' + esc(colecao.imagem) + '" alt="Universo tecnológico com portais de redes, linha do tempo e engenharia robótica">' +
      '</figure>' +
      '</header>' +
      '<section class="bib-secao-temas" aria-labelledby="bibTemasTitulo">' +
      '<div class="bib-secao-titulo">' +
      '<p class="bib-kicker">Escolha um caminho</p>' +
      '<h2 id="bibTemasTitulo">Três formas de explorar o futuro</h2>' +
      '<p>Cada tema tem ambientação, capítulos e uma pergunta de revisão ao final da leitura.</p>' +
      '</div>' +
      '<div class="bib-tema-grid">' + cartoes + '</div>' +
      '</section>' +
      '<div class="bib-retorno-geral">' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + 'biblioteca') + '">← Biblioteca de matérias</a>' +
      '</div>' +
      '</div>';
  }

  function eraDe(capitulo) {
    return capitulo.era ? (ERAS[capitulo.era] || capitulo.era) : null;
  }

  function renderizarTema(colecao, tema) {
    const caps = tema.capitulos || [];
    const p = Progresso(colecao, tema);
    const modo = modoAtual();
    const rotuloModo = modo === 'curioso' ? 'Curioso' : 'Aluno';
    const descricaoModo = modo === 'curioso'
      ? 'Aqui os capítulos aparecem com resumo, curiosidades e desafios rápidos. Escolha qualquer um para explorar.'
      : 'Aqui os capítulos aparecem com explicação completa, exemplos e atividade de revisão. Escolha qualquer um para estudar.';

    const cartoes = caps.map(function (cap) {
      const vista = jaVisitado(colecao.id, tema.id, cap.id);
      const era = eraDe(cap);
      return '' +
        '<a class="bib-cap-card' + (vista ? ' is-visitado' : '') + '" ' +
        'href="' + esc(RAIZ + colecao.id + '/' + tema.id + '/' + cap.id) + '"' +
        (cap.era ? ' data-era="' + esc(cap.era) + '"' : '') + '>' +
        '<span class="bib-cap-numero">' + dois(cap.numero) + '</span>' +
        '<span class="bib-cap-conteudo">' +
        '<span class="bib-cap-kicker">' + esc(era ? era : 'Capítulo ' + cap.numero) + '</span>' +
        '<span class="bib-cap-titulo">' + esc(cap.titulo) + '</span>' +
        '<span class="bib-cap-intro">' + esc(cap.intro) + '</span>' +
        '<span class="bib-cap-cta">' + (vista ? 'Revisar' : (modo === 'curioso' ? 'Explorar' : 'Estudar')) + ' <span aria-hidden="true">→</span></span>' +
        '</span>' +
        '</a>';
    }).join('');

    biblioteca.innerHTML = trilha(colecao, tema) +
      '<div class="bib-view bib-tema bib-tema--' + esc(tema.cor || tema.id) + '" ' +
      'data-colecao="' + esc(colecao.id) + '" data-tema="' + esc(tema.id) + '">' +
      '<header class="bib-tema-hero">' +
      '<div class="bib-tema-hero-copy">' +
      '<p class="bib-kicker">Tema ' + esc(tema.numero) + ' · ' + esc(tema.duracao) + ' · modo ' + esc(rotuloModo) + '</p>' +
      '<h1>' + esc(tema.titulo) + '</h1>' +
      '<p class="bib-tema-subtitulo-grande">' + esc(tema.subtitulo) + '</p>' +
      '<p class="bib-lead">' + esc(tema.intro) + '</p>' +
      '<div class="bib-progresso-leve">' +
      '<span>' + p.feitos + ' de ' + p.total + ' capítulos visitados</span>' +
      '<span class="bib-track"><span style="width:' + p.pct + '%"></span></span>' +
      '</div>' +
      '<div class="atlas-universo-acoes" style="margin-top:14px">' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button>' +
      '</div>' +
      '</div>' +
      '<figure class="bib-tema-hero-arte">' +
      '<img src="' + esc(tema.imagem) + '" alt="Ambientação ilustrada de ' + esc(tema.titulo) + '">' +
      '</figure>' +
      '</header>' +
      '<section class="bib-capitulos ' + (tema.id === 'evolucao' ? 'bib-capitulos-linha' : '') + '" ' +
      'aria-labelledby="bibCapitulosTitulo">' +
      '<div class="bib-secao-titulo">' +
      '<p class="bib-kicker">Roteiro de ' + (modo === 'curioso' ? 'descoberta' : 'estudo') + '</p>' +
      '<h2 id="bibCapitulosTitulo">Capítulos disponíveis</h2>' +
      '<p>' + esc(descricaoModo) + '</p>' +
      '</div>' +
      '<div class="bib-cap-grid">' + cartoes + '</div>' +
      '</section>' +
      '<div class="bib-retorno-geral">' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + colecao.id) + '">← Voltar à matéria</a>' +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(RAIZ + 'biblioteca') + '">Biblioteca de matérias</a>' +
      '</div>' +
      '</div>';
  }

  function linhaDeCapitulos(colecao, tema, atual) {
    const caps = tema.capitulos || [];
    return '<ol class="bib-linha-capitulos" aria-label="Capítulos do tema">' +
      caps.map(function (cap) {
        const estado = cap === atual ? ' is-atual' : (jaVisitado(colecao.id, tema.id, cap.id) ? ' is-visitado' : '');
        const era = eraDe(cap);
        return '<li class="' + estado.trim() + '"' +
          (cap.era ? ' data-era="' + esc(cap.era) + '" data-era-label="' + esc(era) + '"' : '') + '>' +
          '<a href="' + esc(RAIZ + colecao.id + '/' + tema.id + '/' + cap.id) + '"' +
          (cap === atual ? ' aria-current="step"' : '') +
          ' aria-label="Capítulo ' + cap.numero + ': ' + esc(cap.titulo) + '">' + dois(cap.numero) + '</a>' +
          '</li>';
      }).join('') + '</ol>';
  }

  function blocoDeTexto(bloco, indice) {
    return '<article class="bib-bloco">' +
      '<span class="bib-bloco-marcador" aria-hidden="true">' + dois(indice + 1) + '</span>' +
      '<div><h3>' + esc(bloco.titulo) + '</h3><p>' + esc(bloco.texto) + '</p></div>' +
      '</article>';
  }

  function primeiraFrase(texto) {
    const t = String(texto || '').trim();
    const m = t.match(/.+?[.!?](\s|$)/);
    return m ? m[0].trim() : t;
  }

  function blocoResumoCurioso(capitulo) {
    const itens = (capitulo.blocos || []).map(function (bloco) {
      return '<li><strong>' + esc(bloco.titulo) + ':</strong> ' + esc(primeiraFrase(bloco.texto)) + '</li>';
    }).join('');
    return '<section class="bib-painel bib-resumo-curioso" aria-labelledby="bibResumoTitulo">' +
      '<p class="bib-kicker">Resumo rápido</p>' +
      '<h2 id="bibResumoTitulo">O essencial deste capítulo</h2>' +
      '<ul class="bib-resumo-lista">' + itens + '</ul>' +
      '</section>';
  }

  function blocoCompletoDetalhes(capitulo) {
    const blocos = (capitulo.blocos || []).map(blocoDeTexto).join('');
    return '<details class="bib-detalhes-completos">' +
      '<summary>Ver explicação completa</summary>' +
      '<div class="bib-blocos" aria-label="Explicação completa">' + blocos + '</div>' +
      '</details>';
  }

  function blocoComponentes(capitulo) {
    if (!Array.isArray(capitulo.componentes) || !capitulo.componentes.length) return '';
    return '<section class="bib-painel bib-componentes" aria-labelledby="bibComponentesTitulo">' +
      '<p class="bib-kicker">Mapa da ilustração</p>' +
      '<h2 id="bibComponentesTitulo">Peças e funções</h2>' +
      '<ol>' + capitulo.componentes.map(function (item) {
        return '<li><span class="bib-componente-numero">' + item.numero + '</span>' +
          '<span><b>' + esc(item.nome) + '</b> — ' + esc(item.funcao) + '</span></li>';
      }).join('') + '</ol>' +
      '</section>';
  }

  function blocoDiagrama(capitulo) {
    if (!capitulo.diagrama) return '';
    return '<figure class="bib-diagrama">' +
      '<img src="' + esc(capitulo.diagrama) + '" alt="Diagrama de apoio: ' + esc(capitulo.titulo) + '" loading="lazy">' +
      '<figcaption>Diagrama de apoio — observe as partes e as ligações antes de continuar.</figcaption>' +
      '</figure>';
  }

  function blocoVocabulario(capitulo, modo) {
    if (!Array.isArray(capitulo.vocabulario) || !capitulo.vocabulario.length) return '';
    const titulo = modo === 'curioso' ? 'Palavras-chave' : 'Vocabulário';
    const kicker = modo === 'curioso' ? 'Para guardar' : 'Palavras do capítulo';
    return '<section class="bib-painel bib-vocabulario" aria-labelledby="bibVocabularioTitulo">' +
      '<p class="bib-kicker">' + kicker + '</p>' +
      '<h2 id="bibVocabularioTitulo">' + titulo + '</h2>' +
      '<dl>' + capitulo.vocabulario.map(function (item) {
        return '<dt>' + esc(item.termo) + '</dt><dd>' + esc(item.definicao) + '</dd>';
      }).join('') + '</dl>' +
      '</section>';
  }

  function blocoPergunta(pergunta, modo) {
    if (!pergunta || !Array.isArray(pergunta.opcoes)) return '';
    const kicker = modo === 'curioso' ? 'Desafio rápido' : 'Verificação de estudo';
    const ajuda = modo === 'curioso'
      ? 'Escolha uma alternativa e veja na hora por que ela faz sentido.'
      : 'Escolha uma alternativa. A explicação aparece em seguida para ajudar na revisão.';
    const opcoes = pergunta.opcoes.map(function (opcao, i) {
      return '<button class="bib-opcao" type="button" data-bib-acao="responder" data-indice="' + i + '" aria-pressed="false">' +
        '<span class="bib-opcao-letra">' + LETRAS[i] + '</span>' +
        '<span>' + esc(opcao.texto) + '</span>' +
        '</button>';
    }).join('');
    return '<section class="bib-pergunta" aria-labelledby="bibPerguntaTitulo">' +
      '<p class="bib-kicker">' + kicker + '</p>' +
      '<h2 id="bibPerguntaTitulo">' + esc(pergunta.enunciado) + '</h2>' +
      '<p class="bib-pergunta-ajuda">' + ajuda + '</p>' +
      '<div class="bib-opcoes" role="group" aria-label="Alternativas da pergunta">' + opcoes + '</div>' +
      '<div class="bib-feedback" hidden></div>' +
      '<p class="bib-feedback-sr sr-only" role="status" aria-live="polite"></p>' +
      '</section>';
  }

  function embaralhar(lista) {
    const arr = lista.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function blocoDesafioVocab(capitulo) {
    const vocab = Array.isArray(capitulo.vocabulario) ? capitulo.vocabulario.filter(function (v) { return v && v.termo && v.definicao; }) : [];
    if (vocab.length < 2) return '';
    const itens = vocab.slice(0, 2).map(function (alvo) {
      const outros = vocab.filter(function (v) { return v.termo !== alvo.termo; }).map(function (v) { return v.termo; });
      const opcoes = embaralhar([alvo.termo].concat(outros.slice(0, 2)));
      return '<div class="bib-desafio-item" data-resposta="' + esc(alvo.termo) + '">' +
        '<p class="bib-desafio-definicao"><strong>Definição:</strong> ' + esc(alvo.definicao) + '</p>' +
        '<div class="bib-desafio-opcoes">' + opcoes.map(function (termo) {
          return '<button type="button" class="bib-opcao bib-opcao-pequena" data-bib-acao="desafio-vocab" data-termo="' + esc(termo) + '">' +
            '<span>' + esc(termo) + '</span></button>';
        }).join('') + '</div>' +
        '<p class="bib-desafio-feedback" aria-live="polite"></p>' +
      '</div>';
    }).join('');
    return '<section class="bib-painel bib-desafio" aria-labelledby="bibDesafioTitulo">' +
      '<p class="bib-kicker">Jogo rápido</p>' +
      '<h2 id="bibDesafioTitulo">Combine o termo</h2>' +
      '<p class="bib-pergunta-ajuda">Leia a definição e escolha o termo certo. É um jeito rápido de fixar as ideias do capítulo.</p>' +
      itens +
      '</section>';
  }

  function responderDesafioVocab(botao) {
    const item = botao.closest('.bib-desafio-item');
    if (!item || item.dataset.respondido === 'true') return;
    const resposta = item.dataset.resposta || '';
    const escolha = botao.dataset.termo || '';
    const acertou = escolha === resposta;
    item.dataset.respondido = 'true';
    item.querySelectorAll('[data-bib-acao="desafio-vocab"]').forEach(function (b) {
      b.disabled = true;
      if (b.dataset.termo === resposta) b.classList.add('is-resposta');
      if (b === botao && !acertou) b.classList.add('is-incorreta');
      if (b === botao && acertou) b.classList.add('is-correta');
    });
    const fb = item.querySelector('.bib-desafio-feedback');
    if (fb) {
      fb.className = 'bib-desafio-feedback ' + (acertou ? 'is-correta' : 'is-revisao');
      fb.textContent = acertou ? 'Boa! Você conectou o termo à ideia certa.' : 'Quase. O termo correto era: ' + resposta + '.';
    }
  }

  function responderDesafioOrdem(botao) {
    const item = botao.closest('.bib-desafio-item');
    if (!item || item.dataset.respondido === 'true') return;
    const resposta = item.dataset.resposta || '';
    const escolha = botao.dataset.valor || '';
    const acertou = escolha === resposta;
    item.dataset.respondido = 'true';
    item.querySelectorAll('[data-bib-acao="desafio-ordem"]').forEach(function (b) {
      b.disabled = true;
      if (b.dataset.valor === resposta) b.classList.add('is-resposta');
      if (b === botao && !acertou) b.classList.add('is-incorreta');
      if (b === botao && acertou) b.classList.add('is-correta');
    });
    const fb = item.querySelector('.bib-desafio-feedback');
    if (fb) {
      fb.className = 'bib-desafio-feedback ' + (acertou ? 'is-correta' : 'is-revisao');
      fb.textContent = acertou ? 'Isso! Você percebeu a sequência do capítulo.' : 'Boa tentativa. A resposta certa era: ' + resposta + '.';
    }
  }

  function blocoDesafioOrdem(capitulo) {
    const blocos = Array.isArray(capitulo.blocos) ? capitulo.blocos : [];
    if (blocos.length < 3) return '';
    const primeiro = blocos[0].titulo;
    const opcoes = embaralhar(blocos.map(function (b) { return b.titulo; })).slice(0, 3);
    if (opcoes.indexOf(primeiro) === -1) { opcoes[0] = primeiro; }
    const embaralhadas = embaralhar(opcoes);
    return '<section class="bib-painel bib-desafio" aria-labelledby="bibDesafioOrdemTitulo">' +
      '<p class="bib-kicker">Desafio rápido</p>' +
      '<h2 id="bibDesafioOrdemTitulo">Qual ideia vem primeiro?</h2>' +
      '<p class="bib-pergunta-ajuda">Olhe para os tópicos do capítulo e escolha qual deles abre a explicação.</p>' +
      '<div class="bib-desafio-item" data-resposta="' + esc(primeiro) + '">' +
      '<div class="bib-desafio-opcoes">' + embaralhadas.map(function (titulo) {
        return '<button type="button" class="bib-opcao bib-opcao-pequena" data-bib-acao="desafio-ordem" data-valor="' + esc(titulo) + '">' +
          '<span>' + esc(titulo) + '</span></button>';
      }).join('') + '</div>' +
      '<p class="bib-desafio-feedback" aria-live="polite"></p>' +
      '</div></section>';
  }

  function navegacaoCapitulo(colecao, tema, capitulo, indice) {
    const caps = tema.capitulos || [];
    const anterior = caps[indice - 1];
    const proximo = caps[indice + 1];
    const base = RAIZ + colecao.id + '/' + tema.id;
    const anteriorHtml = anterior
      ? '<a class="bib-btn bib-btn-quiet" href="' + esc(base + '/' + anterior.id) + '">← Capítulo anterior</a>'
      : '<span class="bib-btn is-bloqueado" aria-disabled="true">← Capítulo anterior</span>';
    const proximoHtml = proximo
      ? '<a class="bib-btn bib-btn-principal" href="' + esc(base + '/' + proximo.id) + '">Próximo capítulo →</a>'
      : '<span class="bib-btn is-bloqueado" aria-disabled="true">Você chegou ao último capítulo</span>';
    const retornoFinal = proximo
      ? ''
      : '<a class="bib-btn bib-btn-principal" href="' + esc(base) + '">Voltar ao tema →</a>';
    return '<nav class="bib-nav-capitulo" aria-label="Navegação entre capítulos">' +
      anteriorHtml +
      '<a class="bib-btn bib-btn-quiet" href="' + esc(base) + '">Índice do tema</a>' +
      proximoHtml + retornoFinal +
      '</nav>';
  }

  function renderizarCapitulo(colecao, tema, capitulo) {
    registrarVisita(colecao.id, tema.id, capitulo.id);
    const caps = tema.capitulos || [];
    const indice = caps.indexOf(capitulo);
    const p = Progresso(colecao, tema);
    perguntaAtual = capitulo.pergunta || null;
    leituraAtiva = true;
    const modo = modoAtual();
    const rotuloModo = modo === 'curioso' ? 'Curioso' : 'Aluno';
    const era = eraDe(capitulo);

    const blocosCompletos = (capitulo.blocos || []).map(blocoDeTexto).join('');
    const conteudoPrincipal = modo === 'curioso'
      ? (
        blocoResumoCurioso(capitulo) +
        (capitulo.curiosidade ? '<aside class="bib-curiosidade"><p class="bib-kicker">' + esc(capitulo.curiosidade.titulo) + '</p><p>' + esc(capitulo.curiosidade.texto) + '</p></aside>' : '') +
        (capitulo.destaque ? '<aside class="bib-destaque"><p class="bib-kicker">' + esc(capitulo.destaque.titulo) + '</p><p>' + esc(capitulo.destaque.texto) + '</p></aside>' : '') +
        blocoComponentes(capitulo) +
        blocoDiagrama(capitulo) +
        blocoDesafioVocab(capitulo) +
        blocoDesafioOrdem(capitulo) +
        blocoPergunta(capitulo.pergunta, modo) +
        blocoCompletoDetalhes(capitulo) +
        blocoVocabulario(capitulo, modo)
      )
      : (
        '<section class="bib-blocos" aria-label="Tópicos do capítulo">' + blocosCompletos + '</section>' +
        blocoComponentes(capitulo) +
        blocoDiagrama(capitulo) +
        (capitulo.destaque ? '<aside class="bib-destaque"><p class="bib-kicker">' + esc(capitulo.destaque.titulo) + '</p><p>' + esc(capitulo.destaque.texto) + '</p></aside>' : '') +
        (capitulo.curiosidade ? '<aside class="bib-curiosidade"><p class="bib-kicker">' + esc(capitulo.curiosidade.titulo) + '</p><p>' + esc(capitulo.curiosidade.texto) + '</p></aside>' : '') +
        blocoVocabulario(capitulo, modo) +
        blocoPergunta(capitulo.pergunta, modo)
      );

    biblioteca.innerHTML = trilha(colecao, tema, capitulo) +
      '<div class="bib-view bib-capitulo bib-tema--' + esc(tema.cor || tema.id) + '" ' +
      'data-colecao="' + esc(colecao.id) + '" data-tema="' + esc(tema.id) + '" ' +
      'data-capitulo="' + esc(capitulo.id) + '"' +
      (capitulo.era ? ' data-era="' + esc(capitulo.era) + '"' : '') + '>' +
      '<div class="bib-leitura-rail" aria-hidden="true"><span id="bibBarraLeitura"></span></div>' +
      '<header class="bib-cap-header">' +
      '<p class="bib-kicker">' + esc(tema.titulo) + ' · Capítulo ' + capitulo.numero + ' de ' + caps.length + ' · modo ' + esc(rotuloModo) + '</p>' +
      '<h1>' + esc(capitulo.titulo) + '</h1>' +
      '<p class="bib-lead">' + esc(capitulo.intro) + '</p>' +
      linhaDeCapitulos(colecao, tema, capitulo) +
      '<p class="bib-cap-progresso">Leitura: ' + p.feitos + ' de ' + p.total + ' capítulos visitados neste tema' +
      (era ? ' · ' + esc(era) : '') + '</p>' +
      '<div class="atlas-universo-acoes" style="margin-top:10px">' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button>' +
      '</div>' +
      '</header>' +
      '<figure class="bib-cap-imagem">' +
      '<img src="' + esc(capitulo.imagem) + '" alt="Ilustração do capítulo: ' + esc(capitulo.titulo) + '">' +
      '<figcaption>' + esc(tema.titulo) + ' · representação visual do capítulo</figcaption>' +
      '</figure>' +
      '<div class="bib-cap-layout">' +
      '<div class="bib-conteudo-principal">' +
      conteudoPrincipal +
      navegacaoCapitulo(colecao, tema, capitulo, indice) +
      '</div>' +
      '<aside class="bib-lateral" aria-label="Resumo do capítulo">' +
      '<div class="bib-lateral-cartao">' +
      '<p class="bib-kicker">Neste capítulo</p>' +
      '<ol>' + (capitulo.blocos || []).map(function (b) { return '<li>' + esc(b.titulo) + '</li>'; }).join('') + '</ol>' +
      '<a href="' + esc(RAIZ + colecao.id + '/' + tema.id) + '">Ver índice do tema <span aria-hidden="true">↗</span></a>' +
      '</div>' +
      '<div class="bib-lateral-cartao" style="margin-top:14px">' +
      '<p class="bib-kicker">Modo de estudo</p>' +
      '<p style="margin:0 0 10px;color:var(--bib-suave);font-size:.82rem;line-height:1.55">' + (modo === 'curioso' ? 'Resumo, curiosidades e desafios rápidos.' : 'Explicação completa, exemplos e revisão.') + '</p>' +
      '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar para ' + (modo === 'curioso' ? 'Aluno' : 'Curioso') + '</button>' +
      '</div>' +
      '</aside>' +
      '</div>' +
      '</div>';
  }

  /* ---------------- Interação da pergunta ---------------- */

  function responder(botao) {
    const grupo = botao.closest('.bib-pergunta');
    if (!grupo || grupo.dataset.respondido === 'true' || !perguntaAtual) return;

    const indice = Number(botao.dataset.indice);
    const escolhida = perguntaAtual.opcoes[indice];
    if (!escolhida) return;
    const correta = perguntaAtual.opcoes.find(function (o) { return o.correta; }) || escolhida;

    grupo.dataset.respondido = 'true';
    grupo.querySelectorAll('.bib-opcao').forEach(function (item, i) {
      item.disabled = true;
      item.setAttribute('aria-pressed', 'false');
      if (i === indice) item.classList.add(escolhida.correta ? 'is-correta' : 'is-incorreta');
      if (perguntaAtual.opcoes[i].correta) item.classList.add('is-resposta');
    });

    const titulo = escolhida.correta
      ? 'Correto.'
      : 'Ainda não — e tudo bem.';
    const explicacao = escolhida.correta ? escolhida.porque : correta.porque;
    const observacao = escolhida.correta ? '' :
      '<p><em>Sua escolha:</em> ' + esc(escolhida.texto) + '. ' + esc(escolhida.porque) + '</p>';

    const feedback = grupo.querySelector('.bib-feedback');
    feedback.className = 'bib-feedback ' + (escolhida.correta ? 'is-correta' : 'is-revisao');
    feedback.innerHTML = '<p class="bib-feedback-titulo">' + titulo + '</p>' +
      '<p><b>Resposta correta:</b> ' + esc(correta.texto) + '</p>' +
      '<p>' + esc(explicacao) + '</p>' + observacao;
    feedback.hidden = false;
    feedback.setAttribute('tabindex', '-1');

    const sr = grupo.querySelector('.bib-feedback-sr');
    if (sr) sr.textContent = titulo + ' Resposta correta: ' + correta.texto + ' ' + explicacao;

    const vista = biblioteca.querySelector('.bib-view');
    if (window.dispatchEvent && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('memoria:progresso', {
        detail: {
          origem: 'biblioteca',
          tipo: 'avaliacao',
          colecao: vista ? vista.dataset.colecao : null,
          tema: vista ? vista.dataset.tema : null,
          capitulo: vista ? vista.dataset.capitulo : null,
          correta: escolhida.correta
        }
      }));
    }

    try { feedback.focus({ preventScroll: true }); } catch (e) { feedback.focus(); }
  }

  /* ---------------- Indicador de leitura da página ---------------- */

  function atualizarBarraLeitura() {
    quadroLeitura = 0;
    const barra = $('bibBarraLeitura');
    if (!barra || !leituraAtiva || biblioteca.hidden) return;
    const artigo = biblioteca.querySelector('.bib-capitulo');
    if (!artigo) return;
    const rect = artigo.getBoundingClientRect();
    const distancia = rect.height - window.innerHeight;
    const pct = distancia <= 0 ? 100 : Math.max(0, Math.min(100, (-rect.top / distancia) * 100));
    barra.style.width = pct.toFixed(1) + '%';
  }

  function agendarLeitura() {
    if (!leituraAtiva || biblioteca.hidden || quadroLeitura) return;
    quadroLeitura = window.requestAnimationFrame(atualizarBarraLeitura);
  }

  /* ---------------- Inicialização ---------------- */

  function init() {
    if (!COLECOES.length) return;
    main = $('conteudo');
    biblioteca = $('biblioteca');
    if (!main || !biblioteca) return;

    secoesOrigem = Array.from(main.children).filter(function (no) { return no !== biblioteca; });
    estadosOcultacao = secoesOrigem.map(function (no) { return no.hidden; });

    biblioteca.addEventListener('click', function (evento) {
      const link = evento.target.closest('a[href^=""#/""]');
      if (link) {
        const cabecalho = siteHeader;
        const menu = menuToggle;
        if (cabecalho) cabecalho.classList.remove('menu-aberto');
        if (menu) {
          menu.setAttribute('aria-expanded', 'false');
          menu.setAttribute('aria-label', 'Abrir menu');
        }
      }
      const acaoPlataforma = evento.target.closest('[data-acao-plataforma]');
      if (acaoPlataforma && acaoPlataforma.dataset.acaoPlataforma === 'trocar-modo') {
        evento.preventDefault();
        if (window.PLATAFORMA_APP && window.PLATAFORMA_APP.abrirEntrada) window.PLATAFORMA_APP.abrirEntrada();
        return;
      }
      const alvo = evento.target.closest('[data-bib-acao]');
      if (!alvo) return;
      if (alvo.dataset.bibAcao === 'responder') responder(alvo);
      if (alvo.dataset.bibAcao === 'desafio-vocab') responderDesafioVocab(alvo);
      if (alvo.dataset.bibAcao === 'desafio-ordem') responderDesafioOrdem(alvo);
    });

    window.addEventListener('hashchange', processarRota);
    window.addEventListener('scroll', agendarLeitura, { passive: true });
    window.addEventListener('resize', agendarLeitura);
    processarRota();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
