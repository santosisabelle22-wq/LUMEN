# CALMA AÍ! — Plataforma de Aprendizagem

Plataforma educativa estática sobre programação, computação e tecnologia, com dois modos de aprendizagem (**Aluno** e **Curioso**), biblioteca de matérias e conteúdos reaproveitados do projeto original.

**Link publicado (GitHub Pages):** https://kimberlyhurko-hue.github.io/memoria-magnetica/

## O que o projeto faz

- **Tela inicial “CALMA AÍ!”**: ao acessar, o usuário escolhe entre **Aluno** e **Curioso**. A escolha define como o conteúdo é apresentado e fica salva no navegador (com opção de trocar depois).
- **Modo Aluno**: foco em estudo aprofundado, com explicações completas, organização por capítulos, exemplos, vocabulário e verificação com explicação da resposta.
- **Modo Curioso**: foco em descoberta, com resumo rápido, curiosidades, linguagem objetiva, perguntas rápidas e jogos/desafios ligados ao conteúdo do capítulo.
- **Biblioteca de matérias** (`#/biblioteca`): cartões visuais para explorar matérias de programação/computação. A estrutura é modular e preparada para receber novas matérias e assuntos.
- **Matérias iniciais**:
  - **Introdução à Programação e à Computação** (com conteúdos disponíveis e tópicos planejados)
  - **Análise e Métodos para Sistemas** (estrutura planejada)
  - **Banco de Dados** (estrutura planejada)
  - **Lógica Computacional** (estrutura planejada)
  - **Back-end** (estrutura planejada)
- **Memória Magnética reaproveitada**: o conteúdo original não foi apagado. Ele virou um assunto dentro de *Introdução à Programação e à Computação*, acessível pela rota `#/jornada-memoria`, com suas fases, mapa, glossário, comparação, conquistas e referências.
- **Conteúdos de Tecnologia reaproveitados**: Inteligência Artificial, Evolução da Tecnologia e Robótica continuam disponíveis como assuntos com capítulos, ilustrações e perguntas.
- **Navegação livre**: o usuário pode voltar à biblioteca, trocar de matéria, abrir assuntos e alternar o modo sem perder o progresso salvo.

## Estrutura de navegação

`Tela inicial (CALMA AÍ!) → Aluno ou Curioso → Biblioteca de matérias → Matéria → Assunto → Conteúdo → Atividades / Jogos (Curioso)`

Rotas principais:

- `#/biblioteca` — biblioteca de matérias
- `#/introducao-computacao` — página da matéria
- `#/jornada-memoria` — Jornada da Memória (conteúdo reaproveitado)
- `#/tecnologia/ia`, `#/tecnologia/evolucao`, `#/tecnologia/robotica` — temas de tecnologia
- `#/tecnologia/<tema>/<capitulo>` — capítulo

## Estrutura de arquivos

```text
.
├── index.html                  Estrutura da plataforma, entrada CALMA AÍ!, jornada e modais
├── css/style.css               Identidade visual base e jornada
├── css/biblioteca.css          Biblioteca/temas/capítulos
├── css/atlas.css               Capa e cartões de matérias/assuntos
├── css/conquistas.css          Medalhas visuais
├── css/plataforma.css          Entrada CALMA AÍ!, modos e adaptações da plataforma
├── js/data.js                  Dados da Jornada da Memória
├── js/app.js                   Lógica da jornada original
├── js/plataforma-data.js       Modos e catálogo modular de matérias/assuntos
├── js/plataforma.js            Estado do modo, entrada CALMA AÍ! e rota da jornada
├── js/biblioteca-data.js       Coleção Tecnologia e Futuro (capítulos)
├── js/biblioteca.js            Roteador/renderizador da biblioteca e dos capítulos
├── js/atlas-data.js            Dados legados do atlas (mantidos por compatibilidade)
├── js/conquistas-data.js       Dados das medalhas
├── js/conquistas.js            Lógica das medalhas
├── assets/images/              Ilustrações da jornada, atlas e tecnologia
├── docs/DIRECAO_ARTISTICA.md   Referência visual
├── docs/BIBLIOTECA.md          Formato dos dados e expansão
└── .nojekyll                   GitHub Pages sem Jekyll
```

## Como executar localmente

Projeto estático (sem build e sem dependências). Abra `index.html` ou use um servidor estático:

```powershell
# Exemplo (PowerShell) usando um servidor simples local
# Abra index.html no navegador ou sirva a pasta com a ferramenta de sua preferência.
```

## Como expandir

- **Novas matérias/assuntos**: edite `js/plataforma-data.js` (estrutura modular com status `disponivel`/`planejado`).
- **Novos capítulos de coleção**: edite `js/biblioteca-data.js`.
- **Novos modos/comportamentos**: ajuste `js/plataforma.js` e os renderizadores em `js/biblioteca.js`.
- **Jogos do modo Curioso**: os desafios são gerados a partir do conteúdo real do capítulo (pergunta de revisão, vocabulário e estrutura dos tópicos), evitando jogos genéricos sem relação com o tema.

## Persistência local

O projeto usa `localStorage` para manter progresso/modo no navegador:

- `plataforma-modo-v1` (modo Aluno/Curioso)
- `evolucao-memoria-progresso-v2` (jornada)
- `biblioteca-progresso-leitura-v1` (leitura da biblioteca)
- `conquistas-visuais-progresso-v1` (medalhas)
