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
  { id: "ssb", name: "SSB", full: "SSB interview", site: null, mode: "talk", w: w("223213212"), wfix: { defence: 3 }, section: "Group discussion, lecturette and interview",
    pattern: ["No written current affairs paper", "News comes up in group discussion, lecturette and the personal interview", "A lecturette is 3 minutes to prepare and 3 to speak"],
    tip: "For each saved card, be ready to speak for one minute without notes." },
];
for (const e of EXAMS) Object.assign(e.w, e.wfix);
// Each exam has its own colours: ground, main, accent. Topic colours are the same everywhere.
const LOOK = {
  upsc: ["#D5E8E8", "#0D5560", "#FFC02E"], psc: ["#E8E0F3", "#5B2C8A", "#FFB02E"], ssc: ["#DFE3F8", "#343C9C", "#FF8562"],
  bank: ["#DFEFD3", "#1B6532", "#FFCB1F"], rrb: ["#FBE0C8", "#A53F08", "#FFD23F"], nda: ["#F2DADF", "#74152F", "#F0BA4B"],
  cds: ["#E3E7CB", "#46521A", "#F3B52B"], afcat: ["#CFE8F8", "#075C96", "#FFAA33"], capf: ["#EFE2C6", "#67451A", "#FF9A4D"], ssb: ["#DBE2E8", "#22313E", "#FF8A4A"],
};
for (const e of EXAMS) [e.bg, e.main, e.acc] = LOOK[e.id];
export function wear(exam) {
  const s = document.documentElement.style, c = exam ? [exam.bg, exam.main, exam.acc] : ["#EEF1F4", "#16202C", "#FFC02E"];
  ["--bg", "--main", "--acc"].forEach((k, i) => s.setProperty(k, c[i]));
  document.querySelector("meta[name=theme-color]")?.setAttribute("content", c[0]);
}

// Which stage of the exam a topic can turn up in.
const STAGE = {
  upsc: (t) => (t === "sports" ? ["Prelims"] : ["Prelims", "Mains"]), psc: (t) => (t === "sports" ? ["Prelims"] : ["Prelims", "Mains"]),
  ssc: () => ["Tier I", "Tier II"], bank: () => ["Mains", "Interview"], rrb: () => ["CBT 1", "CBT 2"], nda: () => ["GAT", "SSB"], cds: () => ["GK paper", "SSB"],
  afcat: () => ["AFCAT", "AFSB"], capf: (t) => (t === "sports" ? ["Paper I"] : ["Paper I", "Paper II"]), ssb: () => ["GD", "Lecturette"],
};
const DISCUSS = {
  polity: "Does this strengthen or weaken accountability? Give one constitutional provision in support.",
  economy: "What does this mean for growth, jobs and prices? Suggest one policy step.",
  world: "How should India respond? Weigh its strategic interests against its stated principles.",
  environment: "Can development and conservation both win here? Answer with one Indian example.",
  science: "What can this do for India, and what must be regulated?",
  defence: "What does this change for India's security, and for self-reliance in defence?",
  schemes: "What usually stops programmes like this from reaching people, and how would you fix it?",
  culture: "Why does protecting this matter today, beyond tourism?",
  sports: "What does this say about India's sporting system?",
};
export const practice = (exam, t) => ({
  upsc: ["Answer in 150 words", DISCUSS[t]], psc: ["Answer in 150 words", DISCUSS[t] + " Add an example from your state."], capf: ["Essay seed", DISCUSS[t]],
  ssc: ["10-second recall", "Cover the card. Name the who, the where and the when."], rrb: ["10-second recall", "Cover the card. Name the who, the where and the when."],
  bank: ["Number check", "Cover the card. Say every figure in it, and what each one measures."],
  nda: ["Recall, then speak", "Name the key facts without looking. Then give your view in three sentences, as you would at the SSB."],
  cds: ["Recall, then speak", "Name the key facts without looking. Then give your view in three sentences, as you would at the SSB."],
  afcat: ["Recall in one breath", "Name the country, the platform or person, and the first or record, if there is one."],
  ssb: ["Lecturette, 3 minutes", "Open with the news. Then cover the cause, the effect on India and the way forward. " + DISCUSS[t]],
}[exam.id]);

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
  paper: exam.paper?.[topic] || exam.section, ask: ASK[topic][exam.mode], stages: STAGE[exam.id](topic),
});

