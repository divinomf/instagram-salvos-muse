# Especificação visual — Instagram + Salvos

Medida tirada da tela real original. Reproduzir sem resumir.

## Casca comum

- Fundo grafite `#141412`; superfície `#1e1e1a`; superfície 2
  `#2a2a22`; texto bege `#efe7d8`; texto secundário `#b3a992`;
  borda `#3a382c`; verde-petróleo `#2a9d8f` (ativo/primário, texto
  sobre ele `#0c2422`); dourado `#c9a45c` (contadores, coração,
  aprovação); rosa Instagram `#c98aa0`; perigo `#e0785c`.
- Fonte Archivo (títulos/botões) + system-ui; raio padrão 14px.
- Container máx. 1440px, padding lateral 12px no celular e 24px
  a partir de 640px, respiro inferior 64px.
- Duas abas irmãs, nesta ordem: **Instagram** (Planejamento, badge
  dourado com quantos aguardam aprovação) e **Salvos**. Aba ativa
  verde-petróleo sólido; inativa superfície com contorno; texto
  11px celular / 12px computador. Sem sub-abas e sem título visível
  dentro da tela de Salvos.

## Salvos — ordem vertical exata

Sem cabeçalho nem texto explicativo: os vídeos já na primeira tela.

1. **Busca + Favoritos** (gap 8px): busca pílula 36px, flex-1,
   superfície com contorno, padding lateral 12px, fonte 16px,
   placeholder “Buscar: tema, palavra, @autor…”, foco verde-petróleo.
   Busca sem acento/caixa, todas as palavras (E) em título, resumo,
   categoria, subcategoria, autor, nome, palavras-chave e temas.
   Botão **♥ Favoritos N** pílula 36px, 12px extrabold; inativo
   contorno/superfície; ativo verde-petróleo sólido. N = favoritos
   dentro dos demais filtros ativos.
2. **5 toggles-pílula** numa linha, largura igual, altura mín. 32px,
   gap 6px, 11px extrabold celular / 12px computador, sem quebrar:
   `Categoria ▾ | Sub ▾ | Temas ▾ | Autor ▾ | Mais ▾`. Todos
   recolhidos ao entrar; abre um por vez. Aberto: contorno dourado +
   fundo superfície 2 + ▴. Com filtro ativo dentro: contorno e texto
   verde-petróleo + ponto dourado antes da seta.
3. **Painel do grupo aberto**: caixa superfície, contorno, raio
   14px, padding 8px; chips pílula flex-wrap gap 6px, altura mín.
   28px, padding 2px/8px, 11px bold; inativo contorno com contador
   dourado; ativo verde-petróleo sólido. Rótulo curto (“IA e
   tecnologia” vira “IA/tecnologia” no chip, nome completo no
   título). Chips ordenados por maior contador, empate alfabético.
   **Contadores cruzados**: cada dimensão conta ignorando só ela
   mesma e respeitando busca + favoritos + demais filtros.
   - Categoria = categorias. Escolher categoria zera a sub.
   - Sub = subcategorias. Temas = temas (item pode ter vários).
   - Autor = `@autor`.
   - Mais = 4 linhas rotuladas à esquerda (rótulo 64px, 11px
     extrabold maiúsculo): Coleção (com “Sem coleção”), Tipo
     (Reel/Post/Carrossel), Data (Todos/30 dias/3 meses/6 meses/
     1 ano/+1 ano, por data de publicação), Ordenar
     (Recentes/Mês/ano/Autor/Categoria — pílulas sem contador,
     ativa dourada sólida, diferente do verde dos filtros) +
     rodapé 11px: “[N] salvos catalogados pelo conteúdo. Toque na
     capa abre o vídeo direto no Instagram; a data nos detalhes é a
     de publicação.”
4. **Contador**: “N itens de M” 12px (N extrabold bege, “de M”
   secundário), altura mín. 28px; filtros ativos viram chipzinhos
   removíveis verde-petróleo 11px com ✕ na mesma linha (busca e
   Favoritos não viram chip); **Limpar filtros** 11px extrabold
   dourado sublinhado à direita, só com algum filtro; limpar não
   reseta a ordenação nem fecha o toggle aberto. Vazio: “Nenhum
   salvo catalogado bate com esses filtros juntos.” + botão
   contorno dourado “Limpar filtros”.
5. **Grade**: 2 colunas celular, 3 ≥768px, 4 ≥1024px, 5 ≥1280px,
   6 ≥1536px; gap 8px; cards não esticam. Padrão Recentes = data de
   publicação desc, sem data por último. Mês/ano, Autor e Categoria
   agrupam com título 18px extrabold + contador dourado 14px.

## Card de salvo

Superfície, contorno, raio 14px, sem sombra. Capa clicável +
faixa de 4 botões + detalhes recolhidos.

