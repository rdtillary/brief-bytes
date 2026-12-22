export const TOPICS = {
  polity: "Polity", economy: "Economy", world: "World", environment: "Environment", science: "Science and tech",
  defence: "Defence", schemes: "Schemes and society", culture: "Art and culture", sports: "Sports",
};
// w: how much each topic matters, 1 to 3, in this order:
const ORDER = ["polity", "economy", "world", "environment", "science", "defence", "schemes", "culture", "sports"];
const w = (s) => Object.fromEntries(ORDER.map((t, i) => [t, +s[i]]));

export const EXAMS = [
  { id: "upsc", name: "UPSC", full: "UPSC Civil Services", site: "https://upsc.gov.in", mode: "deep", w: w("333332321"),
    paper: { polity: "GS Paper II, Governance", economy: "GS Paper III, Economy", world: "GS Paper II, International relations", environment: "GS Paper III, Environment", science: "GS Paper III, Science and tech", defence: "GS Paper III, Internal security", schemes: "GS Paper II, Social justice", culture: "GS Paper I, Art and culture", sports: "Prelims, General Studies" },
    pattern: ["Prelims GS Paper I: 100 questions, 200 marks, 2 hours", "Wrong answers in Prelims lose one third of the marks", "Mains GS I to IV: 250 marks each, written answers"],
    tip: "Read each card twice: once for the fact Prelims can ask, once for the argument Mains wants." },
  { id: "psc", name: "State PSC", full: "State PSC", site: null, mode: "deep", w: w("332222322"), section: "General Studies",
    pattern: ["Most states: Prelims, then Mains, then interview", "Question count and negative marking differ by state", "State news is asked along with national news"],
    tip: "For every national scheme, note how your own state runs it." },
  { id: "ssc", name: "SSC", full: "SSC CGL and CHSL", site: "https://ssc.gov.in", mode: "fact", w: w("222223233"), wfix: { defence: 2 }, section: "General Awareness",
    pattern: ["CGL Tier I: 25 General Awareness questions, 50 marks", "Wrong answers in Tier I lose 0.50 marks", "Questions are one line: who, where, when, which"],
    tip: "Turn each card into one question and one answer. That is how it will be asked." },
  { id: "bank", name: "Banking", full: "IBPS and SBI", site: "https://www.ibps.in", mode: "fact", w: w("132121211"), section: "General, Economy and Banking Awareness",
    pattern: ["PO exams test awareness in Mains, not in Prelims", "Banking and economy news carries the most weight", "Wrong answers lose one quarter of the marks"],
    tip: "Write down every number tied to RBI, budgets and trade. Banking papers ask for exact figures." },
  { id: "rrb", name: "Railways", full: "RRB NTPC and Group D", site: "https://www.rrbcdg.gov.in", mode: "fact", w: w("222222223"), section: "General Awareness",
    pattern: ["NTPC CBT 1: 40 of 100 questions are General Awareness", "NTPC CBT 2: 50 of 120 questions are General Awareness", "Wrong answers lose one third of the marks"],
    tip: "General Awareness is the largest section in NTPC. Ten cards a day adds up fast." },
  { id: "nda", name: "NDA", full: "NDA and NA", site: "https://upsc.gov.in", mode: "fact", w: w("223223112"), wfix: { defence: 3, science: 2 }, section: "General Ability Test, General Knowledge",
    pattern: ["General Ability Test: 600 marks, 150 questions", "General Knowledge is 400 of those 600 marks", "Wrong answers lose one third of the marks"],
    tip: "Defence news counts twice: once in the written paper, again at the SSB." },
  { id: "cds", name: "CDS", full: "Combined Defence Services", site: "https://upsc.gov.in", mode: "fact", w: w("323223112"), wfix: { defence: 3 }, section: "General Knowledge paper",
    pattern: ["General Knowledge: 120 questions, 100 marks, 2 hours", "Wrong answers lose one third of the marks", "OTA candidates sit English and General Knowledge only"],
    tip: "Learn joint exercises as pairs: the name and the partner country." },
  { id: "afcat", name: "AFCAT", full: "Air Force Common Admission Test", site: "https://afcat.cdac.in", mode: "fact", w: w("112123113"), wfix: { defence: 3, world: 2 }, section: "General Awareness",
    pattern: ["100 questions, 300 marks, 2 hours", "3 marks for a right answer, minus 1 for a wrong one", "General Awareness covers defence, sports and current events"],
    tip: "Know Air Force aircraft by maker, role and country." },
  { id: "capf", name: "CAPF", full: "CAPF Assistant Commandant", site: "https://upsc.gov.in", mode: "deep", w: w("323223221"), wfix: { defence: 3 }, section: "Paper I, and essays in Paper II",
    pattern: ["Paper I: General Ability and Intelligence, 250 marks", "Paper II: essay, precis and comprehension, 200 marks", "Wrong answers in Paper I lose one third of the marks"],
    tip: "Internal security and border stories feed both Paper I and the Paper II essay." },
  { id: "ssb", name: "SSB interview", full: "SSB interview", site: null, mode: "talk", w: w("223213212"), wfix: { defence: 3 }, section: "Group discussion, lecturette and interview",
    pattern: ["No written current affairs paper", "News comes up in group discussion, lecturette and the personal interview", "A lecturette is 3 minutes to prepare and 3 to speak"],
    tip: "For each saved card, be ready to speak for one minute without notes." },
];
for (const e of EXAMS) Object.assign(e.w, e.wfix);
export const examById = (id) => EXAMS.find((e) => e.id === id) || EXAMS[0];

