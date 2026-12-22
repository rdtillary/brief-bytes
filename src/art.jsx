// Original line-and-block artwork for each exam. Scenes sit behind the buttons; marks show priority.
const range = (n) => [...Array(n).keys()];
const Cols = ({ x, y, w, h, n, t = 5 }) => range(n).map((i) => <rect key={i} x={x + (i * (w - t)) / (n - 1)} y={y} width={t} height={h} />);
const Jet = ({ x, y, s = 1, r = 0 }) => <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M30 0L10-3 0-17-5-17 0-3-12-2-17-8-20-8-18 0-20 8-17 8-12 2 0 3-5 17 0 17 10 3Z" />;
const Hill = ({ d, o = 0.5 }) => <path d={d} opacity={o} />;
const Flag = ({ x, y, h = 26 }) => <><rect x={x} y={y} width="2" height={h} /><path d={`M${x + 2} ${y}h16l-4 5 4 5h-16z`} /></>;

const SCENES = {
  // Round colonnade and dome
  upsc: <><rect x="60" y="112" width="280" height="8" /><rect x="74" y="104" width="252" height="8" /><Cols x={82} y={62} w={236} h={42} n={19} /><rect x="74" y="52" width="252" height="10" /><rect x="120" y="42" width="160" height="10" /><path d="M160 42a40 32 0 0 1 80 0z" /><Flag x={199} y={-14} /></>,
  // State assembly: a dome, two cupolas, broad steps
  psc: <><path d="M130 120l12-16h116l12 16z" /><rect x="40" y="74" width="320" height="30" opacity=".6" /><Cols x={150} y={56} w={100} h={48} n={8} t={6} /><rect x="142" y="48" width="116" height="8" /><path d="M172 48c0-34 56-34 56 0z" /><Flag x={199} y={-2} h={24} /><path d="M52 74c0-22 34-22 34 0zM314 74c0-22 34-22 34 0z" />{range(8).map((i) => <rect key={i} x={i < 4 ? 50 + i * 24 : 268 + (i - 4) * 24} y="82" width="10" height="22" />)}</>,
  // Office files, tied and stacked, with a rubber stamp
  ssc: <>{[[40, 104, 96], [46, 88, 88], [38, 72, 98], [48, 56, 82], [262, 104, 100], [270, 88, 90], [258, 72, 98]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height="13" rx="2" opacity={i % 2 ? 0.55 : 0.9} /><rect x={x + w * 0.45} y={y} width="6" height="13" /></g>)}<path d="M172 118v-10h56v10zM180 104c0-14 14-10 14-24 0-6-6-8-6-15a12 12 0 0 1 24 0c0 7-6 9-6 15 0 14 14 10 14 24z" /><path d="M290 70l40-38 8 8-40 38-12 4z" /></>,
  // Bank front with coin stacks
  bank: <><path d="M130 58l70-38 70 38z" /><rect x="136" y="60" width="128" height="7" /><Cols x={144} y={67} w={112} h={40} n={6} t={10} /><rect x="130" y="107" width="140" height="13" />{[[40, 5], [76, 8], [300, 7], [336, 4]].map(([x, n]) => range(n).map((i) => <rect key={x + "" + i} x={x + (i % 2)} y={113 - i * 8} width="30" height="6.4" rx="3" opacity={i % 2 ? 0.6 : 0.95} />))}</>,
  // Train, track and signal
  rrb: <><rect y="110" width="400" height="3" />{range(28).map((i) => <rect key={i} x={i * 15} y="114" width="8" height="5" opacity=".6" />)}<path d="M214 104V56h72c26 0 44 22 48 48z" />{[0, 104, 208].map((x) => <rect key={x} x={x - 104 + 4} y="56" width="98" height="48" rx="4" opacity=".8" />)}<rect x="108" y="56" width="98" height="48" rx="4" opacity=".8" /><g fill="var(--bg)">{range(14).map((i) => <rect key={i} x={2 + i * 15 + (i > 6 ? 3 : 0)} y="66" width="10" height="13" rx="1.5" />)}<path d="M284 64c14 0 24 8 31 18h-31z" /></g>{[24, 74, 128, 180, 236, 296].map((x) => <circle key={x} cx={x} cy="105" r="6" />)}<rect x="366" y="30" width="4" height="82" /><rect x="358" y="14" width="20" height="40" rx="8" /><g fill="var(--bg)"><circle cx="368" cy="24" r="5" /><circle cx="368" cy="42" r="5" /></g></>,
  // Drill square dome, three jets in formation, a warship
  nda: <><rect y="112" width="400" height="8" /><rect x="60" y="78" width="150" height="34" opacity=".75" /><path d="M106 60c0-34 58-34 58 0z" /><rect x="102" y="60" width="66" height="18" /><g fill="var(--bg)">{range(8).map((i) => <path key={i} d={`M${69 + i * 17} 112v-16a5 5 0 0 1 10 0v16z`} />)}</g><Flag x={134} y={10} h={26} /><path d="M246 98h132l-12 14H258zM282 98V84h18V70h26v14h16v14zM311 70V48h4v22z" /><Jet x={226} y={26} s={0.7} r={-12} /><Jet x={264} y={8} s={0.5} r={-12} /><Jet x={260} y={42} s={0.5} r={-12} /></>,
  // Tank below a mountain ridge
  cds: <><Hill d="M0 120L52 54l30 32 50-70 48 62 34-34 60 58 42-46 84 64z" o={0.4} /><path d="M156 84h34l8-16h52l12 14h96v6h-94l-4 6H156z" /><path d="M140 96h150l14 8-12 16H152l-16-16z" /><g fill="var(--bg)">{range(6).map((i) => <circle key={i} cx={164 + i * 23} cy="109" r="5.5" />)}</g><Flag x={222} y={42} /></>,
  // Jets with trails, clouds and a control tower
  afcat: <><path d="M0 114h400v6H0zM336 114l6-54h-12l6-20h32l6 20h-12l6 54z" /><g opacity=".4"><path d="M20 84a14 14 0 0 1 26-8 18 18 0 0 1 34 4 12 12 0 0 1 4 24H26a10 10 0 0 1-6-20zM226 96a10 10 0 0 1 18-6 14 14 0 0 1 26 4 9 9 0 0 1 2 18h-42a8 8 0 0 1-4-16z" /></g>{[[196, 34, 1.1], [130, 14, 0.75], [140, 66, 0.75]].map(([x, y, s]) => <g key={x}><rect x={x - 130 * s} y={y - 1.5} width={104 * s} height="3" opacity=".45" transform={`rotate(-10 ${x} ${y})`} /><Jet x={x} y={y} s={s} r={-10} /></g>)}</>,
  // Border fence, watchtower and hills
  capf: <><Hill d="M0 120C60 60 110 74 160 92s96-46 150-24 70 34 90 30v22z" o={0.4} />{range(14).map((i) => <path key={i} d={`M${i * 31} 120V74l8-10h4l-9 13v43z`} />)}{[80, 92, 104].map((y) => <rect key={y} y={y} width="400" height="2" />)}<path d="M284 120l12-66h-8V28h-6l32-18 32 18h-6v26h-8l12 66h-7l-5-30h-32l-5 30z" /><rect x="296" y="34" width="36" height="12" fill="var(--bg)" /></>,
  // Outdoor obstacles and a group at the table
  ssb: <><rect y="114" width="400" height="6" /><path d="M34 114V28h6v86zM128 114V28h6v86z" /><path d="M37 32q47 40 94 0" fill="none" stroke="currentColor" strokeWidth="3" />{range(5).map((i) => <rect key={i} x={50 + i * 16} y={41 + [0, 7, 9, 7, 0][i]} width="2.5" height="26" />)}<path d="M160 114V62h7v14h20V62h7v52h-7v-8h-20v8zm7-30v8h20v-8z" />{range(5).map((i) => <g key={i}><circle cx={236 + i * 32} cy="64" r="8" /><path d={`M${223 + i * 32} 96c0-28 26-28 26 0z`} /></g>)}<rect x="216" y="92" width="168" height="9" rx="4" /><rect x="232" y="100" width="6" height="14" /><rect x="362" y="100" width="6" height="14" /></>,
};
export const Scene = ({ id, className = "" }) => <svg className={"scene " + className} viewBox="0 -18 400 138" preserveAspectRatio="xMidYMax meet" fill="currentColor" aria-hidden="true">{SCENES[id]}</svg>;

