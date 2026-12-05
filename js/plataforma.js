/* Plataforma — modo de aprendizagem, tela inicial e integrações de navegação.
   Não substitui a jornada/biblioteca existentes: coordena a experiência. */
(function () {
  'use strict';

  const P = window.PLATAFORMA || {};
  const MODOS = P.modos || {};
  const CHAVE = P.storageKey || 'plataforma-modo-v1';
  const $ = function (id) { return document.getElementById(id); };

  function lerModo() {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo && MODOS[salvo]) return salvo;
    } catch (e) { /* sem persistência */ }
    return '';
  }

  function salvarModo(modo) {
    try { localStorage.setItem(CHAVE, modo); } catch (e) { /* segue sem persistir */ }
  }

  let modoAtual = lerModo();

  function obterModo() {
    return modoAtual && MODOS[modoAtual] ? modoAtual : (P.modoPadrao || 'aluno');
  }

  function definirModo(modo, opcoes) {
    if (!MODOS[modo]) return;
    modoAtual = modo;
    salvarModo(modo);
    document.body.dataset.modo = modo;
    document.body.classList.toggle('modo-aluno', modo === 'aluno');
    document.body.classList.toggle('modo-curioso', modo === 'curioso');
    atualizarUI();
    window.dispatchEvent(new CustomEvent('plataforma:modo', { detail: { modo: modo } }));
    if (opcoes && opcoes.redirecionar) {
      const alvo = opcoes.destino || '#/biblioteca';
      location.hash = alvo;
    }
    if (opcoes && opcoes.fecharEntrada) fecharEntrada();
  }

  function atualizarUI() {
    const modo = obterModo();
    const meta = MODOS[modo] || MODOS.aluno;
    document.querySelectorAll('[data-modo-atual]').forEach(function (no) {
      no.textContent = meta.nome;
    });
    document.querySelectorAll('[data-modo-descricao]').forEach(function (no) {
      no.textContent = meta.descricao;
    });
    document.querySelectorAll('[data-escolher-modo]').forEach(function (btn) {
      const ativo = btn.dataset.escolherModo === modo;
      btn.classList.toggle('is-ativo', ativo);
      btn.setAttribute('aria-pressed', String(ativo));
    });
    const indicador = $('modoIndicador');
    if (indicador) {
      indicador.textContent = meta.nome;
      indicador.setAttribute('title', 'Modo atual: ' + meta.nome + '. Clique para trocar.');
      indicador.setAttribute('aria-label', 'Modo atual: ' + meta.nome + '. Trocar modo.');
    }
    atualizarFecharEntrada();
  }

  function atualizarFecharEntrada() {
    const fechar = $('fecharEntradaModo');
    if (fechar) fechar.hidden = !modoAtual;
  }

  function abrirEntrada() {
    const entrada = $('entradaModo');
    if (!entrada) return;
    entrada.hidden = false;
    entrada.classList.add('is-aberta');
    document.body.classList.add('entrada-aberta');
    atualizarFecharEntrada();
    atualizarUI();
  }

  function fecharEntrada() {
    const entrada = $('entradaModo');
    if (!entrada) return;
    entrada.hidden = true;
    entrada.classList.remove('is-aberta');
    document.body.classList.remove('entrada-aberta');
  }

  function precisaEntrada() {
    return !modoAtual;
  }

  function rotaEhJornada() {
    const h = (location.hash || '').replace(/^#\/?/, '');
    return h === 'jornada-memoria' || h.indexOf('jornada-memoria/') === 0;
  }

  function aplicarJornadaMemoria(ativa) {
    document.body.classList.toggle('jornada-memoria-ativa', ativa);
    const secoes = ['capa', 'inicio', 'prologo', 'mapa', 'jornada', 'linha-do-tempo', 'glossario', 'comparacao', 'conquistas', 'medalhas', 'conclusao', 'fontes'];
    secoes.forEach(function (id) {
      const sec = $(id);
      if (!sec) return;
      if (ativa) {
        sec.hidden = false;
        sec.style.removeProperty('display');
      } else if (document.body.classList.contains('biblioteca-ativa')) {
        sec.hidden = true;
      } else {
        /* deixa o controle normal da página/rota atuar */
      }
    });
    const biblioteca = $('biblioteca');
    if (biblioteca && ativa) biblioteca.hidden = true;
  }

  function processarRotaPlataforma() {
    const hash = (location.hash || '').replace(/^#\/?/, '');
    const partes = hash.split('/').filter(Boolean);

    if (rotaEhJornada()) {
      aplicarJornadaMemoria(true);
      document.body.classList.remove('biblioteca-ativa');
      document.body.classList.remove('atlas-ativa');
      const biblioteca = $('biblioteca');
      if (biblioteca) biblioteca.hidden = true;
      /* mantém seções originais visíveis para a jornada */
      ['capa','inicio','prologo','mapa','jornada','linha-do-tempo','glossario','comparacao','conquistas','medalhas','conclusao','fontes'].forEach(function (id) {
        const sec = $(id);
        if (sec) { sec.hidden = false; sec.style.removeProperty('display'); }
      });
      document.title = 'Memória Magnética — Jornada de estudo';
      if (partes.length > 1) {
        const alvo = document.getElementById(partes[1]);
        if (alvo) {
          window.requestAnimationFrame(function () { alvo.scrollIntoView({ behavior: 'auto', block: 'start' }); });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return true;
    }

    aplicarJornadaMemoria(false);
    return false;
  }

  function init() {
    document.body.dataset.modo = obterModo();
    document.body.classList.toggle('modo-aluno', obterModo() === 'aluno');
    document.body.classList.toggle('modo-curioso', obterModo() === 'curioso');

    document.querySelectorAll('[data-escolher-modo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const modo = btn.dataset.escolherModo;
        const destino = precisaEntrada() ? '#/biblioteca' : (location.hash || '#/biblioteca');
        definirModo(modo, { fecharEntrada: precisaEntrada(), redirecionar: precisaEntrada(), destino: destino });
      });
    });

    const indicador = $('modoIndicador');
    if (indicador) {
      indicador.addEventListener('click', function () {
        const proximo = obterModo() === 'aluno' ? 'curioso' : 'aluno';
        definirModo(proximo);
      });
    }

    const abrirTroca = $('abrirTrocaModo');
    if (abrirTroca) {
      abrirTroca.addEventListener('click', function () {
        abrirEntrada();
      });
    }

    const fechar = $('fecharEntradaModo');
    if (fechar) {
      fechar.addEventListener('click', function () {
        if (modoAtual) fecharEntrada();
      });
    }

    window.addEventListener('hashchange', processarRotaPlataforma);
    window.addEventListener('plataforma:modo', function () {
      /* biblioteca.js re-renderiza ao receber hashchange/render manual; forçamos atualização suave */
      if (location.hash.indexOf('#/') === 0) {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    });

    atualizarUI();
    if (precisaEntrada()) abrirEntrada();
    processarRotaPlataforma();
  }

  window.PLATAFORMA_APP = {
    obterModo: obterModo,
    definirModo: definirModo,
    abrirEntrada: abrirEntrada,
    modoAtual: function () { return obterModo(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
