# Instagram + Salvos para Muse

Módulo instalável com duas telas irmãs, no mesmo visual do original:

- **Instagram (Planejamento)** — conteúdos por status, com a regra
  “nada é publicado sem a sua aprovação”, legenda e arte expansíveis,
  página por página.
- **Salvos** — biblioteca de vídeos/posts catalogados com capa 9:16,
  busca, filtros recolhíveis em pílulas, contadores cruzados e
  **Favoritos ♥**.

Começa **vazio**: nenhum dado, conta, contagem ou tema de outra pessoa
vem no pacote. Configure `[seu @]` e `[seus temas]` na instalação.

## Como instalar

Entregue este repositório ao seu Muse e peça para seguir
[`INSTALAR-NO-MUSE.md`](INSTALAR-NO-MUSE.md). Ele cria um espaço
separado, idêntico no visual descrito em
[`ESPECIFICACAO-VISUAL.md`](ESPECIFICACAO-VISUAL.md), começando vazio.

Sem Muse, abra [`app/index.html`](app/index.html) no navegador:
a tela funciona sozinha e guarda os dados no próprio navegador
(localStorage). Nada sai do aparelho.

## Regras do módulo

1. **Vídeo enviado = favorito.** Todo vídeo/post que a pessoa mandar
   para o Muse entra catalogado já com ♥ e capa real, mesmo que não
   esteja salvo no Instagram dela. Se já estiver catalogado, só marca
   o coração. Se já for favorito, avisa que já estava.
2. **Deduplicação por link.** O mesmo link nunca entra duas vezes
   (o código do post/reel é a chave).
3. **Nada é publicado sem aprovação** da mídia e da legenda exatas.
4. Tocar na capa ou em **Abrir** abre direto no Instagram, em nova
   aba. Sem player interno.
5. Sem conta conectada, a pessoa cola o link à mão e o Muse cataloga
   pelo conteúdo. Nenhum login é pedido por este pacote.

## Estrutura

| Arquivo | O que é |
|---|---|
| `INSTALAR-NO-MUSE.md` | Instrução que o Muse da pessoa segue |
| `ESPECIFICACAO-VISUAL.md` | Medidas, cores e ordem exatas da tela |
| `config.exemplo.json` | `[seu @]` e `[seus temas]` para preencher |
| `app/index.html` + `styles.css` + `app.js` | Código da tela e das funções |
| `dados/modelo-vazio.json` | Formato dos dados, começando vazio |

## Manual curto de uso

- **Salvos:** busque por palavra ou `@autor`; toque em **♥ Favoritos**
  para ver só os favoritos; abra Categoria/Sub/Temas/Autor/Mais para
  filtrar (um por vez, contadores cruzados). No card: ♥ favorita,
  **Copiar** copia o link, **Abrir** abre no Instagram, **Detalhes**
  mostra resumo, autor, data, temas e palavras-chave.
- **Adicionar:** botão **+ Salvo** cola o link (e título/autor/capa se
  tiver). Link repetido não duplica.
- **Instagram:** **+ Novo conteúdo** cria ideia/post/reel/carrossel;
  as pílulas filtram por status; **Expandir legenda e arte** mostra
  página por página; aprovar é sempre da pessoa.
