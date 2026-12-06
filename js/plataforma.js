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
      document.body.dataset.contexto = 'jornada';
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

    const secoesJornada = ['capa','inicio','prologo','mapa','jornada','linha-do-tempo','glossario','comparacao','conquistas','medalhas','conclusao','fontes'];
    if (document.body.dataset.contexto === 'jornada' && hash && secoesJornada.indexOf(hash) !== -1) {
      document.body.classList.remove('biblioteca-ativa');
      document.body.classList.remove('atlas-ativa');
      const biblioteca = $('biblioteca');
      if (biblioteca) biblioteca.hidden = true;
      secoesJornada.forEach(function (id) {
        const sec = $(id);
        if (sec) { sec.hidden = false; sec.style.removeProperty('display'); }
      });
      document.body.classList.add('jornada-memoria-ativa');
      return true;
    }

    const ehBiblioteca = hash.indexOf('biblioteca') === 0 || hash.indexOf('bibliotecas') === 0;
    const ehMateria = !!(partes[0] && ((window.PLATAFORMA && (window.PLATAFORMA.materias||[]).some(function(m){return m.id===partes[0];})) || (window.BIBLIOTECA_COLECOES||[]).some(function(c){return c.id===partes[0];})));
    if (ehBiblioteca || ehMateria) document.body.dataset.contexto = 'biblioteca';
    if (hash === '' || hash === 'capa' || hash === 'inicio') document.body.dataset.contexto = 'home';

    /* Na home/plataforma, a Jornada da Memória fica preservada mas só aparece no contexto da jornada. */
    if (document.body.dataset.contexto !== 'jornada' && !ehBiblioteca && !ehMateria) {
      const memoriaSecoes = ['prologo','mapa','jornada','linha-do-tempo','glossario','comparacao','conquistas','medalhas','conclusao','fontes'];
      memoriaSecoes.forEach(function (id) {
        const sec = document.getElementById(id);
        if (sec) { sec.hidden = true; }
      });
      ['capa','inicio'].forEach(function (id) {
        const sec = document.getElementById(id);
        if (sec) { sec.hidden = false; sec.style.removeProperty('display'); }
      });
      document.body.dataset.contexto = 'home';
    }

    return false;
  }

  function normalizarTexto(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }

  function capituloAtualJornada(){
    const data = window.MEMORIA_DATA;
    if(!data || !Array.isArray(data.CAPITULOS)) return null;
    const kicker = ((document.getElementById('chapterKicker') || document.getElementById('stageChapter') || {})).textContent || '';
    const m = kicker.match(/Fase\s+(\d+)/i);
    const n = m ? Number(m[1]) : 0;
    if(n>0) return data.CAPITULOS.find(function(c){ return Number(c.numero) === n; }) || null;
    const titulo = ((document.getElementById('chapterTitle') || document.querySelector('.stage-titulo') || {})).textContent || '';
    return data.CAPITULOS.find(function(c){ return normalizarTexto(c.titulo) === normalizarTexto(titulo); }) || null;
  }

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];}); }
  function embaralhar(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; }
    return a;
  }

  function renderPainelJornada(){
    const host = document.getElementById('painelModoJornada');
    if(!host) return;
    const ativa = (location.hash || '').replace(/^#\/?/, '').indexOf('jornada-memoria') === 0;
    host.hidden = !ativa;
    if(!ativa) return;
    const modo = obterModo();
    const cap = capituloAtualJornada();
    if(!cap){ host.innerHTML = '<div class="painel-modo-inner"><p class="bib-kicker">Modo de estudo</p><h2>Explore a jornada no seu ritmo</h2><p>Abra uma fase no mapa para ver atividades e orientações do modo ' + (modo==='curioso'?'Curioso':'Aluno') + '.</p></div>'; return; }

    const pergunta = cap.pergunta || (cap.perguntas && cap.perguntas[0]) || null;
    const curiosidade = (cap.curiosidades && cap.curiosidades[0]) || null;
    const blocos = (cap.blocos || []).map(function(b){ return '<li><strong>'+esc(b.titulo)+':</strong> '+esc((b.texto||'').split(/(?<=[.!?])\s/)[0]||'')+'</li>'; }).join('');
    const termos = (cap.termos || []).slice(0,3);
    const gloss = (window.MEMORIA_DATA && window.MEMORIA_DATA.GLOSSARIO || []).filter(function(g){ return termos.indexOf(g.termo) !== -1; });
    const jogoTermos = gloss.length ? gloss.map(function(g){
      const opcoes = embaralhar([g.termo].concat(embaralhar((window.MEMORIA_DATA.GLOSSARIO||[]).filter(function(x){return x.termo!==g.termo;}).map(function(x){return x.termo;})).slice(0,2)));
      return '<div class="bib-desafio-item" data-resposta="'+esc(g.termo)+'"><p class="bib-desafio-definicao"><strong>Definição:</strong> '+esc(g.definicao)+'</p><div class="bib-desafio-opcoes">'+opcoes.map(function(t){return '<button type="button" class="bib-opcao bib-opcao-pequena" data-jogo-jornada="termo" data-termo="'+esc(t)+'"><span>'+esc(t)+'</span></button>';}).join('')+'</div><p class="bib-desafio-feedback" aria-live="polite"></p></div>';
    }).join('') : '';

    let html = '<div class="painel-modo-inner">';
    html += '<div class="painel-modo-topo"><div><p class="bib-kicker">Memória Magnética · modo ' + (modo==='curioso'?'Curioso':'Aluno') + '</p>';
    html += '<h2>' + esc(cap.titulo) + '</h2>';
    html += '<p class="painel-modo-lead">' + esc(cap.resumo || '') + '</p></div>';
    html += '<button class="bib-btn bib-btn-quiet" type="button" data-acao-plataforma="trocar-modo">Trocar modo</button></div>';

    if(modo === 'curioso'){
      html += '<div class="painel-modo-grid">';
      html += '<section class="bib-painel bib-resumo-curioso"><p class="bib-kicker">Resumo rápido</p><h3>O essencial da fase</h3><ul class="bib-resumo-lista">'+blocos+'</ul></section>';
      html += '<section class="bib-painel bib-destaque"><p class="bib-kicker">Curiosidade</p><h3>Para guardar</h3><p>' + esc((curiosidade && curiosidade.texto) || cap.fio || '') + '</p></section>';
      html += '</div>';
      if(pergunta){
        html += '<section class="bib-pergunta"><p class="bib-kicker">Desafio rápido</p><h3>' + esc(pergunta.enunciado || pergunta.pergunta || '') + '</h3><div class="bib-opcoes">';
        (pergunta.opcoes||[]).forEach(function(op, i){
          const texto = (op && typeof op === 'object') ? (op.texto || op.label || '') : String(op || '');
          const ok = (typeof op === 'object' && op.correta === true) ? true : (i === pergunta.correta);
          const explic = (op && op.porque) || pergunta.explicacao || '';
          html += '<button type="button" class="bib-opcao" data-jogo-jornada="quiz" data-correta="'+(ok?'1':'0')+'" data-explicacao="'+esc(explic)+'"><span class="bib-opcao-letra">'+String.fromCharCode(65+i)+'</span><span>'+esc(texto)+'</span></button>';
        });
        html += '</div><div class="bib-feedback" hidden></div></section>';
      }
      if(jogoTermos){
        html += '<section class="bib-painel bib-desafio"><p class="bib-kicker">Jogo rápido</p><h3>Combine o termo da fase</h3><p class="bib-pergunta-ajuda">Ligue a definição ao termo certo. É um jeito rápido de fixar a ideia.</p>'+jogoTermos+'</section>';
      }
      html += '<details class="bib-detalhes-completos"><summary>Ver foco de estudo completo</summary><p style="color:var(--bib-suave);line-height:1.7">No modo Aluno, esta mesma fase traz a leitura completa, detalhes e revisão mais aprofundada. Você pode trocar de modo quando quiser.</p></details>';
    } else {
      html += '<div class="painel-modo-grid">';
      html += '<section class="bib-painel"><p class="bib-kicker">Guia do Aluno</p><h3>Como estudar esta fase</h3><ul class="bib-resumo-lista">'+blocos+'</ul></section>';
      html += '<section class="bib-painel"><p class="bib-kicker">Foco de revisão</p><h3>Pontos para observar</h3><ul class="bib-resumo-lista">' +
        '<li><strong>Ideia central:</strong> ' + esc(cap.resumo||'') + '</li>' +
        '<li><strong>Conexão:</strong> ' + esc(cap.fio||'') + '</li>' +
        '<li><strong>Prática:</strong> responda às perguntas da fase e confira a explicação de cada resposta.</li>' +
        '</ul></section>';
      html += '</div>';
      if(pergunta){
        html += '<section class="bib-pergunta"><p class="bib-kicker">Verificação de estudo</p><h3>' + esc(pergunta.enunciado || pergunta.pergunta || '') + '</h3><div class="bib-opcoes">';
        (pergunta.opcoes||[]).forEach(function(op, i){
          const texto = (op && typeof op === 'object') ? (op.texto || op.label || '') : String(op || '');
          const ok = (typeof op === 'object' && op.correta === true) ? true : (i === pergunta.correta);
          const explic = (op && op.porque) || pergunta.explicacao || '';
          html += '<button type="button" class="bib-opcao" data-jogo-jornada="quiz" data-correta="'+(ok?'1':'0')+'" data-explicacao="'+esc(explic)+'"><span class="bib-opcao-letra">'+String.fromCharCode(65+i)+'</span><span>'+esc(texto)+'</span></button>';
        });
        html += '</div><div class="bib-feedback" hidden></div></section>';
      }
    }
    html += '</div>';
    host.innerHTML = html;
  }

  function wirePainelJornada(){
    let host = document.getElementById('painelModoJornada');
    const jornada = document.getElementById('jornada');
    if(!host){
      if(!jornada) return;
      host = document.createElement('section');
      host.id = 'painelModoJornada';
      host.className = 'painel-modo-jornada';
      host.hidden = true;
    }
    if (jornada) {
      const ancora = jornada.querySelector('.stage-top') || jornada.firstChild;
      if (ancora && host.parentNode !== jornada) {
        jornada.insertBefore(host, ancora);
      } else if (!host.parentNode) {
        jornada.insertBefore(host, jornada.firstChild);
      }
    } else if (!host.parentNode) {
      return;
    }
    host.addEventListener('click', function(ev){
      const btn = ev.target.closest('[data-jogo-jornada]');
      if(!btn) return;
      if(btn.dataset.jogoJornada === 'termo'){
        const item = btn.closest('.bib-desafio-item');
        if(!item || item.dataset.respondido === 'true') return;
        const resposta = item.dataset.resposta || '';
        const escolha = btn.dataset.termo || '';
        const ok = escolha === resposta;
        item.dataset.respondido = 'true';
        item.querySelectorAll('[data-jogo-jornada="termo"]').forEach(function(b){
          b.disabled = true;
          if(b.dataset.termo === resposta) b.classList.add('is-resposta');
          if(b === btn && ok) b.classList.add('is-correta');
          if(b === btn && !ok) b.classList.add('is-incorreta');
        });
        const fb = item.querySelector('.bib-desafio-feedback');
        if(fb){ fb.className = 'bib-desafio-feedback ' + (ok?'is-correta':'is-revisao'); fb.textContent = ok ? 'Boa! Você conectou o termo certo.' : 'Quase. O termo correto era: ' + resposta + '.'; }
      }
      if(btn.dataset.jogoJornada === 'quiz'){
        const box = btn.closest('.bib-pergunta');
        if(!box || box.dataset.respondido === 'true') return;
        box.dataset.respondido = 'true';
        const ok = btn.dataset.correta === '1';
        box.querySelectorAll('[data-jogo-jornada="quiz"]').forEach(function(b){
          b.disabled = true;
          if(b.dataset.correta === '1') b.classList.add('is-resposta');
          if(b === btn && ok) b.classList.add('is-correta');
          if(b === btn && !ok) b.classList.add('is-incorreta');
        });
        const fb = box.querySelector('.bib-feedback');
        if(fb){ fb.hidden = false; fb.className = 'bib-feedback ' + (ok?'is-correta':'is-revisao'); fb.innerHTML = '<p class="bib-feedback-titulo">' + (ok?'Correto!':'Boa tentativa.') + '</p><p>' + esc(btn.dataset.explicacao||'') + '</p>'; }
      }
    });

    const stage = document.getElementById('stageContent');
    if(stage && !stage.__painelModoObs){
      const obs = new MutationObserver(function(){ renderPainelJornada(); });
      obs.observe(stage, { childList:true, subtree:true, characterData:true });
      stage.__painelModoObs = obs;
    }
    window.addEventListener('hashchange', renderPainelJornada);
    window.addEventListener('plataforma:modo', renderPainelJornada);
    document.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-acao-plataforma="trocar-modo"]');
      if (!btn) return;
      ev.preventDefault();
      abrirEntrada();
    });
    renderPainelJornada();
    setTimeout(renderPainelJornada, 300);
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
    wirePainelJornada();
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
