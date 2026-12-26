# Project memory

## Product intent & audience

- Jogo "Guardiões do Cristal", tower defense em canvas (800x450) importado do GitHub do usuário; projeto principal em `guardioes/`, código em `guardioes/www/js/` (28 módulos JS puros, sem bundler), persistência em localStorage com backup/recuperação.
- 40 heroínas (variável global `H`), 11 mapas (`MAPS`), estado de batalha em `S`, progressão em `cfg`/`meta`/`xp`; fase atual em `L`.
- Objetivo do usuário: elevar a qualidade visual e técnica (menu comercial, cenários ricos, inimigos com identidade, efeitos, UI profissional) sem quebrar sistemas existentes.

## Brand personality & voice

- Fantasy com heroínas guardianas de um cristal; tom de jogo comercial de tower defense anime/fantasia.

## Visual design & UX direction

- Arte procedural rica existente: sprites de heroínas (rosto, cabelo, roupa, arma), inimigos vetoriais/atlas `enemies.webp` (10 tipos + 3 chefes), ilustrações grandes giratórias por personagem, cenário animado (árvores, cristal).
- Direção de melhorias acordada (ordem sugerida): 1) menu principal animado (reaproveitar cena viva existente: logo, idle das heroínas, hover/som, transições); 2) cenários por fase com camadas temáticas e clima (folhas, areia, neve, cinzas, bolhas); 3) identidade dos inimigos (auras de elite, barras de vida estilizadas, animações de entrada/morte); 4) UI unificada (painéis, botões, ícones, animações de menu — CSS atual mistura estilos inline antigos); 5) polimento de efeitos (micro-pausa em impactos, cut-in de suprema, rastros de projéteis) sem alterar lógica de dano.
- Proibido substituir personagens/inimigos por formas geométricas simples ou simplificar o jogo.

## Decisions, constraints & rationale

- Preservar código e recursos existentes; nenhuma funcionalidade removida; compatibilidade obrigatória.
- Trabalhar somente em `guardioes/www/` (não tocar em arquivos Android sem necessidade).
- Diagnóstico apresentado e aprovado pendente; usuário pediu análise antes de modificar.
- Arquitetura de fluxo mapeada: `boot.js` → `realm.js` (menu/salão) → `campaign.js`/`collection.js` → `navigation.js` (reset monta partida) → `loop.js`/`combat.js`/`render.js`; suportes: `waves.js`, `enemies.js`, `heroes.js`, `towers.js`, `abilities.js`, `battle.js` (suprema/ultimate), `effects.js`, `projectiles.js`, `scenery.js`; metajogo em `illustration.js`, `wardrobe.js`, `skins.js`, `roulette.js`, `inventory.js`, `progress.js`, `chronicles.js`, `save.js`.

## Open questions & assumptions

- `audio.js`, `music.js` tratados como caixa-preta de som; `realm.css` ainda não lido em detalhe (ler na fase de alterações).
- Assumido que melhorias de UI podem unificar estilos inline antigos em CSS sem regressão — validar.
- Aguardando confirmação do usuário (ex.: "pode começar") para iniciar execução pelo menu principal.
- Instruções globais adicionais do usuário, se houver, vivem em `.bolt/prompt` e prevalecem sobre este arquivo.