- **Capa 9:16**, imagem real object-cover preenchendo tudo,
  gradiente preto 65% no topo → transparente → 75% na base.
  Topo (padding 8px): fotinha do autor 28×28px redonda (sem foto:
  círculo superfície 2 com inicial dourada) + título branco 13px
  bold em **uma linha truncada**. Centro: play círculo 48px branco
  85% com triângulo escuro. Base: categoria 10px celular/11px
  computador extrabold maiúscula dourada, 1 linha; subcategoria
  11px branco 85%, 1 linha. O `@autor` não aparece no card fechado.
  Sem capa: placeholder gradiente escuro com inicial gigante —
  nunca a foto do autor ampliada. Sem player interno: capa e
  **Abrir** levam direto ao Instagram em nova aba.
- **Faixa de ações**: grid `[28px | 1fr | 0.82fr | 1.35fr]`, gap
  4px, padding 6px; botões altura mín. 36px, raio 8px, 10px
  celular/11px computador extrabold: `[♥/♡] [Copiar] [Abrir]
  [Detalhes/Menos]`. Favorito: fundo+contorno dourados, ♥ escuro;
  não favorito: contorno, ♡ dourado. Copiar vira “Copiou ✓”
  verde-petróleo por 2,5s. Abrir: verde-petróleo sólido. Detalhes:
  contorno, texto secundário.
- **Detalhes abertos** (13px secundário, separador superior):
  categoria › subcategoria 12px bold verde-petróleo; resumo;
  `@autor · data de publicação · tipo · coleção X`; “Quem postou:
  Nome (@autor)”; “Temas: a · b”; “Palavras-chave: a · b”.

## Instagram (Planejamento)

- Título 24px extrabold “Instagram” + `[seu @]` 18px bold rosa.
  Texto 14px secundário máx. 672px: “Resumo de cada conteúdo, com
  imagem pequena. Toque em “Expandir legenda e arte” para ver
  página por página; o que não gostou, arquiva ou exclui de vez.”
  Botões à direita: **Acompanhar (N p/ aprovar)** contorno dourado
  2px e **+ Novo conteúdo** verde-petróleo sólido.
- **Caixa de regra**: superfície, raio 14px, padding 16px, contorno
  dourado quando há aguardando aprovação. “Nada é publicado sem a
  sua aprovação.” + trecho dourado com quantos aguardam; abaixo
  “Ideia → produção → aprovação → aprovado → agendado → publicado.”
- **Pílulas de status** (flex-wrap gap 6px, padding 8/12px, 14px
  bold, contador entre parênteses), ordem fixa com zeros:
  Todos | Aguardando aprovação | Aprovado | Agendado | Em produção |
  Ideia | Publicado | Arquivados. Ativa pintada na cor do status
  (ideia `#b3a992`, em produção `#d29a5b`, aguardando `#c9a45c`,
  aprovado `#2a9d8f`, agendado `#8fb0cc`, publicado `#6f7d6a`),
  texto escuro; tocar no ativo volta para Todos. Sem busca aqui.
- **Grupos** (filtro Todos): Aguardando sua aprovação, Próximos no
  calendário, Sem data marcada, Data já passou, Publicados; grupo
  vazio some. Título 18px extrabold + “(N) · dica” 14px secundário.
  Grade 1 coluna celular, 2 ≥768px, gap 12px; último ímpar ocupa a
  linha toda (no computador, legenda à direita do resumo).
- **Card de conteúdo**: superfície, raio 14px, padding 12px;
  aguardando aprovação ganha anel interno dourado 2px; publicado
  opacidade 70%. Miniatura clicável 64×80px raio 10px (selo “N
  pág.” se mais de uma mídia); título 16px extrabold; selos pílula
  11px — tipo rosa, status na cor do status; data 11px; nota de
  aprovação 12px; ação primária conforme o status (Aprovar / Enviar
  p/ aprovação / Começar produção / Trazer de volta) verde-petróleo
  + **Acompanhar** contorno dourado 2px. Legenda recolhida: prévia
  14px secundário 2 linhas ou “Sem legenda ainda.” dourado; botão
  largura total superfície 2 “Expandir legenda e arte ▾”.
  Expandido: arte página por página (máx. 440px altura, setas
  circulares 44px, selo “Página X de N”, miniaturas 44×56px com
  anel dourado na atual), legenda completa editável, observações e
  rodapé (Voltar p/ produção, Agendar, Marcar publicado, Editar,
  Arquivar, Excluir vermelho com confirmação em 2 toques).
- **Modal Acompanhar**: folha inferior no celular, centralizado no
  computador, máx. 768px; cabeçalho com borda inferior dourada 2px,
  selos, `[seu @] · data`, título 20px, ação primária e × circular
  40px; arte grande, legenda editável, observações e rodapé.

## Estados vazios

Salvos vazio mostra convite para adicionar o primeiro link (botão
verde-petróleo). Planejamento sem conteúdos: caixa tracejada
dourada com convite. Carregando e erro têm texto próprio, sem
quebrar a grade. No celular 390px: sem rolagem lateral.
