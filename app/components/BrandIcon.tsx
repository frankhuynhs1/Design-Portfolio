/** Flat, chunky hover illustrations for the company cards: five moonlit tones and one small space detail each. */
const MOON = "#f4f6ff", MIST = "#c5cdea", DUSK = "#8b96c6", DEEP = "#525c8e", NIGHT = "#1d2140";

const Star = ({ x, y, r = 5, fill = MOON }: { x: number; y: number; r?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${r / 5})`} d="M0-5C.7-1.400 1.400-.7 5 0 1.400.7.7 1.400 0 5-.7 1.400-1.400.7-5 0-1.400-.7-.7-1.400 0-5Z" fill={fill} />
);

const Collar = () => (
  <>
    <path d="M17 46h30v7a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5Z" fill={DEEP} />
    <circle cx="32" cy="56" r="6" fill={MOON} /><Star x={32} y={56} r={4} fill={DEEP} />
  </>
);

const icons = {
  dog: (
    <>
      <Collar />
      <rect x="13" y="9" width="38" height="42" rx="18" fill={MOON} />
      <path d="M36 9.200C45 10 51 17 51 27v4c0 5-3 8-7 8-6 0-9-5-9-11 0-7-2-13 1-18.800Z" fill={MIST} />
      <path d="M20 11C9 9 4 19 4 30c0 9 9 11 12 4 2-6 1-14 7-21ZM44 11c11-2 16 8 16 19 0 9-9 11-12 4-2-6-1-14-7-21Z" fill={DUSK} />
      <circle cx="24.500" cy="28" r="2.800" fill={NIGHT} /><circle cx="39.500" cy="28" r="2.800" fill={NIGHT} />
      <path d="M29 42h6v3.500a3 3 0 0 1-6 0Z" fill={DUSK} />
      <path d="M25.500 39.500c2 3 5 3 6.500.5 1.500 2.500 4.500 2.500 6.500-.5M32 36v4" fill="none" stroke={NIGHT} strokeWidth="2" strokeLinecap="round" />
      <path d="M28 33.500c0-2 8-2 8 0S33.500 38 32 38s-4-2.500-4-4.500Z" fill={NIGHT} />
    </>
  ),
  cat: (
    <>
      <Collar />
      <path d="M11 27 12 8c.1-2 2-2.700 3.400-1.400L27 17h10L48.600 6.600C50 5.300 51.900 6 52 8l1 19Z" fill={DUSK} />
      <path d="m16 20 .5-7 7 6ZM48 20l-.5-7-7 6Z" fill={MOON} />
      <rect x="10" y="15" width="44" height="36" rx="18" fill={DUSK} />
      <path d="M32 15v8M25 15.500l1 5.500M39 15.500 38 21" stroke={DEEP} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="32" cy="41" rx="11" ry="8" fill={MOON} />
      <circle cx="22" cy="31" r="3" fill={NIGHT} /><circle cx="42" cy="31" r="3" fill={NIGHT} />
      <path d="M29.500 36.500h5L32 39.500Z" fill={NIGHT} stroke={NIGHT} strokeWidth="1.500" strokeLinejoin="round" />
      <path d="M27 42.500c1.500 2.500 4 2.500 5 0 1 2.500 3.500 2.500 5 0" fill="none" stroke={NIGHT} strokeWidth="2" strokeLinecap="round" />
      <path d="m6 36 9 1.500M6.500 43l8.500-1M58 36l-9 1.500M57.500 43 49 42" stroke={MIST} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  bag: (
    <>
      <g transform="rotate(14 43 18)"><rect x="37" y="3" width="12" height="34" rx="6" fill={MOON} /><path d="m40 11 5-3M40 18l5-3M40 25l5-3" stroke={DUSK} strokeWidth="2.500" strokeLinecap="round" /></g>
      <path d="M15 28V13l5-6h8l5 6v15Z" fill={DUSK} /><path d="M15 13h18v5H15Z" fill={MOON} /><path d="M19 5h10v4H19Z" fill={MIST} />
      <path d="M10 25h44l-3 32a4 4 0 0 1-4 3.600H17A4 4 0 0 1 13 57Z" fill={MIST} />
      <path d="M43 25h11l-3 32a4 4 0 0 1-4 3.600h-6.500Z" fill={DUSK} />
      <path d="M30 34a10 10 0 1 0 6.500 16A9 9 0 0 1 30 34Z" fill={DEEP} /><Star x={35} y={39} r={4} fill={MOON} />
    </>
  ),
  apple: (
    <>
      <g transform="rotate(-18 32 38)"><path d="M2 38a30 9 0 0 1 60 0" fill="none" stroke={DEEP} strokeWidth="3.500" /></g>
      <path d="M32 20c-.5-6 1-10 4-14" fill="none" stroke={DEEP} strokeWidth="4" strokeLinecap="round" />
      <path d="M36 13c2-8 9-10 16-8-1 8-8 12-16 8Z" fill={DUSK} />
      <path d="M32 20c5-5 21-5 22 11 .8 14-8 28-15 28-3 0-4-1.500-7-1.500S28 59 25 59C18 59 9.200 45 10 31c1-16 17-16 22-11Z" fill={MOON} />
      <path d="M43 16.500c6 1 10.500 5.500 11 14.500.8 14-8 28-15 28-2 0-3.300-.7-4.700-1.100C47 49 51 31 43 16.500Z" fill={MIST} />
      <g transform="rotate(-18 32 38)"><path d="M2 38a30 9 0 0 0 60 0" fill="none" stroke={DUSK} strokeWidth="3.500" strokeLinecap="round" /></g>
      <circle cx="46" cy="42" r="4" fill={DEEP} />
    </>
  ),
  heel: (
    <>
      <path d="M8 12c2-2 4-1 5 1 8 12 19 20 31 26l-9 5C19 40 8 28 8 12Z" fill={DEEP} />
      <path d="M8 12C4 20 4 27 7 33l3 25a2 2 0 0 0 2 1.800h2a2 2 0 0 0 2-2L16.500 42c6 1 9 4 13 8 5 5 11 8 19 8h10c3 0 4-2 3-5-2-6-8-9-15-11-4 4-10 4-14 1C20 37 11 26 8 12Z" fill={MOON} />
      <path d="M16.500 42c6 1 9 4 13 8 5 5 11 8 19 8h10c2.600 0 3.700-1.500 3.300-3.800-13 1.800-22-1.200-29-7.200-5-4-9.300-6.500-15.300-6Z" fill={DUSK} />
      <path d="m7 33 3 25a2 2 0 0 0 2 1.800h2a2 2 0 0 0 2-2L16.500 42C13 39 9.500 36.500 7 33Z" fill={DUSK} />
      <Star x={46} y={14} r={7} fill={MIST} /><Star x={57} y={26} r={4} fill={DUSK} />
    </>
  ),
  dress: (
    <>
      <path d="M22 17V5M42 17V5" stroke={DUSK} strokeWidth="3.500" strokeLinecap="round" />
      <path d="M20 13c4 3 9 3 12 0 3 3 8 3 12 0l-1 16H21Z" fill={MOON} /><path d="M37 14.800c2.500 0 5-.5 7-1.800l-1 16h-7Z" fill={MIST} />
      <path d="M21 30h22l14 24c1 2 0 3.500-2 4-14 3-32 3-46 0-2-.5-3-2-2-4Z" fill={DUSK} />
      <path d="M36 30h7l14 24c1 2 0 3.500-2 4-4 .9-8.500 1.500-13 1.900C42 50 40 39 36 30Z" fill={DEEP} />
      <rect x="19" y="26" width="26" height="6" rx="3" fill={NIGHT} />
      <path d="m19 51 7-9 9 5" fill="none" stroke={MIST} strokeWidth="1.500" /><Star x={19} y={51} r={4} /><Star x={26} y={41} r={5} /><Star x={35} y={48} r={4} /><Star x={47} y={51} r={4} />
    </>
  ),
  shirt: (
    <>
      <path d="M21 8 12 11 2 24c-1 1.300-.7 2.700.6 3.600L10 33c1 .7 2.300.5 3-.5L19 25ZM43 8l9 3 10 13c1 1.300.7 2.700-.6 3.600L54 33c-1 .7-2.300.5-3-.5L45 25Z" fill={DUSK} />
      <path d="M21 8c4 5 18 5 22 0l7 3v43a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V11Z" fill={MOON} />
      <path d="M43 8l7 3v43a4 4 0 0 1-4 4h-6c4-15 5-32 3-50Z" fill={MIST} />
      <path d="M21 8c4 6 18 6 22 0" fill="none" stroke={DEEP} strokeWidth="3.500" strokeLinecap="round" />
      <g transform="rotate(-20 32 35)"><circle cx="32" cy="35" r="8" fill={DEEP} /><path d="M19 35c0 5 26 5 26 0" fill="none" stroke={DUSK} strokeWidth="3" strokeLinecap="round" /></g>
    </>
  ),
  jeans: (
    <>
      <path d="M15 8h34l5 46H36l-4-25-4 25H10Z" fill={DUSK} />
      <path d="M41 8h8l5 46H44Z" fill={DEEP} />
      <path d="M8.500 51h20l-.5 5a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3ZM35.500 51h20l.5 5a3 3 0 0 1-3 3H39a3 3 0 0 1-3-3Z" fill={MOON} />
      <path d="M16 4h32a2 2 0 0 1 2 1.800l.6 6.200H13.400L14 5.800A2 2 0 0 1 16 4Z" fill={MIST} /><circle cx="32" cy="8" r="2.500" fill={NIGHT} />
      <path d="M14 21c6 0 9-3 10-9M50 21c-6 0-9-3-10-9M32 12v12" fill="none" stroke={MOON} strokeWidth="2" strokeLinecap="round" />
      <Star x={20} y={37} r={6} />
    </>
  ),
  tv: (
    <>
      <path d="M26 46h12l2 9H24Z" fill={DEEP} /><rect x="16" y="54" width="32" height="6" rx="3" fill={DUSK} />
      <rect x="3" y="7" width="58" height="42" rx="6" fill={MOON} /><rect x="7.500" y="11.500" width="49" height="33" rx="2.500" fill={NIGHT} />
      <path d="M7.500 38c10-8 22-9 33-4 6 2.500 11 3 16 1.500V42a2.500 2.500 0 0 1-2.500 2.500H10A2.500 2.500 0 0 1 7.500 42Z" fill={DEEP} />
      <g transform="rotate(-20 36 25)"><circle cx="36" cy="25" r="8" fill={MIST} /><path d="M23 25c0 5 26 5 26 0" fill="none" stroke={DUSK} strokeWidth="3" strokeLinecap="round" /></g>
      <Star x={17} y={20} r={4.500} /><circle cx="50" cy="17" r="1.300" fill={MOON} /><circle cx="23" cy="29" r="1.200" fill={MIST} />
    </>
  ),
  headphones: (
    <>
      <path d="M12 38v-7a20 20 0 0 1 40 0v7" fill="none" stroke={MIST} strokeWidth="7" strokeLinecap="round" />
      <path d="M19.500 15.500a20 20 0 0 1 25 0" fill="none" stroke={DUSK} strokeWidth="7" strokeLinecap="round" />
      <rect x="15" y="34" width="9" height="24" rx="4.500" fill={DEEP} /><rect x="40" y="34" width="9" height="24" rx="4.500" fill={DEEP} />
      <path d="M17 33v26h-3A10 10 0 0 1 4 49v-6a10 10 0 0 1 10-10Z" fill={MOON} /><path d="M47 33v26h3a10 10 0 0 0 10-10v-6a10 10 0 0 0-10-10Z" fill={MOON} />
      <Star x={32} y={37} r={6.500} /><Star x={33} y={52} r={3.500} fill={DUSK} />
    </>
  ),
};

export type BrandIconName = keyof typeof icons;

export default function BrandIcon({ name, className }: { name: BrandIconName; className?: string }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" data-brand-icon={name} className={className}>{icons[name]}</svg>;
}
