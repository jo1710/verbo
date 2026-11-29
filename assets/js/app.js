import { LIVROS, BIBLEHUB, livroPorNumero, lerReferencia, nomeRef, wikiBusca } from "./livros.js";
import * as api from "./api.js";
import * as fontes from "./fontes.js";
import { IA_URL, TRADUCAO_PADRAO } from "./config.js";

/* =========================================================
   Utilidades
   ========================================================= */
const $ = s => document.querySelector(s);
function el(tag, attrs, ...filhos) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  for (const f of filhos.flat()) if (f != null && f !== false) n.append(f);
  return n;
}
const S = v => (v == null ? "" : String(v));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } }
};

/** Limpa o HTML que vem no texto bíblico (títulos, notas, quebras). */
function textoLimpo(html) {
  const d = new DOMParser().parseFromString("<div>" + S(html) + "</div>", "text/html").body.firstChild;
  d.querySelectorAll("sup, S").forEach(n => n.remove());
  d.querySelectorAll("br").forEach(n => n.replaceWith(" "));
  return d.textContent.replace(/\s+/g, " ").trim();
}
/** Separa o título do salmo (em <b>) do texto do versículo. */
function separarTitulo(html) {
  const m = /^\s*<b>([\s\S]*?)<\/b>/i.exec(S(html));
  if (!m) return { titulo: "", texto: textoLimpo(html) };
  return { titulo: textoLimpo(m[1]), texto: textoLimpo(S(html).slice(m[0].length)) };
}

/** Deixa passar só marcações simples dos léxicos; todo o resto vira texto. */
const PERMITIDAS = new Set(["B", "I", "EM", "STRONG", "P", "BR", "OL", "UL", "LI", "BIG", "HR", "MARK"]);
function sanitizar(html) {
  const doc = new DOMParser().parseFromString("<div>" + S(html) + "</div>", "text/html");
  const limpar = no => {
    const out = document.createDocumentFragment();
    no.childNodes.forEach(c => {
      if (c.nodeType === 3) { out.append(c.textContent); return; }
      if (c.nodeType !== 1) return;
      const tag = c.tagName.toUpperCase();
      if (tag === "HE" || tag === "EL" || tag === "GRK") {
        out.append(el("span", { class: "orig-inline", lang: tag === "HE" ? "he" : "grc" }, limpar(c)));
      } else if (PERMITIDAS.has(tag)) {
        const n = document.createElement(tag.toLowerCase());
        n.append(limpar(c));
        out.append(n);
      } else {
        out.append(limpar(c));
      }
    });
    return out;
  };
  return limpar(doc.body.firstChild);
}

/* =========================================================
   Estado e preferências
   ========================================================= */
let trad = store.get("verbo.trad", TRADUCAO_PADRAO);
if (!api.TRADUCOES.some(t => t.id === trad)) trad = TRADUCAO_PADRAO;
let escala = store.get("verbo.escala", 1);
let estudoAtual = null; // { ref, texto, palavras }
let chat = [];

const aplicarEscala = () => document.documentElement.style.setProperty("--escala", escala);
aplicarEscala();
$("#letraMais").onclick = () => { escala = Math.min(1.6, +(escala + .1).toFixed(2)); aplicarEscala(); store.set("verbo.escala", escala); };
$("#letraMenos").onclick = () => { escala = Math.max(.85, +(escala - .1).toFixed(2)); aplicarEscala(); store.set("verbo.escala", escala); };

const selTrad = $("#traducao");
api.TRADUCOES.forEach(t => selTrad.append(el("option", { value: t.id, text: `${t.id} · ${t.nome}` })));
selTrad.value = trad;
selTrad.onchange = () => { trad = selTrad.value; store.set("verbo.trad", trad); rotear(); };

/* =========================================================
   Navegação (o endereço guarda a busca: #q=João 3:16)
   ========================================================= */
function irPara(q) {
  q = S(q).trim();
  if (!q) { $("#q").focus(); return; }
  const novo = "#q=" + encodeURIComponent(q);
  if (location.hash === novo) rotear(); else location.hash = novo;
}
function rotear() {
  const m = /^#q=(.*)$/.exec(location.hash);
  const q = m ? decodeURIComponent(m[1]) : "";
  $("#q").value = q;
  if (!q) return inicio();
  const ref = lerReferencia(q);
  if (ref) return estudar(ref);
  return pesquisar(q);
}
window.addEventListener("hashchange", rotear);
$("#busca").addEventListener("submit", e => { e.preventDefault(); irPara($("#q").value); });
document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => irPara(b.dataset.q)));

const vista = $("#vista");
const carregando = msg => el("div", { class: "status", role: "status" }, el("span", { class: "ponto" }), el("span", { text: msg }));
const aviso = msg => el("div", { class: "aviso", role: "alert", text: msg });
const ERRO_REDE = "Não consegui buscar os dados agora. Verifique a internet e tente de novo.";

/* =========================================================
   Início: versículo do dia + histórico
   ========================================================= */
const DO_DIA = ["Salmos 23:1", "João 3:16", "Romanos 8:28", "Isaías 40:31", "Filipenses 4:13", "Provérbios 3:5-6", "Jeremias 29:11", "Mateus 11:28", "Salmos 46:1", "Josué 1:9", "Lamentações 3:22-23", "2 Coríntios 12:9", "Hebreus 11:1", "1 João 4:8", "Salmos 121:1-2", "Romanos 12:2", "Gálatas 5:22-23", "Efésios 2:8", "Mateus 6:33", "Salmos 91:1", "João 14:6", "1 Coríntios 13:4", "Isaías 41:10", "Miqueias 6:8", "Salmos 119:105", "Tiago 1:5", "1 Pedro 5:7", "Romanos 5:8", "Salmos 37:5", "Apocalipse 21:4", "Habacuque 3:17-18"];
function inicio() {
  const hoje = new Date();
  const dia = Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 864e5);
  estudar(lerReferencia(DO_DIA[dia % DO_DIA.length]), "Versículo do dia");
}

