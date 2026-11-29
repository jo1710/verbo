// Os 66 livros da Bíblia: número (padrão usado pela API bolls.life), nome,
// abreviações aceitas na busca, quantidade de capítulos e um breve contexto.

export const LIVROS = [
  // ---------- Antigo Testamento ----------
  { n: 1, nome: "Gênesis", abrev: ["gn", "gen"], caps: 50, autor: "Tradicionalmente Moisés", epoca: "Escrito c. 1440–1400 a.C.", genero: "Lei / narrativa", resumo: "O livro dos começos: a criação, a queda, o dilúvio e a história dos patriarcas Abraão, Isaque, Jacó e José, de quem nasce o povo de Israel." },
  { n: 2, nome: "Êxodo", abrev: ["ex", "exo"], caps: 40, autor: "Tradicionalmente Moisés", epoca: "c. 1440–1400 a.C.", genero: "Lei / narrativa", resumo: "Deus liberta Israel da escravidão no Egito, entrega a Lei no monte Sinai e orienta a construção do tabernáculo." },
  { n: 3, nome: "Levítico", abrev: ["lv", "lev"], caps: 27, autor: "Tradicionalmente Moisés", epoca: "c. 1440–1400 a.C.", genero: "Lei", resumo: "Instruções sobre sacrifícios, sacerdócio, pureza e festas. O tema central é a santidade: “Sede santos, porque eu sou santo”." },
  { n: 4, nome: "Números", abrev: ["nm", "num"], caps: 36, autor: "Tradicionalmente Moisés", epoca: "c. 1440–1400 a.C.", genero: "Lei / narrativa", resumo: "Os 40 anos de Israel no deserto, entre o Sinai e a entrada em Canaã, marcados por recenseamentos, murmurações e a fidelidade de Deus." },
  { n: 5, nome: "Deuteronômio", abrev: ["dt", "deut"], caps: 34, autor: "Tradicionalmente Moisés", epoca: "c. 1400 a.C.", genero: "Lei / discursos", resumo: "Os últimos discursos de Moisés antes da entrada na terra prometida, relembrando a aliança e chamando o povo a amar a Deus de todo o coração." },
  { n: 6, nome: "Josué", abrev: ["js", "jos"], caps: 24, autor: "Tradicionalmente Josué", epoca: "c. 1400–1370 a.C.", genero: "Histórico", resumo: "A conquista e a divisão da terra de Canaã sob a liderança de Josué, sucessor de Moisés." },
  { n: 7, nome: "Juízes", abrev: ["jz", "jui"], caps: 21, autor: "Incerto (tradição: Samuel)", epoca: "c. 1050–1000 a.C.", genero: "Histórico", resumo: "Ciclos de desobediência, opressão, clamor e livramento por meio de juízes como Débora, Gideão e Sansão." },
  { n: 8, nome: "Rute", abrev: ["rt"], caps: 4, autor: "Incerto", epoca: "Período dos juízes; escrito talvez no tempo de Davi", genero: "Histórico / narrativa", resumo: "A história de lealdade e redenção da moabita Rute, que se torna bisavó do rei Davi." },
  { n: 9, nome: "1 Samuel", abrev: ["1sm", "1sam", "isamuel"], caps: 31, autor: "Incerto (inclui registros de Samuel)", epoca: "c. 1100–1010 a.C.", genero: "Histórico", resumo: "A transição dos juízes para a monarquia: Samuel, o rei Saul e a ascensão de Davi." },
  { n: 10, nome: "2 Samuel", abrev: ["2sm", "2sam", "iisamuel"], caps: 24, autor: "Incerto", epoca: "c. 1010–970 a.C.", genero: "Histórico", resumo: "O reinado de Davi: suas vitórias, a aliança de Deus com sua casa, seu pecado e as consequências na família." },
  { n: 11, nome: "1 Reis", abrev: ["1rs", "1re", "1reis"], caps: 22, autor: "Incerto (tradição: Jeremias)", epoca: "c. 970–850 a.C.", genero: "Histórico", resumo: "O reinado de Salomão, a construção do templo, a divisão do reino e o ministério do profeta Elias." },
  { n: 12, nome: "2 Reis", abrev: ["2rs", "2re", "2reis"], caps: 25, autor: "Incerto (tradição: Jeremias)", epoca: "c. 850–560 a.C.", genero: "Histórico", resumo: "Os reis de Israel e Judá, o ministério de Eliseu e a queda dos dois reinos, até o exílio na Babilônia." },
  { n: 13, nome: "1 Crônicas", abrev: ["1cr", "1cro"], caps: 29, autor: "Tradicionalmente Esdras", epoca: "Escrito c. 450–400 a.C.", genero: "Histórico", resumo: "Genealogias desde Adão e a história do reinado de Davi, com ênfase na adoração e no templo." },
  { n: 14, nome: "2 Crônicas", abrev: ["2cr", "2cro"], caps: 36, autor: "Tradicionalmente Esdras", epoca: "Escrito c. 450–400 a.C.", genero: "Histórico", resumo: "De Salomão até o exílio, destacando os reis de Judá que buscaram a Deus e os avivamentos espirituais." },
  { n: 15, nome: "Esdras", abrev: ["ed", "esd"], caps: 10, autor: "Esdras", epoca: "c. 538–450 a.C.", genero: "Histórico", resumo: "O retorno dos exilados a Jerusalém, a reconstrução do templo e a reforma espiritual conduzida por Esdras." },
  { n: 16, nome: "Neemias", abrev: ["ne", "nee"], caps: 13, autor: "Neemias", epoca: "c. 445–430 a.C.", genero: "Histórico", resumo: "A reconstrução dos muros de Jerusalém sob Neemias, em meio a oposição, oração e renovação da aliança." },
  { n: 17, nome: "Ester", abrev: ["et", "est"], caps: 10, autor: "Incerto", epoca: "c. 480–470 a.C.", genero: "Histórico / narrativa", resumo: "A rainha Ester arrisca a vida para salvar o povo judeu na Pérsia. Deus age nos bastidores, mesmo sem ser mencionado." },
  { n: 18, nome: "Jó", abrev: ["jo1", "jó"], caps: 42, autor: "Incerto", epoca: "Época patriarcal (data de escrita incerta)", genero: "Poesia / sabedoria", resumo: "Um homem justo enfrenta grande sofrimento. O livro trata da soberania e da sabedoria de Deus diante da dor." },
  { n: 19, nome: "Salmos", abrev: ["sl", "sal", "salmo", "ps"], caps: 150, autor: "Davi e outros (Asafe, filhos de Corá, Moisés, Salomão)", epoca: "c. 1400–450 a.C.", genero: "Poesia / hinos e orações", resumo: "O hinário de Israel: louvor, lamento, confissão, gratidão e confiança, escritos ao longo de quase mil anos." },
  { n: 20, nome: "Provérbios", abrev: ["pv", "pro", "prov"], caps: 31, autor: "Principalmente Salomão", epoca: "c. 950–700 a.C.", genero: "Sabedoria", resumo: "Ditos de sabedoria prática para a vida diária. “O temor do Senhor é o princípio do conhecimento”." },
  { n: 21, nome: "Eclesiastes", abrev: ["ec", "ecl"], caps: 12, autor: "“O Pregador”, tradicionalmente Salomão", epoca: "c. 935 a.C. (tradição)", genero: "Sabedoria", resumo: "Uma reflexão sobre o sentido da vida “debaixo do sol” e a conclusão de temer a Deus e guardar os seus mandamentos." },
  { n: 22, nome: "Cânticos", abrev: ["ct", "cantares", "canticodoscanticos", "canticos", "cantico", "cnt"], caps: 8, autor: "Tradicionalmente Salomão", epoca: "c. 960 a.C. (tradição)", genero: "Poesia", resumo: "Um poema de amor entre o noivo e a noiva, celebrando o amor conjugal; muitos o leem também como figura do amor de Deus pelo seu povo." },
  { n: 23, nome: "Isaías", abrev: ["is", "isa"], caps: 66, autor: "Isaías", epoca: "c. 740–680 a.C.", genero: "Profecia", resumo: "Juízo e consolação: chamados ao arrependimento, promessas de restauração e profecias sobre o Messias, o Servo sofredor." },
  { n: 24, nome: "Jeremias", abrev: ["jr", "jer"], caps: 52, autor: "Jeremias (com seu secretário Baruque)", epoca: "c. 627–580 a.C.", genero: "Profecia", resumo: "O “profeta chorão” anuncia o juízo sobre Judá e a promessa de uma nova aliança escrita no coração." },
  { n: 25, nome: "Lamentações", abrev: ["lm", "lam"], caps: 5, autor: "Tradicionalmente Jeremias", epoca: "c. 586 a.C.", genero: "Poesia / lamento", resumo: "Cinco poemas de luto pela destruição de Jerusalém, com um raio de esperança: “as misericórdias do Senhor… renovam-se cada manhã”." },
  { n: 26, nome: "Ezequiel", abrev: ["ez", "eze"], caps: 48, autor: "Ezequiel", epoca: "c. 593–570 a.C.", genero: "Profecia", resumo: "Profeta entre os exilados na Babilônia: visões da glória de Deus, juízo, o vale de ossos secos e a promessa de um novo coração." },
  { n: 27, nome: "Daniel", abrev: ["dn", "dan"], caps: 12, autor: "Daniel", epoca: "c. 605–530 a.C.", genero: "Narrativa / profecia apocalíptica", resumo: "A fidelidade de Daniel e seus amigos na Babilônia e visões sobre os reinos do mundo e o Reino eterno de Deus." },
  { n: 28, nome: "Oseias", abrev: ["os"], caps: 14, autor: "Oseias", epoca: "c. 755–715 a.C.", genero: "Profecia", resumo: "O casamento do profeta com uma esposa infiel ilustra o amor fiel de Deus por Israel, apesar da idolatria do povo." },
  { n: 29, nome: "Joel", abrev: ["jl"], caps: 3, autor: "Joel", epoca: "Data incerta", genero: "Profecia", resumo: "Uma praga de gafanhotos serve de alerta para o Dia do Senhor e para a promessa do derramamento do Espírito." },
  { n: 30, nome: "Amós", abrev: ["am"], caps: 9, autor: "Amós, pastor de Tecoa", epoca: "c. 760–750 a.C.", genero: "Profecia", resumo: "Um chamado à justiça social: “Corra o juízo como as águas, e a justiça como ribeiro perene”." },
  { n: 31, nome: "Obadias", abrev: ["ob"], caps: 1, autor: "Obadias", epoca: "Provavelmente após 586 a.C.", genero: "Profecia", resumo: "Juízo sobre Edom pelo orgulho e pela violência contra Judá, seu povo irmão." },
  { n: 32, nome: "Jonas", abrev: ["jn"], caps: 4, autor: "Tradicionalmente Jonas", epoca: "c. 785–760 a.C.", genero: "Narrativa / profecia", resumo: "O profeta que fugiu de Deus e a misericórdia divina que alcança até Nínive, a cidade inimiga." },
  { n: 33, nome: "Miqueias", abrev: ["mq", "miq"], caps: 7, autor: "Miqueias", epoca: "c. 735–700 a.C.", genero: "Profecia", resumo: "Juízo e esperança; anuncia que o Messias nasceria em Belém e resume o que Deus pede: praticar a justiça, amar a misericórdia e andar humildemente." },
  { n: 34, nome: "Naum", abrev: ["na"], caps: 3, autor: "Naum", epoca: "c. 663–612 a.C.", genero: "Profecia", resumo: "O anúncio da queda de Nínive, capital da Assíria, e da justiça de Deus." },
  { n: 35, nome: "Habacuque", abrev: ["hc", "hab"], caps: 3, autor: "Habacuque", epoca: "c. 610–605 a.C.", genero: "Profecia", resumo: "O profeta questiona Deus sobre o mal e aprende que “o justo viverá pela sua fé”." },
  { n: 36, nome: "Sofonias", abrev: ["sf", "sof"], caps: 3, autor: "Sofonias", epoca: "c. 640–620 a.C.", genero: "Profecia", resumo: "O Dia do Senhor como juízo e, depois, a alegria de Deus que se regozija sobre o seu povo com cânticos." },
  { n: 37, nome: "Ageu", abrev: ["ag"], caps: 2, autor: "Ageu", epoca: "520 a.C.", genero: "Profecia", resumo: "Exortação aos que voltaram do exílio para retomarem a reconstrução do templo." },
  { n: 38, nome: "Zacarias", abrev: ["zc", "zac"], caps: 14, autor: "Zacarias", epoca: "c. 520–480 a.C.", genero: "Profecia", resumo: "Visões de encorajamento para a reconstrução e várias profecias messiânicas, como a do rei montado num jumentinho." },
  { n: 39, nome: "Malaquias", abrev: ["ml", "mal"], caps: 4, autor: "Malaquias", epoca: "c. 430 a.C.", genero: "Profecia", resumo: "Último livro do Antigo Testamento: chama o povo de volta à fidelidade e anuncia o mensageiro que prepararia o caminho." },
  // ---------- Novo Testamento ----------
  { n: 40, nome: "Mateus", abrev: ["mt", "mat"], caps: 28, autor: "Mateus (Levi), apóstolo", epoca: "c. 50–70 d.C.", genero: "Evangelho", resumo: "Apresenta Jesus como o Messias prometido e Rei, cumprindo as profecias do Antigo Testamento. Contém o Sermão do Monte." },
  { n: 41, nome: "Marcos", abrev: ["mc", "mar"], caps: 16, autor: "João Marcos, companheiro de Pedro", epoca: "c. 55–65 d.C.", genero: "Evangelho", resumo: "O evangelho mais curto e dinâmico: Jesus como o Servo que veio para servir e dar a sua vida." },
  { n: 42, nome: "Lucas", abrev: ["lc", "luc"], caps: 24, autor: "Lucas, médico e companheiro de Paulo", epoca: "c. 60–62 d.C.", genero: "Evangelho", resumo: "Um relato organizado da vida de Jesus, com atenção especial aos pobres, às mulheres, aos excluídos e à oração." },
  { n: 43, nome: "João", abrev: ["jo", "joa"], caps: 21, autor: "João, apóstolo", epoca: "c. 85–95 d.C.", genero: "Evangelho", resumo: "Escrito “para que creiais que Jesus é o Cristo, o Filho de Deus”. Traz os sinais e as declarações “Eu sou”." },
  { n: 44, nome: "Atos", abrev: ["at", "atos", "atosdosapostolos"], caps: 28, autor: "Lucas", epoca: "c. 62 d.C.", genero: "Histórico", resumo: "O nascimento e a expansão da igreja pelo poder do Espírito Santo, de Jerusalém até Roma." },
  { n: 45, nome: "Romanos", abrev: ["rm", "rom"], caps: 16, autor: "Paulo", epoca: "c. 57 d.C.", genero: "Carta", resumo: "A exposição mais completa do evangelho: o pecado humano, a justificação pela fé, a vida no Espírito e o plano de Deus para Israel e as nações." },
  { n: 46, nome: "1 Coríntios", abrev: ["1co", "1cor"], caps: 16, autor: "Paulo", epoca: "c. 55 d.C.", genero: "Carta", resumo: "Correção de divisões e problemas numa igreja dividida; inclui o capítulo do amor (13) e o da ressurreição (15)." },
  { n: 47, nome: "2 Coríntios", abrev: ["2co", "2cor"], caps: 13, autor: "Paulo", epoca: "c. 56 d.C.", genero: "Carta", resumo: "Paulo defende seu ministério e fala do poder de Deus que se aperfeiçoa na fraqueza." },
  { n: 48, nome: "Gálatas", abrev: ["gl", "gal"], caps: 6, autor: "Paulo", epoca: "c. 48–55 d.C.", genero: "Carta", resumo: "A liberdade em Cristo: a salvação é pela graça, mediante a fé, e não pelas obras da Lei. Traz o fruto do Espírito." },
  { n: 49, nome: "Efésios", abrev: ["ef", "efe"], caps: 6, autor: "Paulo", epoca: "c. 60–62 d.C. (da prisão)", genero: "Carta", resumo: "As riquezas da graça em Cristo e a igreja como um só corpo; termina com a armadura de Deus." },
  { n: 50, nome: "Filipenses", abrev: ["fp", "fl", "fil"], caps: 4, autor: "Paulo", epoca: "c. 61 d.C. (da prisão)", genero: "Carta", resumo: "A carta da alegria, escrita da prisão: o exemplo da humildade de Cristo e o contentamento em toda situação." },
  { n: 51, nome: "Colossenses", abrev: ["cl", "col"], caps: 4, autor: "Paulo", epoca: "c. 60–62 d.C. (da prisão)", genero: "Carta", resumo: "A supremacia de Cristo sobre toda a criação e a suficiência dEle contra falsos ensinos." },
  { n: 52, nome: "1 Tessalonicenses", abrev: ["1ts", "1tes"], caps: 5, autor: "Paulo", epoca: "c. 50–51 d.C.", genero: "Carta", resumo: "Encorajamento a uma igreja jovem e perseguida, com ensino sobre a volta de Cristo." },
  { n: 53, nome: "2 Tessalonicenses", abrev: ["2ts", "2tes"], caps: 3, autor: "Paulo", epoca: "c. 51–52 d.C.", genero: "Carta", resumo: "Esclarecimentos sobre o Dia do Senhor e exortação a perseverar e trabalhar." },
  { n: 54, nome: "1 Timóteo", abrev: ["1tm", "1tim"], caps: 6, autor: "Paulo", epoca: "c. 62–64 d.C.", genero: "Carta pastoral", resumo: "Orientações ao jovem pastor Timóteo sobre a sã doutrina, a liderança e a vida na igreja." },
  { n: 55, nome: "2 Timóteo", abrev: ["2tm", "2tim"], caps: 4, autor: "Paulo", epoca: "c. 66–67 d.C.", genero: "Carta pastoral", resumo: "A última carta de Paulo antes da morte: “Combati o bom combate, acabei a carreira, guardei a fé”." },
  { n: 56, nome: "Tito", abrev: ["tt", "tit"], caps: 3, autor: "Paulo", epoca: "c. 63–65 d.C.", genero: "Carta pastoral", resumo: "Instruções para organizar as igrejas em Creta e viver de modo coerente com a graça de Deus." },
  { n: 57, nome: "Filemom", abrev: ["fm", "flm", "filemon"], caps: 1, autor: "Paulo", epoca: "c. 60–62 d.C.", genero: "Carta", resumo: "Paulo pede a Filemom que receba de volta o escravo Onésimo como irmão em Cristo." },
  { n: 58, nome: "Hebreus", abrev: ["hb", "heb"], caps: 13, autor: "Desconhecido", epoca: "c. 60–69 d.C.", genero: "Carta / sermão", resumo: "Jesus é superior aos anjos, a Moisés e ao sacerdócio antigo. Traz a “galeria da fé” do capítulo 11." },
  { n: 59, nome: "Tiago", abrev: ["tg", "tia"], caps: 5, autor: "Tiago, irmão do Senhor", epoca: "c. 45–50 d.C.", genero: "Carta", resumo: "Uma fé viva se mostra em obras: sabedoria prática sobre provações, o uso da língua e o cuidado com os pobres." },
  { n: 60, nome: "1 Pedro", abrev: ["1pe", "1pd"], caps: 5, autor: "Pedro, apóstolo", epoca: "c. 62–64 d.C.", genero: "Carta", resumo: "Esperança e firmeza para cristãos que sofrem, lembrando que são povo de Deus e peregrinos neste mundo." },
  { n: 61, nome: "2 Pedro", abrev: ["2pe", "2pd"], caps: 3, autor: "Pedro, apóstolo", epoca: "c. 64–67 d.C.", genero: "Carta", resumo: "Alerta contra falsos mestres e a certeza da volta do Senhor, que é paciente." },
  { n: 62, nome: "1 João", abrev: ["1jo"], caps: 5, autor: "João, apóstolo", epoca: "c. 85–95 d.C.", genero: "Carta", resumo: "Deus é luz e Deus é amor: sinais de quem tem a vida eterna e permanece em Cristo." },
  { n: 63, nome: "2 João", abrev: ["2jo"], caps: 1, autor: "João, apóstolo", epoca: "c. 85–95 d.C.", genero: "Carta", resumo: "Breve carta sobre andar na verdade e no amor e não receber falsos mestres." },
  { n: 64, nome: "3 João", abrev: ["3jo"], caps: 1, autor: "João, apóstolo", epoca: "c. 85–95 d.C.", genero: "Carta", resumo: "Elogio à hospitalidade de Gaio e alerta sobre a atitude orgulhosa de Diótrefes." },
  { n: 65, nome: "Judas", abrev: ["jd", "jud"], caps: 1, autor: "Judas, irmão de Tiago", epoca: "c. 65–80 d.C.", genero: "Carta", resumo: "Exortação a batalhar pela fé entregue aos santos, diante de falsos mestres." },
  { n: 66, nome: "Apocalipse", abrev: ["ap", "apo", "apc", "revelacao"], caps: 22, autor: "João, apóstolo", epoca: "c. 95 d.C.", genero: "Profecia apocalíptica", resumo: "A revelação de Jesus Cristo vencedor: cartas às igrejas, visões do trono de Deus e a promessa de novos céus e nova terra." }
];

