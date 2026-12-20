const INK = "#18181b", MID = "#71717a", LINE = "#d4d4d8", FILL = "#f1f1f3", BAR = "#dcdce1";
const font = "var(--font-anthropic-sans)";

const Bar = ({ x, y, w, h = 5, fill = BAR }: { x: number; y: number; w: number; h?: number; fill?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;

/** 20×20 line icons, drawn on one grid so every screen matches */
const icons = {
  home: <path d="M3 9.5 10 3l7 6.5V17h-4.5v-4.5h-5V17H3Z" />,
  search: <><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 4 4" /></>,
  store: <path d="M3 8.5 4.5 3.5h11L17 8.5M3 8.5h14M4.5 8.5V17h11V8.5M8.5 17v-5h3v5" />,
  heart: <path d="M10 16.5S3 12.3 3 7.7A3.7 3.7 0 0 1 10 6a3.7 3.7 0 0 1 7 1.700C17 12.300 10 16.500 10 16.500Z" />,
  person: <><circle cx="10" cy="7" r="3.300" /><path d="M3.500 17a6.500 6.500 0 0 1 13 0" /></>,
  scissors: <><circle cx="5.500" cy="5.500" r="2.300" /><circle cx="5.500" cy="14.500" r="2.300" /><path d="M7.500 6.700 17 14M7.500 13.300 17 6" /></>,
  hanger: <path d="M8 5.500a2 2 0 1 1 2.600 1.900c-.4.200-.6.500-.6 1L17.500 14c.7.600.4 1.500-.5 1.500H3c-.9 0-1.200-.9-.5-1.500L10 8.400" />,
  brush: <path d="m12 8 4.500-4.500M8.500 8.500l3 3M8.500 8.500 12 7l1 1-1.500 3.500c-1.500 1-2.500 1.500-3 3C8 16 6 17 3 17c0-3 1-5 2.500-5.500 1.500-.5 2-1.500 3-3Z" />,
  gift: <path d="M3.500 9.500h13V17h-13ZM2.500 6.500h15v3h-15ZM10 6.500V17M10 6.500C8 6.500 6 5.500 6 4.200S9 2.500 10 6.500C11 2.500 14 2.900 14 4.200S12 6.500 10 6.500Z" />,
};
const Icon = ({ name, x, y, size = 20, color = INK }: { name: keyof typeof icons; x: number; y: number; size?: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`} fill="none" stroke={color} strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</g>
);

function Stores() {
  return (
    <>
      <text x="120" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Stores</text>
      <rect y="68" width="240" height="170" fill="#e9eaed" />
      <path d="M0 68H58C70 108 40 138 54 172C62 196 48 220 52 238H0Z" fill="#dadde3" />
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M56 104H240M52 188H240M96 68V238M196 68V238" strokeWidth="3" /><path d="M54 152C110 156 130 128 240 134M146 68C140 120 160 160 150 238" strokeWidth="7" />
      </g>
      {[[82, 120], [186, 96], [206, 168]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#a1a1aa" stroke="#fff" strokeWidth="2" />)}
      <path d="M144 166c-10-13-17-21-17-30a17 17 0 0 1 34 0c0 9-7 17-17 30Z" fill={INK} stroke="#fff" strokeWidth="2" /><path d="M139.500 142v-12l9 12v-12" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinejoin="bevel" />
      <path d="M0 238V232a16 16 0 0 1 16-16H224a16 16 0 0 1 16 16V440H0Z" fill="#fff" />
      <Bar x={106} y={224} w={28} h={4} />
      <text x="16" y="252" fontSize="13" fontWeight="700" fill={INK}>Find a store</text>
      <rect x="16" y="264" width="208" height="32" rx="10" fill={FILL} /><Icon name="search" x={26} y={272} size={16} color={MID} />
      <text x="50" y="284" fontSize="10.500" fill={MID}>City, state, or ZIP</text>
      {["Downtown Seattle", "Bellevue Square"].map((name, i) => (
        <g key={name} transform={`translate(0 ${310 + i * 44})`}>
          <rect x="16" width="30" height="30" rx="8" fill={i ? FILL : INK} /><Icon name="store" x={23} y={7} size={16} color={i ? MID : "#fff"} />
          <text x="56" y="12" fontSize="11" fontWeight="600" fill={INK}>{name}</text><Bar x={56} y={20} w={i ? 84 : 102} /><Bar x={198} y={6} w={26} />
        </g>
      ))}
      <rect x="16" y="398" width="208" height="30" rx="15" fill={INK} /><text x="120" y="417" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">Set your store</text>
    </>
  );
}

function Services() {
  const cards = [["Alterations", "scissors"], ["Styling", "hanger"], ["Beauty", "brush"], ["Gift wrap", "gift"]] as const;
  return (
    <>
      <text x="120" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Services</text>
      <rect x="16" y="72" width="208" height="46" rx="12" fill="none" stroke={LINE} strokeDasharray="4 4" strokeWidth="1.500" />
      <Icon name="store" x={28} y={86} size={18} color={MID} /><text x="56" y="92" fontSize="10.500" fontWeight="600" fill={INK}>No store selected</text><Bar x={56} y={101} w={104} />
      <path d="m204 90 5 5-5 5" fill="none" stroke={MID} strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
      <text x="16" y="145" fontSize="13" fontWeight="700" fill={INK}>Book an appointment</text>
      {cards.map(([name, icon], i) => (
        <g key={name} transform={`translate(${16 + (i % 2) * 108} ${158 + Math.floor(i / 2) * 138})`}>
          <rect width="100" height="128" rx="12" fill={FILL} /><circle cx="27" cy="28" r="16" fill="#fff" /><Icon name={icon} x={18} y={19} size={18} />
          <text x="11" y="63" fontSize="11" fontWeight="600" fill={INK}>{name}</text><Bar x={11} y={72} w={76} /><Bar x={11} y={82} w={52} />
          <rect x="11" y="97" width="78" height="21" rx="10.500" fill="#fff" stroke={INK} /><text x="50" y="111" textAnchor="middle" fontSize="9.500" fontWeight="600" fill={INK}>Book</text>
        </g>
      ))}
    </>
  );
}

/** A lo-fi phone screen for one of the two tab directions. */
export default function TabWireframe({ tab }: { tab: "Stores" | "Services" }) {
  const tabs = [["Home", "home"], ["Shop", "search"], [tab, "store"], ["Wish list", "heart"], ["Account", "person"]] as const;
  return (
    <div className="w-full max-w-[270px] rounded-[14%/6.600%] bg-gradient-to-b from-zinc-200 via-zinc-500 to-zinc-300 p-[2px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
      <div className="rounded-[13.500%/6.500%] bg-black p-[2.500%]">
        <svg viewBox="0 0 240 500" role="img" aria-label={tab === "Stores" ? "Wireframe: a Stores tab that opens on a map with store search and store details" : "Wireframe: a Services tab that opens on a grid of bookable services with no store selected"} className="block w-full overflow-hidden rounded-[11.500%/5.500%] bg-white" style={{ fontFamily: font }}>
          <rect width="240" height="500" fill="#fff" />
          {tab === "Stores" ? <Stores /> : <Services />}
          <rect x="84" y="9" width="72" height="19" rx="9.500" fill="#000" /><text x="30" y="23" fontSize="10.500" fontWeight="700" fill={INK}>9:41</text>
          <rect x="198" y="14" width="18" height="9" rx="2.500" fill="none" stroke={INK} /><rect x="200" y="16" width="12" height="5" rx="1" fill={INK} />
          <path d="M0 440H240" stroke="#e4e4e7" />
          {tabs.map(([name, icon], i) => {
            const x = 24 + i * 48, on = i === 2;
            return (
              <g key={icon}>
                {on && <rect x={x - 24} y="445" width="48" height="38" rx="11" fill={INK} />}
                <Icon name={icon} x={x - 8} y={450} size={16} color={on ? "#fff" : "#a1a1aa"} />
                <text x={x} y="478" textAnchor="middle" fontSize="8.500" fontWeight={on ? 700 : 500} fill={on ? "#fff" : MID}>{name}</text>
              </g>
            );
          })}
          <rect x="84" y="490" width="72" height="4" rx="2" fill={INK} />
        </svg>
      </div>
    </div>
  );
}