const ASK = {
  polity: { deep: "Link it to the article, body or judgment behind it, then ask whether it shifts power between institutions.", fact: "Expect the post, the body, the article number or the date it took effect.", talk: "Take a side on the decision and give two reasons, then one fair point against you." },
  economy: { deep: "Explain cause and effect: what changed, who gains, who pays, and what it does to growth or prices.", fact: "Expect the figure, the institution that released it, and the full form.", talk: "Say in plain words how this reaches an ordinary household." },
  world: { deep: "Work out what is at stake for India: trade, energy, security or people living abroad.", fact: "Expect the country, its capital, the grouping and who chairs or hosts it.", talk: "Place it on a map first, then say what India should do and why." },
  environment: { deep: "Tie it to the law, the convention or the species status, then weigh growth against conservation.", fact: "Expect the state, the park or river, and the species or convention named.", talk: "Offer one practical step a district or a cantonment could take." },
  science: { deep: "Know what it does, where it is used, and the risk or ethical question it raises.", fact: "Expect the mission name, the agency and what makes it a first.", talk: "Explain it as if to someone in Class 8, then give one Indian use." },
  defence: { deep: "Connect it to self-reliance, border management or a change in the security picture.", fact: "Expect the platform, its maker or partner country, and which service gets it.", talk: "Know the platform's role well enough to answer three follow-up questions." },
  schemes: { deep: "Judge it on coverage, funding and delivery, not on its announced aims.", fact: "Expect the ministry, the launch year and who qualifies.", talk: "Say who it helps, where it falls short, and one fix you would make." },
  culture: { deep: "Note the period, region and style, and why it is being protected now.", fact: "Expect the state, the dynasty or the award and its winner.", talk: "Connect it to a place you have visited or to your own state." },
  sports: { deep: "Prelims rarely goes further than the event and the record. Note it and move on.", fact: "Expect the winner, the venue, the host country and any first.", talk: "Use it to talk about leadership, teamwork or handling pressure." },
};
const NOTE = {
  polity: ["Article, Act or Schedule involved", "Who has the power to decide", "Any earlier judgment or committee"],
  economy: ["Exact figure and the period it covers", "Who published it", "Whether it rose or fell"],
  world: ["Countries and capitals", "Grouping or treaty, with its headquarters", "India's stated position"],
  environment: ["Place, state and river", "IUCN or Ramsar status, if any", "Law or convention that applies"],
  science: ["Mission or technology name", "Agency behind it", "What it is used for"],
  defence: ["Platform and type", "Maker or partner country", "Service that operates it"],
  schemes: ["Ministry in charge", "Launch year and target", "Who is eligible"],
  culture: ["State or region", "Period or dynasty", "Recognition received"],
  sports: ["Winner and runner-up", "Venue and host", "Record or first"],
};
export const noteDown = (t) => NOTE[t];
export const examView = (exam, topic) => ({
  weight: exam.w[topic], label: ["", "Good to know", "Often asked", "High priority"][exam.w[topic]],
  paper: exam.paper?.[topic] || exam.section, ask: ASK[topic][exam.mode],
});

