// Acesso à API aberta bolls.life (https://bolls.life/api/), com cache em memória
// e no localStorage para não repetir consultas.

const BASE = "https://bolls.life";
const memo = new Map();

function lerCache(k) {
  try { const v = localStorage.getItem("verbo.c." + k); return v ? JSON.parse(v) : undefined; } catch { return undefined; }
}
function gravarCache(k, v) {
  try { localStorage.setItem("verbo.c." + k, JSON.stringify(v)); } catch { /* cheio ou bloqueado: segue sem cache */ }
}

// No máximo 4 consultas ao mesmo tempo, para não sobrecarregar a API gratuita
const LIMITE = 4;
let ativas = 0;
const fila = [];
function naFila(tarefa) {
  return new Promise((ok, falha) => {
    const rodar = () => {
      ativas++;
      tarefa().then(ok, falha).finally(() => { ativas--; if (fila.length) fila.shift()(); });
    };
    if (ativas < LIMITE) rodar(); else fila.push(rodar);
  });
}
const espera = ms => new Promise(r => setTimeout(r, ms));
async function baixar(url, opcoes) {
  for (let tentativa = 0; ; tentativa++) {
    try {
      const r = await fetch(url, opcoes);
      if (r.ok) return r.json();
      if (tentativa >= 2 || (r.status < 500 && r.status !== 429)) throw new Error("HTTP " + r.status);
    } catch (e) {
      if (tentativa >= 2) throw e;
    }
    await espera(600 * (tentativa + 1));
  }
}

async function getJSON(caminho, { persistir = true } = {}) {
  if (memo.has(caminho)) return memo.get(caminho);
  const salvo = persistir ? lerCache(caminho) : undefined;
  if (salvo !== undefined) { memo.set(caminho, Promise.resolve(salvo)); return salvo; }
  const p = naFila(() => baixar(BASE + caminho))
    .then(j => { if (persistir) gravarCache(caminho, j); return j; });
  memo.set(caminho, p);
  p.catch(() => memo.delete(caminho));
  return p;
}

// Traduções em português disponíveis na bolls.life
export const TRADUCOES = [
  { id: "ARA", nome: "Almeida Revista e Atualizada" },
  { id: "ARC09", nome: "Almeida Revista e Corrigida" },
  { id: "ACF11", nome: "Almeida Corrigida Fiel" },
  { id: "NAA", nome: "Nova Almeida Atualizada" },
  { id: "NVIPT", nome: "Nova Versão Internacional" },
  { id: "NVT", nome: "Nova Versão Transformadora" },
  { id: "NTLH", nome: "Nova Tradução na Linguagem de Hoje" },
  { id: "TB10", nome: "Tradução Brasileira" }
];

/** Capítulo inteiro numa tradução: [{verse, text, comment?}] */
export const capitulo = (trad, livro, cap) => getJSON(`/get-text/${trad}/${livro}/${cap}/`);

/** Capítulo com as notas de rodapé (referências cruzadas) no campo comment */
export const capituloComNotas = (trad, livro, cap) => getJSON(`/get-chapter/${trad}/${livro}/${cap}/?add_comments=true`);

/** Um versículo: {verse, text, comment?} */
export const versiculo = (trad, livro, cap, v) => getJSON(`/get-verse/${trad}/${livro}/${cap}/${v}/`);

/** Mesmos versículos em várias traduções */
export async function paralelo(trads, livro, cap, versos) {
  const chaveCache = `/par/${trads.join(",")}/${livro}/${cap}/${versos.join(",")}`;
  if (memo.has(chaveCache)) return memo.get(chaveCache);
  const p = fetch(BASE + "/get-parallel-verses/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ translations: trads, verses: versos, chapter: cap, book: livro })
  }).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  memo.set(chaveCache, p);
  p.catch(() => memo.delete(chaveCache));
  return p;
}

/** Busca por palavra ou frase */
export const buscar = (trad, termo, pagina = 1, limite = 20) =>
  getJSON(`/v2/find/${trad}?search=${encodeURIComponent(termo)}&match_case=false&match_whole=false&limit=${limite}&page=${pagina}`, { persistir: false });

/** Definição de um número de Strong (H7462, G25) nos léxicos BDB/Thayer */
export const definicao = (strong, dic = "BDBT") => getJSON(`/dictionary-definition/${dic}/${strong}/`);

/* ---------- Wikipédia em português (API aberta, sem chave) ---------- */
const WIKI = "https://pt.wikipedia.org";
const wikiMemo = new Map();
function wikiGet(url) {
  if (!wikiMemo.has(url)) {
    const p = naFila(() => baixar(url));
    wikiMemo.set(url, p);
    p.catch(() => wikiMemo.delete(url));
  }
  return wikiMemo.get(url);
}
/** Busca artigos: [{title, snippet}] */
export async function wikiPesquisar(termo, limite = 5) {
  const j = await wikiGet(`${WIKI}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(termo)}&srlimit=${limite}&format=json&origin=*`);
  return (j && j.query && j.query.search) || [];
}
/** Resumo de um artigo: {title, extract, content_urls} */
export const wikiResumo = titulo => wikiGet(`${WIKI}/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, "_"))}`);
export const wikiLink = titulo => `${WIKI}/wiki/${encodeURIComponent(titulo.replace(/ /g, "_"))}`;

/** Texto original com números de Strong: hebraico (WLCa) no AT, grego (TISCH) no NT */
export const original = (livro, cap) => capitulo(livro <= 39 ? "WLCa" : "TISCH", livro, cap);

/** King James com Strong, usada para o sentido de cada palavra em inglês */
export const kjv = (livro, cap) => capitulo("KJV", livro, cap);