// Fixed facts worth revising when a name turns up in the news.
const G = [
  // Specific names first, countries last, so the sharpest facts show.
  [/Article 370/, "Article 370", "Gave Jammu and Kashmir special status. Made inoperative on 5 August 2019; the Supreme Court upheld this in December 2023."],
  [/Starship|SpaceX/, "SpaceX Starship", "A two-stage, fully reusable rocket built in Texas. The booster is meant to be caught by the launch tower's arms."],
  [/coal gasification/i, "Coal gasification", "Turns coal into syngas, a mix of carbon monoxide and hydrogen, used to make methanol, fertiliser and other fuels."],
  [/rare[- ]earth/i, "Rare earths", "A group of 17 elements: the 15 lanthanides plus scandium and yttrium. China leads both mining and processing."],
  [/\bCEPA\b|\bFTA\b|trade deals?|free trade/i, "Trade agreements", "An FTA cuts duties on most goods. A CEPA goes wider and also covers services, investment and other areas."],
  [/\bFIU\b/, "FIU-IND", "India's Financial Intelligence Unit, set up in 2004. It receives reports of suspicious transactions and works under the finance ministry."],
  [/\bASI\b|heritage sites?|monuments?/i, "Archaeological Survey of India", "Founded in 1861 with Alexander Cunningham as its first head. It protects monuments under the AMASR Act, 1958."],
  [/aircraft carrier/i, "India's aircraft carriers", "INS Vikramaditya, bought from Russia, and INS Vikrant, built at Cochin Shipyard and commissioned in September 2022."],
  [/C-130J/, "C-130J Super Hercules", "Four-engine turboprop transport by Lockheed Martin, USA. It can land on short, unprepared airstrips."],
  [/SCALP|Storm Shadow/, "SCALP", "Air-launched, long-range cruise missile made by MBDA. Britain calls its version Storm Shadow."],
  [/Patriot (missile|system)|Patriot/, "Patriot", "American surface-to-air missile system that intercepts aircraft and ballistic missiles. Made by RTX, formerly Raytheon."],
  [/\bNIA\b/, "NIA", "National Investigation Agency, set up under the NIA Act, 2008 after the 26/11 Mumbai attacks. It works under the home ministry."],
  [/\bMERS\b/, "MERS", "Middle East Respiratory Syndrome, caused by a coronavirus. First identified in Saudi Arabia in 2012 and linked to camels."],
  [/stem cell/i, "Stem cells", "Cells that can renew themselves and turn into other cell types. ICMR sets the national research guidelines."],
  [/\bDNA\b/, "DNA", "The double-helix structure was described by Watson and Crick in 1953. DNA evidence is used to identify people."],
  [/Fields Medal/i, "Fields Medal", "Awarded every four years to mathematicians under 40. Often described as the Nobel Prize of mathematics."],
  [/leopard/i, "Leopard", "Listed as Vulnerable by the IUCN and protected under Schedule I of the Wild Life (Protection) Act, 1972."],
  [/poach(ing|ers?)|hunting cases?|illegal hunting/i, "Wild Life (Protection) Act", "Passed in 1972. It bans hunting of scheduled species and provides for sanctuaries and national parks."],
  [/Desert National Park/i, "Desert National Park", "In Jaisalmer and Barmer districts, Rajasthan. The main home of the Great Indian Bustard."],
  [/Ladakh/, "Ladakh", "A Union Territory without a legislature since 31 October 2019. Its two original districts are Leh and Kargil."],
  [/supplementary|extra net spending|net spending/i, "Supplementary grants", "Extra spending beyond the Budget needs Parliament's approval under Article 115."],
  [/Union Budget|Budget 20\d\d/i, "Union Budget", "The Constitution calls it the Annual Financial Statement, under Article 112. It has been presented on 1 February since 2017."],
  [/petrol|diesel|\bOMCs?\b|crude/i, "Oil marketing companies", "The three state-owned ones are Indian Oil, Bharat Petroleum and Hindustan Petroleum. India imports most of its crude oil."],
  [/foodgrain|crop loss|\bkharif\b|\brabi\b/i, "Crop seasons", "Kharif is sown with the monsoon, around June. Rabi is sown from October. Zaid falls between the two in summer."],
  [/temple funds|HR&CE/i, "Religious bodies and the state", "Article 26 lets religious groups manage their own affairs, subject to public order, morality and health."],
  [/tribal rights|Scheduled Tribes?|\btribal\b/i, "Tribal areas", "The Fifth Schedule covers Scheduled Areas in most states. The Sixth covers parts of Assam, Meghalaya, Tripura and Mizoram."],
  [/Encroach/i, "Right to property", "No longer a fundamental right since the 44th Amendment, 1978. It is now a constitutional right under Article 300A."],
  [/adjournment/i, "Adjournment motion", "Used to raise an urgent matter of public importance. It needs the support of 50 members and is allowed only in the Lok Sabha."],
  [/collegium|as Supreme Court|Supreme Court judges?/i, "Appointing judges", "The President appoints Supreme Court judges under Article 124. In practice, names come from the collegium of senior judges."],
  [/airlines?|aviation/i, "Civil aviation", "The DGCA is India's aviation safety regulator. The Bureau of Civil Aviation Security handles security."],
  [/\bAI\b|artificial intelligence/i, "Artificial intelligence", "The IndiaAI Mission was approved in March 2024 with an outlay of over ₹10,300 crore."],
  [/semiconductor|\bchips?\b|Nvidia/i, "Semiconductors", "The India Semiconductor Mission began in December 2021 with an outlay of ₹76,000 crore."],
  [/satellite|missile warning/i, "Satellite orbits", "Low Earth orbit runs up to 2,000 km. A geostationary satellite stays above one point at about 35,786 km."],
  [/nuclear/i, "Nuclear energy", "India's first reactor, Apsara, started in 1956. Homi Bhabha planned the three-stage programme that ends with thorium."],
  [/wrestling|Zagreb|Antim/i, "Indian wrestling", "K. D. Jadhav won independent India's first individual Olympic medal, a wrestling bronze at Helsinki in 1952."],
  [/\bFIFA\b/, "FIFA", "World football's governing body, founded in 1904. Headquarters: Zurich. The 2026 World Cup was shared by the USA, Canada and Mexico."],
  [/\bBCCI\b|cricket/i, "BCCI", "Runs cricket in India. Founded in 1928. Headquarters: Mumbai."],
  [/Bab el-Mandeb|Houthi|Yemen|Red Sea/i, "Bab el-Mandeb", "The strait between Yemen and the Horn of Africa. It joins the Red Sea to the Gulf of Aden."],
  [/peacekeep/i, "UN peacekeeping", "Began in 1948. India has long been among the largest contributors of troops."],
  [/Secretary[- ]General/i, "UN Secretary-General", "Appointed by the General Assembly on the Security Council's recommendation, for a five-year term."],
  [/migration|migrant/i, "Migration", "The International Organization for Migration became part of the UN system in 2016. Headquarters: Geneva."],
  [/\bIED\b|\bterror(ist|ism)?\b/i, "Anti-terror law", "The main law is the Unlawful Activities (Prevention) Act, 1967, usually called UAPA."],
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
  [/\bMEA\b|summon\w* .{0,40}(diplomat|envoy|ambassador|high commissioner)/i, "Diplomatic protest", "A government summons a foreign envoy to lodge a formal complaint. Envoys are protected by the Vienna Convention, 1961."],
  [/India\S* .{0,60}\bexport(s|ers)?\b/i, "India's trade data", "Released every month by the commerce ministry. Export policy is run by the DGFT."],
  [/Crimea|Ukrain/, "Ukraine", "Capital: Kyiv. Russia annexed Crimea in 2014 and launched its full invasion in February 2022."],
  [/Israel|Gaza|Hamas/, "Israel and Gaza", "Gaza lies on the Mediterranean and borders Israel and Egypt. India supports a two-state solution."],
  [/Lebanon|Hezbollah|Beirut/, "Lebanon", "Capital: Beirut. Borders Israel and Syria. The UN force there is called UNIFIL."],
  [/Saudi/, "Saudi Arabia", "Capital: Riyadh. A founding member of OPEC and home to Mecca and Medina."],
  [/\bIran\b/, "Iran", "Capital: Tehran. India helped develop its Chabahar port, a route to Afghanistan and Central Asia."],
  [/Taiwan/, "Taiwan Strait", "Separates Taiwan from mainland China and links the East and South China Seas."],
  [/North Korea|South Korea/, "Korean Peninsula", "Divided near the 38th parallel. The 1953 armistice stopped the war, but no peace treaty followed."],
  [/Canada/, "Canada", "Capital: Ottawa. A member of the G7, NATO and the Commonwealth."],
  [/Cuba/, "Cuba", "Capital: Havana. The largest island in the Caribbean. The 1962 missile crisis centred on it."],
  [/Philippin/, "Philippines", "Capital: Manila. The first foreign buyer of the BrahMos missile."],
  [/Thai\b|Thailand/, "Thailand", "Capital: Bangkok. A member of ASEAN and BIMSTEC."],
  [/Singapore/, "Singapore", "Lies at the southern tip of the Malay Peninsula, on the Strait of Malacca."],
  [/Malaysia/, "Malaysia", "Capital: Kuala Lumpur. Its king is chosen for five years from among the state rulers."],
  [/\bEU\b|European Union/, "European Union", "27 members. Main seat: Brussels. The Maastricht Treaty of 1993 created it in its present form."],
  [/France|French/, "France", "Capital: Paris. India's strategic partner since 1998 and maker of the Rafale."],
  [/Pakistan/, "India and Pakistan border", "The Radcliffe Line, drawn in 1947. The Line of Control dates from the Simla Agreement of 1972."],
  [/China|Chinese/, "India and China border", "3,488 km long and largely undemarcated. The Line of Actual Control divides the two sides."],
  [/Russia/, "Russia", "Capital: Moscow. The world's largest country by area, spread over 11 time zones."],
  [/\bU\.?S\.?\b|United States|America/, "United States Congress", "Two houses: the Senate with 100 members and the House of Representatives with 435."],
];
// When a story names nothing above, one of these keeps the card useful.
const QUICK = {
  polity: [["Money Bill", "Defined in Article 110. The Speaker certifies it, and the Rajya Sabha can hold it for only 14 days."], ["Basic structure", "Set out in the Kesavananda Bharati case, 1973. Parliament cannot amend away the Constitution's core features."], ["Anti-defection law", "The Tenth Schedule, added by the 52nd Amendment in 1985. The presiding officer decides cases."]],
  economy: [["Repo rate", "The rate at which RBI lends to banks. A six-member Monetary Policy Committee sets it."], ["Inflation target", "4 percent, with a band of 2 percent either way, measured by the Consumer Price Index."], ["Fiscal deficit", "Total spending minus total receipts, leaving out borrowing. The FRBM Act dates from 2003."]],
  world: [["UN General Assembly", "All 193 member states sit in it, with one vote each. It meets in New York every September."], ["International Court of Justice", "15 judges with nine-year terms. It sits at The Hague, in the Netherlands."], ["Neighbourhood First", "India's policy of giving priority to ties with its immediate neighbours."]],
  environment: [["National Green Tribunal", "Set up in 2010 to settle environmental cases quickly. Main bench: New Delhi."], ["Paris Agreement", "Adopted in 2015. It aims to hold warming well below 2°C and to try for 1.5°C."], ["Net zero", "India's target year is 2070, announced at COP26 in Glasgow in 2021."]],
  science: [["National Science Day", "28 February, marking the discovery of the Raman Effect in 1928."], ["CSIR", "Set up in 1942. It runs a network of national laboratories across India."], ["PSLV and LVM3", "PSLV is ISRO's workhorse rocket. LVM3 is its heaviest and carried Chandrayaan-3."]],
  defence: [["Chief of Defence Staff", "The post was created in 2019. The holder also heads the Department of Military Affairs."], ["Agni and Prithvi", "Both are DRDO surface-to-surface missiles. Agni-V has a range of over 5,000 km."], ["Siachen", "The world's highest battlefield, in the eastern Karakoram. Operation Meghdoot secured it in 1984."]],
  schemes: [["Ayushman Bharat PM-JAY", "Launched in 2018. It gives eligible families hospital cover of ₹5 lakh a year."], ["PM-KISAN", "Pays eligible farmer families ₹6,000 a year in three instalments. Launched in 2019."], ["Jal Jeevan Mission", "Launched in 2019 to bring tap water to every rural home."]],
  culture: [["Classical dances", "The Sangeet Natak Akademi recognises eight, from Bharatanatyam to Sattriya."], ["Jnanpith Award", "First given in 1965 to G. Sankara Kurup, who wrote in Malayalam."], ["World Heritage", "UNESCO runs the list under a 1972 convention. Ajanta and Ellora were among India's first entries, in 1983."]],
  sports: [["Khel Ratna", "India's highest sporting honour, now named after hockey great Major Dhyan Chand."], ["National Sports Day", "29 August, the birthday of Major Dhyan Chand."], ["Dronacharya Award", "Given to outstanding coaches. It began in 1985."]],
};
// Indian institutions share names with foreign ones, so these stay off world stories.
const HOME = new Set(["Supreme Court", "High Courts", "Governor", "Parliament", "Election Commission", "Union Budget", "Ordinance", "Appointing judges", "Adjournment motion", "Supplementary grants", "Tribal areas", "Anti-terror law", "Oil marketing companies"]);
export const facts = (a) => {
  const t = [a.title, a.summary, ...(a.more || []).map((m) => m.text)].join(" ");
  const g = G.filter(([, n]) => a.topic !== "world" || !HOME.has(n)), hit = g.filter(([r]) => r.test(a.title)).concat(g.filter(([r]) => !r.test(a.title) && r.test(t)));
  const out = [...new Set(hit)].slice(0, 4).map(([, name, fact]) => ({ name, fact }));
  const q = QUICK[a.topic], h = parseInt(String(a.id).slice(-4), 16) || 0;
  for (let i = 0; out.length < 3 && i < q.length; i++) { const [name, fact] = q[(h + i) % q.length]; out.push({ name, fact }); }
  return out;
};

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