// Fixed facts worth revising when a name turns up in the news.
const G = [
  [/\bRBI\b|Reserve Bank of India/, "RBI", "Set up 1 April 1935, nationalised in 1949. Headquarters: Mumbai."],
  [/\bSEBI\b/, "SEBI", "Regulates securities markets. Statutory powers since 1992. Headquarters: Mumbai."],
  [/\bNABARD\b/, "NABARD", "Apex bank for farm and rural credit, set up 1982. Headquarters: Mumbai."],
  [/\bGST\b/, "GST", "In force from 1 July 2017 through the 101st Amendment. Council: Article 279A."],
  [/NITI Aayog/i, "NITI Aayog", "Replaced the Planning Commission on 1 January 2015. The Prime Minister chairs it."],
  [/Finance Commission/i, "Finance Commission", "Article 280. The President constitutes it every five years."],
  [/Election Commission|\bECI\b/, "Election Commission", "Article 324. Set up 25 January 1950, now marked as National Voters' Day."],
  [/Supreme Court/, "Supreme Court", "Article 124. Began on 28 January 1950. Judges retire at 65."],
  [/High Court/, "High Courts", "Article 214. Judges retire at 62. Writs are issued under Article 226."],
  [/\bCAG\b|Comptroller/, "CAG", "Article 148. Audits Union and state accounts. Six years or age 65."],
  [/Lok Sabha/, "Lok Sabha", "Article 81. Five-year term. Money Bills can start only here."],
  [/Rajya Sabha/, "Rajya Sabha", "Article 80. Never dissolved; a third of members retire every two years."],
  [/Winter Session|Parliament/, "Parliament", "Article 79: the President, Lok Sabha and Rajya Sabha. Sessions: Article 85."],
  [/\bGovernor\b/, "Governor", "Article 153. Appointed by the President under Article 155."],
  [/\bordinance\b/i, "Ordinance", "President: Article 123. Governor: Article 213."],
  [/\bISRO\b/, "ISRO", "Set up 15 August 1969. Headquarters: Bengaluru."],
  [/Gaganyaan/i, "Gaganyaan", "India's first crewed spaceflight programme. Launch vehicle: a human-rated LVM3."],
  [/Chandrayaan/i, "Chandrayaan-3", "Landed near the Moon's south pole on 23 August 2023, now National Space Day."],
  [/Aditya-L1/i, "Aditya-L1", "India's first solar observatory, launched 2 September 2023 to the L1 point."],
  [/\bNASA\b/, "NASA", "US space agency, set up 1958. Headquarters: Washington, D.C."],
  [/\bDRDO\b/, "DRDO", "Set up 1958 under the defence ministry. Headquarters: New Delhi."],
  [/\bHAL\b|Hindustan Aeronautics/, "HAL", "State-owned aircraft maker. Headquarters: Bengaluru."],
  [/HTT-40/, "HTT-40", "Basic trainer aircraft designed and built by HAL."],
  [/Tejas/, "Tejas", "Single-engine light combat aircraft, designed by ADA and built by HAL."],
  [/Rafale/, "Rafale", "Twin-engine multirole fighter made by Dassault Aviation, France."],
  [/Scorpene/i, "Scorpene", "French design by Naval Group. India's boats are the Kalvari class, built at Mazagon Dock, Mumbai."],
  [/BrahMos/i, "BrahMos", "India and Russia's supersonic cruise missile, named after the Brahmaputra and Moskva."],
  [/\bBSF\b/, "BSF", "Raised 1 December 1965. Guards the Pakistan and Bangladesh borders."],
  [/\bCRPF\b/, "CRPF", "Raised 1939 as the Crown Representative's Police; renamed 1949."],
  [/Coast Guard/, "Indian Coast Guard", "Formed 1 February 1977 under the defence ministry. Motto: Vayam Rakshamah."],
  [/Indian Navy/, "Indian Navy", "Navy Day is 4 December. Motto: Sham No Varunah."],
  [/Indian Air Force|\bIAF\b/, "Indian Air Force", "Raised 8 October 1932. Motto: Nabham Sparsham Deeptam."],
  [/Indian Army/, "Indian Army", "Army Day is 15 January. Headquarters: New Delhi."],
  [/\bNATO\b/, "NATO", "Set up 1949 by the Washington Treaty. Headquarters: Brussels."],
  [/Security Council|\bUNSC\b/, "UN Security Council", "15 members: 5 permanent with a veto, 10 elected for two years."],
  [/United Nations|\bUN\b/, "United Nations", "Founded 24 October 1945. Headquarters: New York."],
  [/\bBRICS\b/, "BRICS", "First summit in 2009. Its New Development Bank is based in Shanghai."],
  [/\bG20\b/, "G20", "Formed 1999. India hosted the 2023 summit in New Delhi. No permanent secretariat."],
  [/\bASEAN\b/, "ASEAN", "Founded 1967 by the Bangkok Declaration. Secretariat: Jakarta."],
  [/\bQuad\b/, "Quad", "India, the United States, Japan and Australia."],
  [/\bSCO\b/, "SCO", "Founded 2001 in Shanghai. Secretariat: Beijing."],
  [/\bWTO\b/, "WTO", "Began 1 January 1995, replacing GATT. Headquarters: Geneva."],
  [/\bIMF\b/, "IMF", "Agreed at Bretton Woods, 1944. Headquarters: Washington, D.C."],
  [/World Bank/, "World Bank", "Agreed at Bretton Woods, 1944. Headquarters: Washington, D.C."],
  [/\bWHO\b/, "WHO", "Founded 7 April 1948, marked as World Health Day. Headquarters: Geneva."],
  [/UNESCO/, "UNESCO", "Founded 1945. Headquarters: Paris."],
  [/\bIUCN\b/, "IUCN", "Keeps the Red List of threatened species. Headquarters: Gland, Switzerland."],
  [/Ramsar/i, "Ramsar Convention", "Wetlands treaty signed 2 February 1971 in Ramsar, Iran."],
  [/Great Indian Bustard/i, "Great Indian Bustard", "Critically Endangered. State bird of Rajasthan."],
  [/elephant/i, "Project Elephant", "Launched 1992. The elephant is India's National Heritage Animal."],
  [/\btigers?\b/i, "Project Tiger", "Launched 1 April 1973. Run through the NTCA."],
  [/green hydrogen/i, "National Green Hydrogen Mission", "Approved January 2023. Target: 5 million tonnes a year by 2030."],
  [/Strait of Hormuz|Hormuz/, "Strait of Hormuz", "Joins the Persian Gulf to the Gulf of Oman, between Iran and Oman."],
  [/Bangladesh/, "Bangladesh", "Capital: Dhaka. Shares India's longest land border, 4,096 km."],
  [/Sri Lanka/, "Sri Lanka", "Separated from India by the Palk Strait. Legislative capital: Sri Jayawardenepura Kotte."],
  [/\bEgypt/, "Egypt", "Capital: Cairo. The Suez Canal joins the Mediterranean and Red Seas."],
  [/\bUPI\b/, "UPI", "Launched 2016. Run by the National Payments Corporation of India."],
  [/core sector/i, "Eight core industries", "Coal, crude oil, natural gas, refinery products, fertilisers, steel, cement, electricity."],
  [/Olympic/i, "Olympics", "The IOC was founded in 1894. Headquarters: Lausanne, Switzerland."],
];
export const facts = (a) => { const s = a.title + " " + a.summary; return G.filter(([r]) => r.test(s)).slice(0, 4).map(([, name, fact]) => ({ name, fact })); };