// Nome de cada livro nos endereços do Bible Hub (biblehub.com), na mesma ordem
export const BIBLEHUB = ["genesis", "exodus", "leviticus", "numbers", "deuteronomy", "joshua", "judges", "ruth", "1_samuel", "2_samuel",
  "1_kings", "2_kings", "1_chronicles", "2_chronicles", "ezra", "nehemiah", "esther", "job", "psalms", "proverbs", "ecclesiastes", "songs",
  "isaiah", "jeremiah", "lamentations", "ezekiel", "daniel", "hosea", "joel", "amos", "obadiah", "jonah", "micah", "nahum", "habakkuk",
  "zephaniah", "haggai", "zechariah", "malachi", "matthew", "mark", "luke", "john", "acts", "romans", "1_corinthians", "2_corinthians",
  "galatians", "ephesians", "philippians", "colossians", "1_thessalonians", "2_thessalonians", "1_timothy", "2_timothy", "titus", "philemon",
  "hebrews", "james", "1_peter", "2_peter", "1_john", "2_john", "3_john", "jude", "revelation"];

// Códigos padrão (USFM) de cada livro, usados pela Free Use Bible API (bible.helloao.org)
export const USFM = ["GEN", "EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA", "1KI", "2KI", "1CH", "2CH", "EZR", "NEH", "EST",
  "JOB", "PSA", "PRO", "ECC", "SNG", "ISA", "JER", "LAM", "EZK", "DAN", "HOS", "JOL", "AMO", "OBA", "JON", "MIC", "NAM", "HAB", "ZEP",
  "HAG", "ZEC", "MAL", "MAT", "MRK", "LUK", "JHN", "ACT", "ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI",
  "TIT", "PHM", "HEB", "JAS", "1PE", "2PE", "1JN", "2JN", "3JN", "JUD", "REV"];