function historico() {
  const h = store.get("verbo.hist", []);
  const box = $("#historico");
  box.hidden = !h.length;
  $("#historicoLista").replaceChildren(...h.map(x => el("button", { class: "chip", type: "button", text: x, onclick: () => irPara(x) })));
}
function lembrar(q) {
  let h = store.get("verbo.hist", []).filter(x => x !== q);
  h.unshift(q);
  store.set("verbo.hist", h.slice(0, 15));
  historico();
}
$("#limparHist").onclick = () => { store.set("verbo.hist", []); historico(); };

/* =========================================================
   Estudo de um versículo, passagem ou capítulo
   ========================================================= */
let geracao = 0;

async function estudar(ref, rotulo) {
  const minha = ++geracao;
  const { livro, cap } = ref;
  const v1 = ref.v1, v2 = ref.v2 || ref.v1;
  const titulo = nomeRef(livro, cap, v1, v2);
  chat = [];
  vista.replaceChildren(carregando("Abrindo " + titulo + "…"));
  window.scrollTo({ top: 0 });

  let versos;
  try { versos = await api.capitulo(trad, livro.n, cap); }
  catch { if (minha === geracao) vista.replaceChildren(aviso(ERRO_REDE)); return; }
  if (minha !== geracao) return;
  if (!Array.isArray(versos) || !versos.length) { vista.replaceChildren(aviso("Não encontrei " + titulo + " nesta tradução.")); return; }

  const ultimo = versos[versos.length - 1].verse;
  if (v1 && v1 > ultimo) { vista.replaceChildren(aviso(`${livro.nome} ${cap} tem ${ultimo} versículos.`)); return; }
  const doTrecho = v1 ? versos.filter(v => v.verse >= v1 && v.verse <= Math.min(v2, ultimo)) : versos;
  if (!rotulo) lembrar(titulo);
  document.title = titulo + " · Verbo";

  const partes = doTrecho.map(v => ({ n: v.verse, ...separarTitulo(v.text) }));
  const textoCorrido = partes.map(p => (partes.length > 1 ? p.n + " " : "") + p.texto).join(" ");
  estudoAtual = { ref: titulo, livro, cap, v1, v2, texto: partes.map(p => p.texto).join(" "), palavras: [] };

  // ----- Cabeçalho e texto -----
  const cab = el("div", { class: "passagem" },
    el("div", { class: "sobretitulo", text: (rotulo ? rotulo + " · " : "") + livro.genero }),
    el("h2", { text: titulo }));
  const tituloSalmo = partes.find(p => p.titulo);
  if (tituloSalmo && (!v1 || v1 === 1)) cab.append(el("div", { class: "titulo-salmo", text: tituloSalmo.titulo }));

  const bloco = el("blockquote", { class: "verso" });
  partes.forEach(p => {
    if (partes.length > 1) bloco.append(el("sup", { class: "nv", text: p.n }));
    bloco.append(el("span", { text: p.texto + " " }));
  });
  if (!v1) { // capítulo inteiro: cada versículo vira link para estudo
    bloco.replaceChildren(...partes.map(p => el("span", { class: "vlink" },
      el("button", { class: "nvbtn", type: "button", text: p.n, title: "Estudar o versículo " + p.n, onclick: () => irPara(`${livro.nome} ${cap}:${p.n}`) }),
      el("span", { text: p.texto + " " }))));
  }
  cab.append(bloco);

  const nomeTrad = (api.TRADUCOES.find(t => t.id === trad) || {}).nome || trad;
  const acoes = el("div", { class: "acoes" },
    el("span", { class: "trad", text: nomeTrad }),
    botaoOuvir(titulo + ". " + textoCorrido),
    el("button", { class: "btn", type: "button", text: "Copiar", onclick: e => copiar(`"${textoCorrido}" (${titulo}, ${trad})`, e.currentTarget) }),
    el("button", { class: "btn", type: "button", text: "Compartilhar", onclick: e => compartilhar(titulo, e.currentTarget) }));
  cab.append(acoes);

  // navegação entre capítulos / versículos
  cab.append(navegacao(livro, cap, v1, ultimo));
  vista.replaceChildren(cab);

  // ----- Seções do estudo (cada uma carrega sozinha) -----
  const secContexto = secao("Contexto do livro", null, contexto(livro));
  const secPalavras = secao("Significado das palavras", "No idioma original: hebraico no Antigo Testamento, grego no Novo. Números da Concordância de Strong.", carregando("Buscando o texto original…"));
  const secRefs = secao("Referências cruzadas", "Toque numa referência para estudá-la.", carregando("Buscando referências…"));
  const secComparar = secao("Comparar traduções", null, el("button", { class: "btn", type: "button", text: "Mostrar em todas as traduções", onclick: e => comparar(e.currentTarget.parentElement, livro, cap, doTrecho.map(v => v.verse)) }));
  vista.append(secPalavras, secRefs);
  if (v1) vista.append(secaoComentarios(livro, cap, v1));
  if (IA_URL) vista.append(secaoIA());
  vista.append(secComparar, secContexto, secaoInternet({ livro, cap, v1 }));
  if (!v1) { secPalavras.remove(); secRefs.remove(); }
  else {
    carregarPalavras(secPalavras.corpo, livro, cap, v1, Math.min(v2, ultimo), minha);
    carregarReferencias(secRefs.corpo, livro, cap, v1, Math.min(v2, ultimo), minha);
  }
}

