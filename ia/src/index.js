// Módulo de IA do Verbo (opcional) — um Cloudflare Worker que guarda a chave
// da API do Claude em segredo e devolve explicações em português para o site.
//
// Ações aceitas (POST JSON):
//   { acao: "estudo",   referencia, texto, palavras: [{strong, original, translit, ingles}] }
//   { acao: "palavra",  termo }
//   { acao: "pergunta", referencia, texto, conversa: [{role, content}] }
// Resposta: { texto: "markdown simples" }  ou  { erro: "mensagem" }

import Anthropic from "@anthropic-ai/sdk";

const MODELO = "claude-opus-5-5";

const REGRAS = `Você é um assistente de estudo bíblico para uma leitora brasileira leiga e cristã.
Escreva em português do Brasil, de forma clara, acolhedora e sem jargão desnecessário.
Base-se em obras de referência consagradas: Concordância de Strong; léxicos Brown-Driver-Briggs (hebraico) e Thayer/BDAG (grego); Dicionário Vine; Treasury of Scripture Knowledge; comentaristas clássicos (Matthew Henry, Adam Clarke, João Calvino, Charles Spurgeon, Jamieson-Fausset-Brown, John Gill, Albert Barnes).
Regras de exatidão: nunca invente versículos, números de Strong ou citações. Nos comentários, resuma com suas palavras o que o autor ensina; não transcreva citações longas. Quando as tradições cristãs divergirem, diga isso de forma breve e respeitosa.
Formato: use apenas títulos com "## ", parágrafos curtos, listas com "- " e **negrito**. Nada de tabelas ou HTML.`;

function promptEstudo(c) {
  const palavras = (c.palavras || []).slice(0, 14)
    .map(p => `- ${p.strong}: ${p.original} (${p.translit || "?"}) — KJV: "${p.ingles || ""}"`).join("\n");
  return `${REGRAS}

Texto em estudo: ${c.referencia}
"${c.texto}"

Palavras do original encontradas no texto (número de Strong, palavra, transliteração, tradução na King James):
${palavras || "(não disponíveis)"}

Escreva o estudo com estas seções:
## Contexto
O que acontece antes e depois deste texto e a situação histórica (2 a 4 frases).
## Significado das palavras
Para as 3 a 6 palavras mais importantes da lista acima: a palavra em português, a palavra original com transliteração e número de Strong, e o sentido em português em 1 a 3 frases.
## O que dizem os comentaristas
2 ou 3 comentaristas clássicos, cada um em 2 ou 3 frases, com o nome em negrito.
## Para refletir
Um parágrafo curto de aplicação para a vida.
## Perguntas para estudo
3 perguntas para estudo pessoal ou em grupo.`;
}

function promptPalavra(c) {
  return `${REGRAS}

A leitora quer entender a palavra ou tema bíblico: "${c.termo}".

Escreva com estas seções:
## Sentido na Bíblia
Explique em 3 a 5 frases.
## No original
As principais palavras hebraicas e gregas traduzidas por "${c.termo}": escrita original, transliteração, número de Strong e sentido em português.
## Versículos-chave
5 a 7 referências importantes, cada uma com uma frase explicando a ligação (sem transcrever versículos longos).
## Para refletir
Um parágrafo curto de aplicação.`;
}

function promptInternet(c) {
  return `${REGRAS}

Pesquise na internet sobre: ${c.assunto}${c.texto ? `\nTexto: "${c.texto}"` : ""}

Prefira fontes confiáveis de estudo bíblico: comentários bíblicos (Bible Hub, Blue Letter Bible, StudyLight), dicionários e enciclopédias bíblicas, artigos de seminários e universidades, sites de sociedades bíblicas e a Wikipédia. Busque em português e em inglês, mas escreva a resposta em português.

Escreva com estas seções:
## O que encontrei
Um resumo organizado das informações mais úteis (contexto histórico, significado, interpretações, curiosidades e arqueologia, quando houver).
## Diferentes interpretações
Se as fontes divergirem, explique as principais posições de forma breve e respeitosa. Se não houver divergência relevante, omita esta seção.
## Para aprofundar
Os 3 a 5 melhores materiais encontrados, cada um com uma frase dizendo o que a pessoa vai achar nele.`;
}