export const numeroPorUSFM = codigo => USFM.indexOf(String(codigo).toUpperCase()) + 1;

// Título do artigo de cada livro na Wikipédia em português (quando o nome do livro sozinho é ambíguo, a busca usa este)
export const wikiBusca = livro => (livro.n >= 40 && livro.n <= 43 ? "Evangelho segundo " + livro.nome : (livro.n === 44 ? "Atos dos Apóstolos" : livro.n >= 45 && livro.n <= 65 ? "Epístola " + livro.nome : "Livro de " + livro.nome));

const semAcento = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const chave = s => semAcento(String(s).toLowerCase()).replace(/[^a-z0-9]/g, "");

// Mapa de nomes e abreviações -> livro
const MAPA = new Map();
for (const l of LIVROS) {
  MAPA.set(chave(l.nome), l);
  for (const a of l.abrev) MAPA.set(chave(a), l);
}
// Ajustes: "Jó" e "João" sem acento ficam iguais ("jo"). "jo" = João; "jó" digitado com acento = Jó.
MAPA.set("jo", LIVROS[42]);
MAPA.set("salmo", LIVROS[18]);
MAPA.set("cantico", LIVROS[21]);

export const livroPorNumero = n => LIVROS[n - 1];

// Abreviação curta para mostrar (ex.: "Sl 23:1")
export function nomeRef(livro, cap, v1, v2) {
  let s = `${livro.nome} ${cap}`;
  if (v1) s += `:${v1}`;
  if (v2 && v2 !== v1) s += `-${v2}`;
  return s;
}

