# Verbo · Estudo Bíblico

> “No princípio era o Verbo, e o Verbo estava com Deus, e o Verbo era Deus.” — João 1:1

Site simples para estudar a Bíblia pelo celular ou pelo computador. Digite um versículo, um capítulo ou uma palavra e o Verbo mostra:

- **O texto bíblico** em 8 traduções em português (ARA, ARC, ACF, NAA, NVI, NVT, NTLH, TB), com botões para **ouvir em voz alta**, copiar e compartilhar.
- **O significado das palavras no original**: hebraico no Antigo Testamento e grego no Novo, com transliteração, pronúncia, **número de Strong** e quatro obras de referência: **Concordância de Strong**, **Brown-Driver-Briggs** (hebraico), **Thayer** (grego) e **Gesenius** (hebraico). Há links para o Blue Letter Bible e o Bible Hub.
- **Mais na internet**: resumo da **Wikipédia em português** sobre o livro ou o tema, além de links diretos para os **comentários clássicos** do Bible Hub (Matthew Henry, Barnes, Gill, Clarke e outros), o interlinear, o Blue Letter Bible, o Bible Gateway e o Google.
- **O que dizem os comentaristas** (sem IA): comentários clássicos em domínio público sobre o versículo, de Jamieson-Fausset-Brown, Matthew Henry, John Gill, Adam Clarke, Keil-Delitzsch (AT), Albert Barnes (NT), João Calvino, notas da Bíblia de Genebra e notas Tyndale. Os originais são em inglês, com botão para traduzir.
- **Referências cruzadas** (sem IA): as mais votadas do OpenBible.info (344 mil ligações, baseadas no Treasury of Scripture Knowledge), junto com as das notas de rodapé da Tradução Brasileira, da NAA e da ARC. Um toque abre o estudo da referência.
- **Comparação** do mesmo trecho em todas as traduções.
- **Contexto do livro**: autor, época, gênero e resumo dos 66 livros.
- **Busca por palavra ou frase** (ex.: “misericórdia”, “bom pastor”).
- **Letra ajustável**, tema claro/escuro automático, histórico do que foi estudado e **versículo do dia**.
- Pode ser **instalado no celular** como aplicativo (“Adicionar à tela inicial”).
- **Opcional:** IA que **pesquisa na internet** e resume o que encontrou, com as fontes; explicação em português (comentaristas clássicos, aplicação, perguntas para estudo); e uma caixa para fazer perguntas sobre o texto. Veja [ia/README.md](ia/README.md).

Funciona sem cadastro, sem servidor próprio e sem custo: é um site estático que consulta APIs abertas ([bolls.life](https://bolls.life) e [Wikipédia](https://pt.wikipedia.org)).

## Como publicar (GitHub Pages)

1. No GitHub, abra o repositório → **Settings** → **Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e clique em **Save**.
3. Em 1 ou 2 minutos o site fica disponível em `https://SEU-USUARIO.github.io/verbo/`.

Toda alteração enviada para a branch `main` atualiza o site sozinha.

## Como instalar no celular

- **Android (Chrome):** abra o site → menu ⋮ → **Adicionar à tela inicial** / **Instalar app**.
- **iPhone (Safari):** abra o site → botão **Compartilhar** → **Adicionar à Tela de Início**.

## Como usar

| Digite | O que acontece |
|---|---|
| `João 3:16`, `jo 3.16`, `1 Co 13:4-7` | Estudo do versículo ou trecho |
| `Salmos 23`, `Rm 8` | Capítulo inteiro (toque no número de um versículo para estudá-lo) |
| `graça`, `bom pastor` | Busca na Bíblia |

Escreva **Jó** com acento para o livro de Jó; `Jo` é o Evangelho de João.

## Rodar no computador

Qualquer servidor estático serve. Por exemplo, com Node.js instalado:

```powershell
npx http-server . -p 5180
```

Depois abra http://localhost:5180.

## Estrutura

```
index.html              página principal
manifest.webmanifest    dados para instalar como app
sw.js                   service worker (abre rápido, guarda o que já foi lido)
assets/
  css/estilo.css        visual
  js/app.js             telas e lógica do estudo
  js/api.js             acesso à API bolls.life, com cache e fila
  js/livros.js          os 66 livros: nomes, abreviações e contexto
  js/config.js          configuração (tradução padrão, endereço da IA)
  img/                  ícones
ia/                     módulo opcional de IA (Cloudflare Worker)
```

## Fontes e créditos

- Textos bíblicos, texto original com números de Strong (Códice de Leningrado / WLC e Novo Testamento grego de Tischendorf), léxicos BDB/Thayer e notas de referência: [bolls.life](https://bolls.life) (API aberta). Os direitos de cada tradução pertencem aos seus editores.
- Comentários clássicos (domínio público): [Free Use Bible API](https://bible.helloao.org) (`assets/js/fontes.js`).
- Referências cruzadas: [OpenBible.info](https://www.openbible.info/labs/cross-references/), licença CC BY 4.0, via Free Use Bible API.
- Léxico completo de cada palavra: [Blue Letter Bible](https://www.blueletterbible.org).
- Fontes tipográficas: Literata, Figtree e Noto Serif Hebrew (Google Fonts).

## Licença

Código sob a licença MIT (veja [LICENSE](LICENSE)). O conteúdo bíblico pertence aos respectivos detentores de direitos.