const HOUR = 36e5;
// Best cards for this exam first, fresh before stale, never one topic back to back for long.
export function rank(cards, exam) {
  const val = (a) => (a.pinned ? 1000 : 0) + exam.w[a.topic] * 9 + Math.min(a.score, 10) - (Date.now() - new Date(a.published_at)) / HOUR * 0.4;
  const pool = cards.map((a) => ({ a, v: val(a) })).sort((x, y) => y.v - x.v), out = [];
  while (pool.length) {
    const last = out.slice(-2).map((a) => a.topic);
    let i = pool.slice(0, 40).findIndex((p) => p.a.pinned || (p.a.topic !== last[1] && !(last[0] === p.a.topic && pool.length > 6)));
    if (i < 0) i = 0;
    out.push(pool.splice(i, 1)[0].a);
  }
  return out;
}
export const ago = (d) => { const m = Math.max(1, Math.round((Date.now() - new Date(d)) / 6e4)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : m < 2880 ? "Yesterday" : `${Math.round(m / 1440)} days ago`; };
export const nextUpdate = () => { const d = new Date(Date.now() + 5.5 * HOUR); let h = d.getUTCHours() + 1; if (h % 2 === 0) h++; h %= 24; return `${h % 12 || 12}:00 ${h < 12 ? "am" : "pm"}`; };
export const daysTo = (d) => Math.round((new Date(d + "T00:00:00+05:30") - new Date(new Date(Date.now() + 5.5 * HOUR).toISOString().slice(0, 10) + "T00:00:00+05:30")) / 864e5);
export const niceDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