function secao(titulo, sub, conteudo) {
  const corpo = el("div", { class: "corpo" }, conteudo);
  const s = el("section", { class: "bloco" }, el("h3", { text: titulo }), sub ? el("p", { class: "sub", text: sub }) : null, corpo);
  s.corpo = corpo;
  return s;
}

function navegacao(livro, cap, v1, ultimo) {
  const nav = el("nav", { class: "navcap", "aria-label": "Navegar" });
  const ant = v1 ? (v1 > 1 ? `${livro.nome} ${cap}:${v1 - 1}` : null) : (cap > 1 ? `${livro.nome} ${cap - 1}` : null);
  const prox = v1 ? (v1 < ultimo ? `${livro.nome} ${cap}:${v1 + 1}` : null) : (cap < livro.caps ? `${livro.nome} ${cap + 1}` : null);
  nav.append(
    el("button", { class: "btn", type: "button", text: "← Anterior", disabled: !ant, onclick: () => ant && irPara(ant) }),
    v1 ? el("button", { class: "btn", type: "button", text: "Ler o capítulo " + cap, onclick: () => irPara(`${livro.nome} ${cap}`) }) : null,
    el("button", { class: "btn", type: "button", text: "Próximo →", disabled: !prox, onclick: () => prox && irPara(prox) }));
  return nav;
}

function contexto(livro) {
  const dl = el("dl", { class: "ctx" },
    [["Livro", livro.nome], ["Autor", livro.autor], ["Época", livro.epoca], ["Gênero", livro.genero], ["Capítulos", livro.caps], ["Testamento", livro.n <= 39 ? "Antigo" : "Novo"]]
      .map(([k, v]) => el("div", null, el("dt", { text: k }), el("dd", { text: S(v) }))));
  return el("div", null, dl, el("p", { class: "leitura", text: livro.resumo }));
}

/* ----- Palavras no original (Strong) ----- */
// Palavras muito comuns (artigos, conjunções, preposições) ficam de fora
const COMUNS = new Set(["H853", "H3588", "H834", "H413", "H5921", "H3808", "H1931", "H3605", "H5973", "H4480", "H1961", "H559", "H3651", "H2088", "H518", "H408",
  "G3588", "G2532", "G1161", "G1063", "G846", "G1722", "G1519", "G3754", "G3756", "G3361", "G2443", "G1537", "G4314", "G1909", "G5100", "G3739", "G3778", "G1473", "G4771", "G2076", "G1510", "G235", "G3767", "G1223", "G5613", "G2596", "G575", "G3326", "G5228", "G3844", "G4012"]);