function mensagensPergunta(c) {
  const base = `${REGRAS}

A leitora está estudando ${c.referencia}: "${c.texto}". Responda às perguntas dela sobre este texto em até 3 parágrafos curtos, citando referências bíblicas quando ajudar.`;
  const conversa = (c.conversa || []).filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim()).slice(-8)
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (conversa.length && conversa[0].role !== "user") conversa.shift();
  if (!conversa.length || conversa[conversa.length - 1].role !== "user") return null;
  conversa[0] = { role: "user", content: base + "\n\nPergunta: " + conversa[0].content };
  return conversa;
}

function cors(env, origem) {
  const permitidas = String(env.ORIGEM_PERMITIDA || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = permitidas.length === 0 || permitidas.includes(origem);
  return {
    ok,
    headers: {
      "Access-Control-Allow-Origin": ok ? (origem || "*") : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  };
}

const json = (obj, status, headers) => new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });

export default {
  async fetch(request, env) {
    const { ok, headers } = cors(env, request.headers.get("Origin") || "");
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ erro: "Use POST." }, 405, headers);
    if (!ok) return json({ erro: "Origem não permitida." }, 403, headers);
    if (!env.ANTHROPIC_API_KEY) return json({ erro: "A chave da API não foi configurada no Worker." }, 500, headers);

    let c;
    try { c = await request.json(); } catch { return json({ erro: "Pedido inválido." }, 400, headers); }
    const corta = (s, n) => String(s || "").slice(0, n);
    c.referencia = corta(c.referencia, 80);
    c.texto = corta(c.texto, 3000);
    c.termo = corta(c.termo, 80);
    c.assunto = corta(c.assunto, 120);

    let messages;
    if (c.acao === "estudo" && c.referencia) messages = [{ role: "user", content: promptEstudo(c) }];
    else if (c.acao === "palavra" && c.termo) messages = [{ role: "user", content: promptPalavra(c) }];
    else if (c.acao === "pergunta" && c.referencia) messages = mensagensPergunta(c);
    else if (c.acao === "internet" && c.assunto) messages = [{ role: "user", content: promptInternet(c) }];
    if (!messages) return json({ erro: "Pedido incompleto." }, 400, headers);

    // Pesquisa na internet: ferramenta de busca do Claude, executada pela Anthropic
    const tools = c.acao === "internet" ? [{ type: "web_search_20260209", name: "web_search", max_uses: 6 }] : undefined;

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      let resposta;
      const conteudo = [];
      // Buscas longas podem pausar o turno (pause_turn); continuamos até 3 vezes.
      for (let rodada = 0; rodada < 3; rodada++) {
        resposta = await client.beta.messages.create({
          model: MODELO,
          max_tokens: 8000,
          output_config: { effort: "medium" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          ...(tools ? { tools } : {}),
          messages
        });
        conteudo.push(...resposta.content);
        if (resposta.stop_reason !== "pause_turn") break;
        messages = [...messages, { role: "assistant", content: resposta.content }];
      }
      if (resposta.stop_reason === "refusal") return json({ erro: "Não foi possível responder a esse pedido." }, 422, headers);
      const texto = conteudo.filter(b => b.type === "text").map(b => b.text).join("").trim();
      if (!texto) return json({ erro: "Resposta vazia." }, 502, headers);

      // Fontes: primeiro as citadas no texto, depois os demais resultados da busca
      const fontes = new Map();
      for (const b of conteudo) {
        if (b.type === "text" && Array.isArray(b.citations)) {
          for (const ci of b.citations) if (ci.url && !fontes.has(ci.url)) fontes.set(ci.url, { titulo: ci.title || ci.url, url: ci.url });
        }
      }
      for (const b of conteudo) {
        if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
          for (const r of b.content) if (r.url && !fontes.has(r.url) && fontes.size < 12) fontes.set(r.url, { titulo: r.title || r.url, url: r.url });
        }
      }
      return json({ texto, fontes: [...fontes.values()].slice(0, 12) }, 200, headers);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ erro: "Muitas consultas agora. Tente daqui a pouco." }, 429, headers);
      if (e instanceof Anthropic.APIError) return json({ erro: "O serviço de IA não respondeu." }, 502, headers);
      return json({ erro: "Erro inesperado." }, 500, headers);
    }
  }
};