/**
 * Tenta entender uma referência bíblica digitada em português.
 * Aceita: "João 3:16", "jo 3.16", "1 Coríntios 13", "Sl 23:1-4", "1jo 4,8", "Jó 1:21".
 * Retorna { livro, cap, v1, v2 } ou null.
 */
export function lerReferencia(texto) {
  if (!texto) return null;
  const bruto = String(texto).trim();
  const m = /^\s*([1-3]|i{1,3}(?=\s))?\s*([a-zà-ú][a-zà-ú\s\.]*?)\s*\.?\s*(\d{1,3})(?:\s*[:\.,]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\s*$/i.exec(bruto);
  if (!m) return null;
  let prefixo = m[1] || "";
  if (/^i+$/i.test(prefixo)) prefixo = String(prefixo.length);
  const nomeDigitado = m[2].trim().toLowerCase();
  const nome = chave(nomeDigitado);
  // "Jó" (com acento) é o livro de Jó; "Jo"/"João" é o evangelho.
  let livro = (!prefixo && nomeDigitado === "jó") ? LIVROS[17] : MAPA.get(prefixo + nome);
  if (!livro) return null;
  const cap = parseInt(m[3], 10);
  if (cap < 1 || cap > livro.caps) return null;
  const v1 = m[4] ? parseInt(m[4], 10) : null;
  let v2 = m[5] ? parseInt(m[5], 10) : v1;
  if (v1 && v2 < v1) v2 = v1;
  return { livro, cap, v1, v2 };
}