function tokens(texto, prefixo) {
  const out = [];
  const re = /([^<]*?)<S>(\d+)<\/S>/g;
  let m;
  while ((m = re.exec(S(texto)))) {
    const palavra = m[1].replace(/<[^>]+>/g, "").replace(/[׃,.;:·־!?“”"'’()\[\]]/g, " ").trim();
    out.push({ palavra, strong: prefixo + m[2] });
  }
  return out;
}

async function carregarPalavras(corpo, livro, cap, v1, v2, minha) {
  const prefixo = livro.n <= 39 ? "H" : "G";
  let orig, eng;
  try { [orig, eng] = await Promise.all([api.original(livro.n, cap), api.kjv(livro.n, cap).catch(() => [])]); }
  catch { if (minha === geracao) corpo.replaceChildren(aviso(ERRO_REDE)); return; }
  if (minha !== geracao) return;

  const noTrecho = arr => (arr || []).filter(v => v.verse >= v1 && v.verse <= v2);
  const glossas = new Map();
  noTrecho(eng).forEach(v => tokens(v.text, prefixo).forEach(t => {
    const g = t.palavra.split(/\s+/).slice(-3).join(" ");
    if (g && !glossas.has(t.strong)) glossas.set(t.strong, g);
  }));
  const vistos = new Map();
  noTrecho(orig).forEach(v => tokens(v.text, prefixo).forEach(t => {
    if (COMUNS.has(t.strong) || vistos.has(t.strong)) return;
    vistos.set(t.strong, { ...t, ingles: glossas.get(t.strong) || "" });
  }));
  const lista = [...vistos.values()].slice(0, 14);
  if (!lista.length) { corpo.replaceChildren(aviso("O texto original deste trecho não está disponível.")); return; }
  estudoAtual.palavras = lista;

  const grade = el("div", { class: "palavras" });
  lista.forEach(p => grade.append(cartaoPalavra(p)));
  corpo.replaceChildren(grade);
}

function cartaoPalavra(p) {
  const heb = p.strong[0] === "H";
  const pron = el("div", { class: "pron" });
  const resumo = el("p", { class: "resumo-strong" }, carregando("Consultando a Concordância de Strong…"));
  const card = el("article", { class: "palavra" },
    el("div", { class: "orig", text: p.palavra, lang: heb ? "he" : "grc", dir: "auto" }),
    pron,
    el("div", { class: "etiquetas" },
      el("a", { class: "etiqueta", href: linkLexico(p.strong), target: "_blank", rel: "noopener", text: "Strong " + p.strong, title: "Abrir no Blue Letter Bible" }),
      el("a", { class: "etiqueta", href: linkBibleHubStrong(p.strong), target: "_blank", rel: "noopener", text: "Bible Hub", title: "Concordância e usos no Bible Hub" }),
      p.ingles ? el("span", { class: "ingles", text: "KJV: “" + p.ingles + "”" }) : null),
    resumo,
    painelLexico("Brown-Driver-Briggs / Thayer", "BDBT", p),
    painelLexico("Concordância de Strong (completa)", "SECE", p),
    heb ? painelLexico("Léxico de Gesenius", "SCGES", p) : null);

  // Resumo curto da Concordância de Strong, visível sem abrir nada
  api.definicao(p.strong, "SECE").then(r => {
    const item = Array.isArray(r) && r[0];
    const txt = item ? el("div", null, sanitizar(item.definition)).textContent.replace(/\s+/g, " ") : "";
    const m = /Strongs?:\s*(.+?)(?:\s*KJV:|\s*Compare|\s*See |$)/i.exec(txt);
    const kjv = /KJV:\s*(.+?)(?:\.\s|$)/i.exec(txt);
    if (!m && !kjv) { resumo.replaceChildren(); return; }
    resumo.replaceChildren(
      m ? el("span", { text: m[1].trim().replace(/;\s*$/, "") }) : null,
      kjv ? el("span", { class: "usos", text: " Traduzida na KJV como: " + kjv[1].trim().slice(0, 160) }) : null,
      " ", el("a", { class: "link", href: traduzirLink((m ? m[1] : "") + (kjv ? ". Translated as: " + kjv[1] : "")), target: "_blank", rel: "noopener", text: "em português" }));
  }).catch(() => resumo.replaceChildren());

  // BDB/Thayer traz transliteração e pronúncia
  api.definicao(p.strong, "BDBT").then(r => {
    const item = Array.isArray(r) && r[0];
    if (!item) return;
    const txt = el("div", null, sanitizar(item.definition)).textContent;
    const translit = /Translitera\w*:\s*(.+?)\s*(?:\s-\s|Phonetic|$)/i.exec(txt);
    const fonet = /Phonetic:\s*(.+?)\s*(?:\s-\s|BDB|Definition|$)/i.exec(txt);
    if (translit) p.translit = translit[1].trim();
    pron.replaceChildren(
      p.translit ? el("span", { class: "tr", text: p.translit }) : null,
      fonet ? el("span", { class: "fon", text: "(" + fonet[1].trim() + ")" }) : null);
  }).catch(() => {});
  return card;
}

/** Um léxico que abre ao tocar, carregando só quando for aberto. */
function painelLexico(nome, dic, p) {
  const corpo = el("div", { class: "lexico" }, carregando("Abrindo…"));
  const det = el("details", null, el("summary", { text: nome + " (inglês)" }), corpo);
  let carregado = false;
  det.addEventListener("toggle", () => {
    if (!det.open || carregado) return;
    carregado = true;
    api.definicao(p.strong, dic).then(r => {
      const item = Array.isArray(r) && r[0];
      if (!item) { corpo.replaceChildren(el("p", { class: "sub", text: "Sem verbete neste léxico." })); return; }
      const html = dic === "BDBT" ? item.definition.replace(/^[\s\S]*?(?=<p class="(?:bdb_)?def"|<ol|- Definition)/i, "") : item.definition;
      const lex = el("div", null, sanitizar(html));
      corpo.replaceChildren(lex, el("a", { class: "link", href: traduzirLink(lex.textContent), target: "_blank", rel: "noopener", text: "Traduzir para o português" }));
    }).catch(() => { carregado = false; corpo.replaceChildren(aviso("Não consegui abrir este léxico.")); });
  });
  return det;
}

const traduzirLink = t => "https://translate.google.com/?sl=en&tl=pt&op=translate&text=" + encodeURIComponent(S(t).replace(/\s+/g, " ").trim().slice(0, 1500));
const linkLexico = s => {
  const L = s[0].toLowerCase(), num = s.slice(1);
  return `https://www.blueletterbible.org/lexicon/${L}${num}/kjv/${L === "h" ? "wlc" : "tr"}/0-1/`;
};
const linkBibleHubStrong = s => `https://biblehub.com/${s[0] === "H" ? "hebrew" : "greek"}/${s.slice(1)}.htm`;

/* ----- Mais na internet: Wikipédia, comentários clássicos e outros sites ----- */
function secaoInternet({ livro, cap, v1, termo }) {
  const s = secao("Mais na internet", "Informações de outros sites sobre " + (termo ? "“" + termo + "”" : "este texto") + ".", null);
  const wiki = el("div", { class: "wiki" }, carregando("Consultando a Wikipédia…"));
  const links = el("ul", { class: "links-ext" });
  const add = (texto, href, desc) => links.append(el("li", null, el("a", { href, target: "_blank", rel: "noopener", text: texto }), desc ? el("span", { class: "sub", text: " " + desc }) : null));

  if (livro) {
    const slug = BIBLEHUB[livro.n - 1];
    const refEn = `${slug.replace(/_/g, " ")} ${cap}${v1 ? ":" + v1 : ""}`;
    if (v1) {
      add("Comentários clássicos (Bible Hub)", `https://biblehub.com/commentaries/${slug}/${cap}-${v1}.htm`, "Matthew Henry, Barnes, Gill, Clarke, Jamieson-Fausset-Brown e outros, em inglês.");
      add("Interlinear hebraico/grego (Bible Hub)", `https://biblehub.com/interlinear/${slug}/${cap}-${v1}.htm`, "Palavra por palavra, com a tradução embaixo.");
      add("Versículo em dezenas de traduções (Bible Hub)", `https://biblehub.com/${slug}/${cap}-${v1}.htm`, null);
    } else {
      add("Comentários do capítulo (Bible Hub)", `https://biblehub.com/commentaries/${slug}/${cap}.htm`, "Comentaristas clássicos, em inglês.");
    }
    add("Blue Letter Bible", `https://www.blueletterbible.org/search/search.cfm?Criteria=${encodeURIComponent(refEn)}&t=KJV`, "Ferramentas de estudo, comentários e dicionários.");
    add("Bible Gateway (ARC, NVI, NVT…)", `https://www.biblegateway.com/passage/?search=${encodeURIComponent(refEn)}&version=ARC;NVI-PT;NVT`, "Comparar versões lado a lado.");
    add("Pesquisar no Google", `https://www.google.com/search?q=${encodeURIComponent(nomeRef(livro, cap, v1) + " estudo bíblico significado")}`, null);
    carregarWiki(wiki, wikiBusca(livro), livro.nome);
  } else {
    add("Pesquisar no Google", `https://www.google.com/search?q=${encodeURIComponent(termo + " significado bíblico")}`, null);
    add("Bible Hub (inglês)", `https://biblehub.com/topical/search.php?q=${encodeURIComponent(termo)}`, "Dicionários bíblicos e índice de tópicos.");
    carregarWiki(wiki, termo + " Bíblia", termo, [termo + " (teologia)", termo + " (cristianismo)", termo]);
  }
  s.corpo.append(wiki, links);
  if (IA_URL) s.corpo.append(botaoPesquisaIA(livro ? nomeRef(livro, cap, v1, estudoAtual && estudoAtual.v2) : termo, !!livro));
  return s;
}

async function carregarWiki(caixa, busca, rotulo, candidatos = []) {
  try {
    const achados = await api.wikiPesquisar(busca, 5);
    // Para palavras, tenta primeiro o artigo teológico (ex.: "Graça (teologia)"), evitando páginas de desambiguação
    let r = null;
    for (const t of candidatos) {
      const x = await api.wikiResumo(t).catch(() => null);
      if (x && x.type === "standard" && x.extract) { r = x; break; }
    }
    if (!r && achados.length) r = await api.wikiResumo(achados[0].title);
    if (!r || !r.extract) { caixa.replaceChildren(); return; }
    const titulo = S(r.title);
    const outros = achados.filter(a => a.title !== titulo).slice(0, 4).map(a => el("a", { class: "chip", href: api.wikiLink(a.title), target: "_blank", rel: "noopener", text: a.title }));
    caixa.replaceChildren(
      el("div", { class: "wiki-cartao" },
        el("div", { class: "sobretitulo", text: "Wikipédia" }),
        el("h4", null, el("a", { href: api.wikiLink(titulo), target: "_blank", rel: "noopener", text: titulo })),
        el("p", { class: "leitura", text: S(r.extract) }),
        outros.length ? el("div", { class: "chips" }, el("span", { class: "sub", text: "Veja também:" }), outros) : null));
  } catch { caixa.replaceChildren(el("p", { class: "sub", text: "A Wikipédia não respondeu agora sobre " + rotulo + "." })); }
}

function botaoPesquisaIA(assunto, ehTexto) {
  const botao = el("button", { class: "btn principal", type: "button", text: "Pesquisar na internet com IA" });
  const saida = el("div");
  botao.onclick = async () => {
    botao.disabled = true;
    saida.replaceChildren(carregando("Pesquisando em sites de estudo bíblico… pode levar até um minuto."));
    try {
      const r = await fetch(IA_URL, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acao: "internet", assunto, texto: ehTexto && estudoAtual ? estudoAtual.texto : "" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro);
      const fontes = (Array.isArray(j.fontes) ? j.fontes : []).filter(f => /^https:\/\//.test(S(f.url)));
      saida.replaceChildren(markdown(j.texto),
        fontes.length ? el("div", { class: "fontes" }, el("h4", { text: "Fontes consultadas" }),
          el("ul", { class: "links-ext" }, fontes.map(f => el("li", null, el("a", { href: f.url, target: "_blank", rel: "noopener", text: S(f.titulo) || f.url }))))) : null);
      botao.hidden = true;
    } catch { saida.replaceChildren(aviso("A pesquisa na internet não funcionou agora. Tente de novo daqui a pouco.")); botao.disabled = false; }
  };
  return el("div", { class: "pesquisa-ia" }, botao, saida);
}

/* ----- Referências cruzadas: OpenBible.info (ordenadas por relevância) + notas da TB, NAA e ARC ----- */
async function carregarReferencias(corpo, livro, cap, v1, v2, minha) {
  const [aberta, notas] = await Promise.all([
    fontes.referencias(livro.n, cap, v1, v2, 40).catch(() => []),
    Promise.all(["TB10", "NAA", "ARC09"].map(t => api.capituloComNotas(t, livro.n, cap).catch(() => [])))
  ]);
  if (minha !== geracao) return;

  // referências das notas de rodapé das traduções em português
  const dasNotas = new Map();
  notas.flat().filter(v => v && v.verse >= v1 && v.verse <= v2 && v.comment).forEach(v => {
    const re = /href='\/[A-Z0-9]+\/(\d+)\/(\d+)\/(\d+)(?:-(\d+))?'/g;
    let m;
    while ((m = re.exec(v.comment))) {
      const b = +m[1], c = +m[2], a = +m[3], z = m[4] ? +m[4] : a;
      if (b === livro.n && c === cap && a >= v1 && a <= v2) continue;
      if (livroPorNumero(b)) dasNotas.set(`${b}/${c}/${a}`, { livro: b, cap: c, v1: a, v2: z, votos: 0 });
    }
  });
  // junta as duas fontes: primeiro as mais votadas; as que também estão nas notas ganham destaque
  const lista = aberta.map(r => ({ ...r, nasNotas: dasNotas.has(`${r.livro}/${r.cap}/${r.v1}`) }));
  const ja = new Set(lista.map(r => `${r.livro}/${r.cap}/${r.v1}`));
  dasNotas.forEach((r, k) => { if (!ja.has(k)) lista.push({ ...r, nasNotas: true }); });
  lista.sort((a, b) => (b.nasNotas - a.nasNotas) * 50 + (b.votos - a.votos));
  if (!lista.length) { corpo.replaceChildren(el("p", { class: "sub", text: "Não encontrei referências cruzadas para este trecho." })); return; }

  const ul = el("ul", { class: "refs" });
  const mostrar = n => {
    lista.slice(ul.children.length, n).forEach(r => {
      const nome = nomeRef(livroPorNumero(r.livro), r.cap, r.v1, r.v2);
      const txt = el("div", { class: "rtexto", text: "…" });
      const selos = el("div", { class: "selos" },
        r.nasNotas ? el("span", { class: "selo", text: "nas notas da Bíblia" }) : null,
        r.votos >= 100 ? el("span", { class: "selo forte", text: "ligação forte" }) : null);
      ul.append(el("li", null,
        el("div", null, el("button", { class: "refbtn", type: "button", text: nome, onclick: () => irPara(nome) })),
        el("div", null, txt, selos.children.length ? selos : null)));
      api.versiculo(trad, r.livro, r.cap, r.v1).then(v => { txt.textContent = textoLimpo(v.text) + (r.v2 > r.v1 ? " …" : ""); }).catch(() => { txt.textContent = ""; });
    });
    mais.hidden = ul.children.length >= lista.length;
  };
  const mais = el("button", { class: "btn", type: "button", text: "Mostrar mais referências", onclick: () => mostrar(ul.children.length + 15) });
  corpo.replaceChildren(ul, mais,
    el("p", { class: "fonte-nota", text: "Fontes: OpenBible.info (referências votadas por leitores, a partir do Treasury of Scripture Knowledge) e notas de rodapé da Tradução Brasileira, NAA e ARC." }));
  mostrar(12);
}

/* ----- O que dizem os comentaristas (obras clássicas em domínio público, sem IA) ----- */
function secaoComentarios(livro, cap, verso) {
  const s = secao("O que dizem os comentaristas", `Comentários clássicos sobre ${nomeRef(livro, cap, verso)}, em domínio público. Os originais estão em inglês: toque em “Traduzir” para ler em português.`, null);
  const lista = el("div", { class: "comentarios" });
  const status = carregando("Reunindo os comentaristas…");
  s.corpo.append(status, lista);
  let achou = 0, pendentes = 0;
  const minha = geracao;
  pendentes = fontes.COMENTARIOS.filter(o => (livro.n >= 40 ? o.nt : o.at)).length;
  fontes.comentarios(livro.n, cap, verso, (obra, r) => {
    if (minha !== geracao) return;
    pendentes--;
    if (r && r.texto) { achou++; lista.append(cartaoComentario(obra, r)); }
    if (pendentes <= 0) status.replaceWith(achou ? el("p", { class: "fonte-nota", text: "Fonte: Free Use Bible API (bible.helloao.org). Obras em domínio público." }) : el("p", { class: "sub", text: "Nenhum dos comentaristas clássicos tem nota específica sobre este versículo. Experimente o versículo vizinho ou os links em “Mais na internet”." }));
  });
  return s;
}

// Tradutor embutido do navegador (inglês → português), criado uma vez e reaproveitado.
// Só é oferecido se o navegador confirmar, em até 3 s, que consegue traduzir.
let tradutorDisponivel = null;
function tradutorOk() {
  if (!tradutorDisponivel) {
    tradutorDisponivel = !("Translator" in self) ? Promise.resolve(false) : Promise.race([
      self.Translator.availability({ sourceLanguage: "en", targetLanguage: "pt" }).then(a => a === "available" || a === "downloadable", () => false),
      new Promise(ok => setTimeout(() => ok(false), 3000))
    ]);
  }
  return tradutorDisponivel;
}
let tradutorPromessa = null;
function obterTradutor(progresso) {
  if (!tradutorPromessa) {
    const criar = self.Translator.create({
      sourceLanguage: "en", targetLanguage: "pt",
      monitor(m) { m.addEventListener("downloadprogress", e => progresso && progresso(Math.round((e.loaded || 0) * 100))); }
    });
    const limite = new Promise((_, falha) => setTimeout(() => falha(new Error("demorou")), 60000));
    tradutorPromessa = Promise.race([criar, limite]);
    tradutorPromessa.catch(() => { tradutorPromessa = null; });
  }
  return tradutorPromessa;
}

function cartaoComentario(obra, r) {
  const paragrafos = r.texto.split(/\n+/).map(t => t.trim()).filter(Boolean);
  const LIMITE = 650;
  let curto = "";
  for (const p of paragrafos) { if (curto.length > LIMITE) break; curto += (curto ? "\n\n" : "") + p; }
  const longo = curto.length < r.texto.length - 20;
  const corpo = el("div", { class: "leitura com-texto" });
  const pintar = t => corpo.replaceChildren(...t.split(/\n+/).filter(Boolean).map(p => el("p", { text: p })));
  pintar(curto.length > LIMITE * 1.6 ? curto.slice(0, LIMITE) + "…" : curto);
  let aberto = false, traduzido = false;
  const btnMais = longo ? el("button", { class: "linkbtn", type: "button", text: "Ler comentário completo" }) : null;
  if (btnMais) btnMais.onclick = () => { aberto = !aberto; traduzido = false; pintar(aberto ? r.texto : curto); btnMais.textContent = aberto ? "Mostrar menos" : "Ler comentário completo"; };
  const textoAtual = () => (aberto ? r.texto : curto);
  const acoes = el("div", { class: "row" },
    btnMais,
    el("a", { class: "linkbtn", href: traduzirLink(textoAtual()), target: "_blank", rel: "noopener", text: "Traduzir (Google)", onclick: e => { e.currentTarget.href = traduzirLink(textoAtual()); } }));
  // tradução dentro da página, quando o navegador tem tradutor embutido (Chrome no computador)
  tradutorOk().then(ok => { if (!ok) return;
    const b = el("button", { class: "btn", type: "button", text: "Traduzir aqui" });
    b.onclick = async () => {
      if (traduzido) { pintar(textoAtual()); traduzido = false; b.textContent = "Traduzir aqui"; return; }
      b.disabled = true; b.textContent = "Traduzindo…";
      try {
        const t = await obterTradutor(p => { b.textContent = `Baixando o tradutor (só na 1ª vez)… ${p}%`; });
        b.textContent = "Traduzindo…";
        const partes = textoAtual().split(/\n+/).filter(Boolean);
        const out = [];
        for (const p of partes) out.push(await t.translate(p));
        pintar(out.join("\n\n")); traduzido = true; b.textContent = "Ver original";
      } catch { b.textContent = "Use o Google ao lado"; }
      finally { b.disabled = false; }
    };
    acoes.prepend(b);
  });
  return el("article", { class: "comentario" },
    el("div", { class: "com-autor" }, el("strong", { text: obra.nome }), el("span", { text: " · " + obra.obra + (r.trecho ? ` · comenta os versículos ${r.trecho}` : "") })),
    corpo, acoes);
}

/* ----- Comparar traduções ----- */
async function comparar(corpo, livro, cap, versos) {
  corpo.replaceChildren(carregando("Buscando as traduções…"));
  try {
    const res = await api.paralelo(api.TRADUCOES.map(t => t.id), livro.n, cap, versos);
    const box = el("div", { class: "comparar" });
    res.forEach((lista, i) => {
      const t = api.TRADUCOES[i];
      const texto = (lista || []).map(v => (versos.length > 1 ? v.verse + " " : "") + separarTitulo(v.text).texto).join(" ");
      if (texto) box.append(el("div", { class: "cmp" }, el("div", { class: "cmp-t", text: t.id, title: t.nome }), el("div", { class: "leitura", text: texto })));
    });
    corpo.replaceChildren(box);
  } catch { corpo.replaceChildren(aviso(ERRO_REDE)); }
}

/* =========================================================
   Busca por palavra ou frase
   ========================================================= */
async function pesquisar(q, pagina = 1, lista) {
  const minha = ++geracao;
  if (pagina === 1) {
    lembrar(q);
    document.title = "“" + q + "” · Verbo";
    vista.replaceChildren(carregando("Procurando “" + q + "” na Bíblia…"));
    window.scrollTo({ top: 0 });
  }
  let r;
  try { r = await api.buscar(trad, q, pagina); }
  catch { if (minha === geracao) vista.replaceChildren(aviso(ERRO_REDE)); return; }
  if (minha !== geracao) return;
  const res = (r && r.results) || [];
  const total = (r && r.total) || res.length;

  if (pagina === 1) {
    if (!res.length) {
      vista.replaceChildren(el("div", { class: "passagem" }, el("h2", { text: "“" + q + "”" }),
        aviso("Não encontrei esse texto na " + trad + ". Confira a grafia, tente uma palavra só, ou troque a tradução no alto da página.")));
      return;
    }
    lista = el("ul", { class: "resultados" });
    vista.replaceChildren(el("div", { class: "passagem" },
      el("div", { class: "sobretitulo", text: "Busca na Bíblia · " + trad }),
      el("h2", { text: "“" + q + "”" }),
      el("p", { class: "sub", text: `${total.toLocaleString("pt-BR")} ${total === 1 ? "versículo encontrado" : "versículos encontrados"} (incluindo palavras parecidas). Toque num deles para estudar.` })),
      lista);
    if (IA_URL && q.split(/\s+/).length <= 3) vista.append(secaoIATema(q));
    vista.append(secaoInternet({ termo: q }));
  }
  res.forEach(v => {
    const livro = livroPorNumero(v.book);
    if (!livro) return;
    const nome = nomeRef(livro, v.chapter, v.verse);
    const t = el("div", { class: "leitura" });
    // mantém o destaque <mark> da busca, sem outras marcações
    t.append(sanitizar(S(v.text).replace(/<sup>[\s\S]*?<\/sup>/gi, "")));
    lista.append(el("li", null, el("button", { class: "refbtn", type: "button", text: nome, onclick: () => irPara(nome) }), t));
  });
  vista.querySelector(".mais")?.remove();
  if (lista.children.length < total && res.length) {
    lista.after(el("button", { class: "btn mais", type: "button", text: "Ver mais resultados", onclick: () => pesquisar(q, pagina + 1, lista) }));
  }
}

/* =========================================================
   Ouvir, copiar, compartilhar
   ========================================================= */
function botaoOuvir(texto) {
  if (!("speechSynthesis" in window)) return null;
  const b = el("button", { class: "btn", type: "button", text: "Ouvir" });
  b.onclick = () => {
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.textContent = "Ouvir"; return; }
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "pt-BR";
    const voz = speechSynthesis.getVoices().find(v => /pt(-|_)BR/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^pt/i.test(v.lang));
    if (voz) u.voice = voz;
    u.rate = 0.95;
    u.onend = u.onerror = () => { b.textContent = "Ouvir"; };
    speechSynthesis.speak(u);
    b.textContent = "Parar";
  };
  return b;
}
async function copiar(texto, botao) {
  try { await navigator.clipboard.writeText(texto); avisoBotao(botao, "Copiado"); }
  catch { avisoBotao(botao, "Não deu para copiar"); }
}
async function compartilhar(titulo, botao) {
  const url = location.href;
  if (navigator.share) { try { await navigator.share({ title: titulo, url }); return; } catch { return; } }
  copiar(url, botao);
}
function avisoBotao(b, msg) { const o = b.textContent; b.textContent = msg; setTimeout(() => { b.textContent = o; }, 1800); }

/* =========================================================
   Módulo opcional de IA (pasta /ia). Só aparece se IA_URL estiver definido.
   ========================================================= */
async function chamarIA(corpo) {
  const r = await fetch(IA_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || "Falha na IA");
  return S(j.texto);
}

/** Markdown simples (títulos, listas, negrito) com tudo escapado antes. */
function markdown(md) {
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  let html = "", lista = null;
  for (const linha of S(md).split(/\r?\n/)) {
    const l = linha.trim();
    const li = /^([-*]|\d+\.)\s+(.*)$/.exec(l);
    if (li) { const tipo = /\d/.test(li[1]) ? "ol" : "ul"; if (lista !== tipo) { if (lista) html += `</${lista}>`; html += `<${tipo}>`; lista = tipo; } html += `<li>${inline(li[2])}</li>`; continue; }
    if (lista) { html += `</${lista}>`; lista = null; }
    if (!l) continue;
    const h = /^#{1,4}\s+(.*)$/.exec(l);
    html += h ? `<h4>${inline(h[1])}</h4>` : `<p>${inline(l)}</p>`;
  }
  if (lista) html += `</${lista}>`;
  const d = document.createElement("div");
  d.className = "ia-texto leitura";
  d.innerHTML = html;
  return d;
}

function secaoIA() {
  const s = secao("Explicação em português", "Gerada por IA a partir de léxicos e comentaristas clássicos. Confira sempre na sua Bíblia.", null);
  const botao = el("button", { class: "btn principal", type: "button", text: "Explicar este texto" });
  const saida = el("div");
  botao.onclick = async () => {
    botao.disabled = true;
    saida.replaceChildren(carregando("Preparando a explicação… pode levar até um minuto."));
    try {
      const texto = await chamarIA({ acao: "estudo", referencia: estudoAtual.ref, texto: estudoAtual.texto, palavras: estudoAtual.palavras.map(p => ({ strong: p.strong, original: p.palavra, translit: p.translit || "", ingles: p.ingles })) });
      saida.replaceChildren(markdown(texto));
      botao.hidden = true;
    } catch { saida.replaceChildren(aviso("A explicação não carregou agora. Tente de novo daqui a pouco.")); botao.disabled = false; }
  };
  s.corpo.append(botao, saida, caixaPergunta());
  return s;
}

function secaoIATema(tema) {
  const s = secao("O que a Bíblia diz sobre “" + tema + "”", "Explicação gerada por IA, com as palavras hebraicas e gregas.", null);
  const botao = el("button", { class: "btn principal", type: "button", text: "Explicar esta palavra" });
  const saida = el("div");
  botao.onclick = async () => {
    botao.disabled = true;
    saida.replaceChildren(carregando("Preparando a explicação…"));
    try { saida.replaceChildren(markdown(await chamarIA({ acao: "palavra", termo: tema }))); botao.hidden = true; }
    catch { saida.replaceChildren(aviso("A explicação não carregou agora. Tente de novo daqui a pouco.")); botao.disabled = false; }
  };
  s.corpo.append(botao, saida);
  return s;
}

function caixaPergunta() {
  const conversa = el("div", { class: "conversa" });
  const input = el("input", { id: "pergunta", placeholder: "Pergunte algo sobre este texto", "aria-label": "Sua pergunta" });
  const enviar = el("button", { class: "btn", type: "submit", text: "Perguntar" });
  const form = el("form", { class: "linha" }, input, enviar);
  form.onsubmit = async e => {
    e.preventDefault();
    const p = input.value.trim();
    if (!p) return;
    input.value = "";
    conversa.append(el("div", { class: "msg eu", text: p }));
    const resp = el("div", { class: "msg ia" }, carregando("Pensando…"));
    conversa.append(resp);
    chat.push({ role: "user", content: p });
    enviar.disabled = true;
    try {
      const t = await chamarIA({ acao: "pergunta", referencia: estudoAtual.ref, texto: estudoAtual.texto, conversa: chat.slice(-8) });
      chat.push({ role: "assistant", content: t });
      resp.replaceChildren(markdown(t));
    } catch { chat.pop(); resp.replaceChildren(aviso("Não consegui responder agora.")); }
    finally { enviar.disabled = false; }
  };
  return el("div", { class: "pergunte" }, el("h4", { text: "Pergunte sobre este texto" }), conversa, form);
}

/* =========================================================
   Lista de livros (índice)
   ========================================================= */
function montarIndice() {
  const at = el("div", { class: "livros" }), nt = el("div", { class: "livros" });
  LIVROS.forEach(l => (l.n <= 39 ? at : nt).append(el("button", { class: "livro", type: "button", text: l.nome, onclick: () => { $("#indice").open = false; irPara(l.nome + " 1"); } })));
  $("#indiceCorpo").replaceChildren(el("h4", { text: "Antigo Testamento" }), at, el("h4", { text: "Novo Testamento" }), nt);
}

/* ---------- início ---------- */
montarIndice();
historico();
rotear();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