const MARKS = {
  upsc: "M3 21v-3h18v3zM5 17V8h3v9zm5.500 0V8h3v9zM16 17V8h3v9zM2 7l10-5 10 5z", // pillars
  psc: "M3 21v-3h18v3zM5 17v-5c0-9 14-9 14 0v5h-4v-4c0-4-6-4-6 0v4zM11 1h2v4h-2z", // dome
  ssc: "M15 2l7 7L9 22H2v-7zM5 16l3 3 1-1-3-3z", // pencil
  bank: "M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zM7 5h10v2h-3l1 2h2v2h-2c-.4 2-2 3-4 3.200L16 19h-3l-5-5v-2h2.500c1.300 0 2-.4 2.300-1H7V9h5.700c-.4-1.200-1-2-2.700-2H7z", // rupee coin
  rrb: "M6 2h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3l2 3h-3l-2-3H9l-2 3H4l2-3a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm0 4v5h12V6zm1 8v2h3v-2zm7 0v2h3v-2z", // engine
  nda: "M12 1l3.200 7.200 7.800.8-5.900 5.200L18.800 22 12 18l-6.800 4 1.700-7.800L1 9l7.800-.8z", // star
  cds: "M12 2l10 7v5l-10-7-10 7V9zM12 11l10 7v5l-10-7-10 7v-5z", // chevrons
  afcat: "M23 12c0-1.500-2-2-3.500-2H15L9 1H6.500l3 9H5L3 7H1l1.200 5L1 17h2l2-3h4.500l-3 9H9l6-9h4.500c1.500 0 3.500-.5 3.500-2z", // aircraft
  capf: "M12 1l9 3.500V11c0 6-4 10-9 12-5-2-9-6-9-12V4.500zM11 6v5H7v2h4v6h2v-6h4v-2h-4V6z", // shield
  ssb: "M4 2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8l-6 6v-6H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 5v2h12V7zm0 4v2h8v-2z", // speech
};
export const Mark = ({ id, on = true }) => <svg className={"mark" + (on ? " on" : "")} viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={MARKS[id]} /></svg>;
export const Marks = ({ id, n }) => <span className="marks">{[1, 2, 3].map((i) => <Mark key={i} id={id} on={i <= n} />)}</span>;
