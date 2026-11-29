# Módulo de IA (opcional)

Sem este módulo o Verbo já funciona por completo, com texto, original, Strong, léxicos, referências e contexto. Com ele, aparecem também:

- **Pesquisar na internet com IA**: o Claude busca em sites de estudo bíblico (comentários, dicionários, enciclopédias, Wikipédia), em português e em inglês, e devolve um resumo em português com a lista de fontes. Usa a ferramenta de busca na web da API do Claude, que precisa estar ativada na sua organização em *console.anthropic.com → Settings → Privacy* (cobrada à parte, cerca de US$ 0,01 por busca).
- **Explicação em português**: contexto, significado das palavras-chave, resumo do que dizem comentaristas clássicos (Matthew Henry, Spurgeon, Calvino…), reflexão e perguntas para estudo.
- **Explicação de palavras e temas** na busca (ex.: “graça”).
- **Pergunte sobre este texto**: uma caixa de conversa.

A chave da API do Claude não pode ficar no site, porque qualquer pessoa poderia copiá-la. Por isso este módulo é um pequeno servidor gratuito na Cloudflare (Worker) que guarda a chave em segredo e conversa com o site.

## Custo

- **Cloudflare Workers**: plano gratuito (100 mil pedidos por dia).
- **API do Claude**: paga por uso. Uma explicação completa custa em torno de **US$ 0,03 a 0,06** com o modelo usado (`claude-opus-5-5`). Defina um **limite de gastos** no console da Anthropic para não ter surpresas.

## Passo a passo

1. **Chave da API**: crie uma conta em https://console.anthropic.com, adicione créditos, defina um limite mensal em *Settings → Limits* e gere uma chave em *API Keys*.
2. **Conta na Cloudflare**: crie uma conta gratuita em https://dash.cloudflare.com.
3. **Configure a origem**: em `wrangler.toml`, troque `https://SEU-USUARIO.github.io` pelo endereço do seu GitHub Pages (só o domínio, sem `/verbo`).
4. **Publique o Worker** (precisa do Node.js):

   ```powershell
   cd ia
   npm install
   npx wrangler login
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler deploy
   ```

   O último comando mostra o endereço, algo como `https://verbo-ia.SEU-SUBDOMINIO.workers.dev`.
5. **Ligue a IA no site**: em `assets/js/config.js`, coloque esse endereço em `IA_URL`, salve e envie para o GitHub (`git commit` e `git push`).

## Segurança

- A chave fica só na Cloudflare (`wrangler secret`), nunca no repositório.
- O Worker só aceita pedidos vindos do endereço definido em `ORIGEM_PERMITIDA`.
- Os textos enviados são cortados em tamanho máximo, e o limite de gastos no console da Anthropic é a proteção final.
