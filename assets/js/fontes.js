// Reúne comentários bíblicos clássicos e referências cruzadas, SEM inteligência artificial.
// Fonte: Free Use Bible API (https://bible.helloao.org), gratuita, sem chave e aberta ao navegador.
//   - Comentários: obras em domínio público (em inglês).
//   - Referências cruzadas: OpenBible.info (CC BY 4.0), com nota de relevância por votos.
//   - Treasury of Scripture Knowledge (domínio público).

import { USFM, numeroPorUSFM } from "./livros.js";

const BASE = "https://bible.helloao.org/api";
const memo = new Map();

async function baixar(caminho) {
  if (memo.has(caminho)) return memo.get(caminho);
  const p = (async () => {
    for (let t = 0; ; t++) {
      try {
        const r = await fetch(BASE + caminho);
        if (r.status === 404) return null;           // obra não cobre este livro/capítulo
        if (r.ok) return r.json();
        if (t >= 2 || (r.status < 500 && r.status !== 429)) throw new Error("HTTP " + r.status);
      } catch (e) { if (t >= 2) throw e; }
      await new Promise(ok => setTimeout(ok, 600 * (t + 1)));
    }
  })();
  memo.set(caminho, p);
  p.catch(() => memo.delete(caminho));
  return p;
}

/**
 * Comentaristas disponíveis, na ordem em que aparecem.
 * `at`/`nt`: se cobre o Antigo e/ou o Novo Testamento.
 */
export const COMENTARIOS = [
  { id: "jamieson-fausset-brown", nome: "Jamieson, Fausset e Brown", obra: "Comentário Crítico e Explicativo (1871)", at: true, nt: true },
  { id: "matthew-henry", nome: "Matthew Henry", obra: "Comentário Completo da Bíblia (1706)", at: true, nt: true },
  { id: "john-gill", nome: "John Gill", obra: "Exposição de toda a Bíblia (1763)", at: true, nt: true },
  { id: "adam-clarke", nome: "Adam Clarke", obra: "Comentário e notas críticas (1831)", at: true, nt: true },
  { id: "keil-delitzsch", nome: "Keil e Delitzsch", obra: "Comentário do Antigo Testamento (1866)", at: true, nt: false },
  { id: "barnes", nome: "Albert Barnes", obra: "Notas sobre o Novo Testamento (1834)", at: false, nt: true },
  { id: "john-calvin", nome: "João Calvino", obra: "Comentários (séc. XVI)", at: true, nt: true },
  { id: "geneva", nome: "Bíblia de Genebra", obra: "Notas da tradução de 1599", at: true, nt: true },
  { id: "tyndale", nome: "Tyndale", obra: "Notas de estudo abertas", at: true, nt: true }
];

const textoDe = item => (Array.isArray(item.content) ? item.content : [item.content])
  .map(c => (typeof c === "string" ? c : (c && (c.text || c.content)) || "")).join("\n").trim();

/**
 * Comentário de uma obra para um versículo.
 * Algumas obras comentam versículo por versículo; outras (como Matthew Henry) comentam por trechos.
 * Retorna { texto, trecho: "1-21" | null } ou null se a obra não comenta este ponto.
 */
export async function comentario(obraId, livro, cap, verso) {
  const j = await baixar(`/c/${obraId}/${USFM[livro - 1]}/${cap}.json`);
  if (!j || !j.chapter || !Array.isArray(j.chapter.content)) return null;
  const itens = j.chapter.content.filter(c => c.type === "verse" && typeof c.number === "number");
  if (!itens.length) return null;
  const exato = itens.find(c => c.number === verso);
  if (exato) { const t = textoDe(exato); return t ? { texto: t, trecho: null } : null; }
  // obra comentada por trechos: usa o trecho que começa antes do versículo
  const antes = itens.filter(c => c.number <= verso).pop();
  if (!antes) return null;
  const prox = itens.find(c => c.number > antes.number);
  // só vale como "trecho" se a obra realmente agrupa versículos (evita mostrar o comentário do versículo anterior)
  const maior = Math.max(...itens.map(c => c.number));
  const agrupa = itens.length <= Math.max(3, maior / 3);
  if (!agrupa) return null;
  const t = textoDe(antes);
  return t ? { texto: t, trecho: antes.number + "-" + (prox ? prox.number - 1 : "fim") } : null;
}

/** Busca todas as obras em paralelo; cada resultado chega em `aoChegar(obra, resultado|null, erro?)`. */
export function comentarios(livro, cap, verso, aoChegar) {
  const nt = livro >= 40;
  const obras = COMENTARIOS.filter(o => (nt ? o.nt : o.at));
  return Promise.allSettled(obras.map(o =>
    comentario(o.id, livro, cap, verso).then(r => aoChegar(o, r), e => aoChegar(o, null, e))));
}

/**
 * Referências cruzadas do OpenBible.info para um trecho, ordenadas pela relevância (votos).
 * Retorna [{ livro, cap, v1, v2, votos }]
 */
export async function referencias(livro, cap, v1, v2 = v1, limite = 20) {
  const j = await baixar(`/d/open-cross-ref/${USFM[livro - 1]}/${cap}.json`);
  if (!j || !j.chapter || !Array.isArray(j.chapter.content)) return [];
  const mapa = new Map();
  j.chapter.content.filter(c => c.verse >= v1 && c.verse <= v2).forEach(c => (c.references || []).forEach(r => {
    const b = numeroPorUSFM(r.book);
    if (!b) return;
    if (b === livro && r.chapter === cap && r.verse >= v1 && r.verse <= v2) return; // dentro do próprio trecho
    const k = `${b}/${r.chapter}/${r.verse}`;
    const atual = mapa.get(k);
    const votos = r.score || 0;
    if (!atual || atual.votos < votos) mapa.set(k, { livro: b, cap: r.chapter, v1: r.verse, v2: r.endVerse || r.verse, votos });
  }));
  return [...mapa.values()].sort((a, b) => b.votos - a.votos).slice(0, limite);
}

/** Treasury of Scripture Knowledge: as referências por palavra-chave, como no livro original. */
export async function tsk(livro, cap, verso) {
  const j = await baixar(`/c/tsk/${USFM[livro - 1]}/${cap}.json`);
  const item = j && j.chapter && (j.chapter.content || []).find(c => c.type === "verse" && c.number === verso);
  return item ? textoDe(item) : "";
}
