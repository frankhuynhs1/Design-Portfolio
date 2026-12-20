/** Pros and cons for one option, as a single card with a check or cross per point. */
export default function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  const points = [...pros.map((text) => ({ text, pro: true })), ...cons.map((text) => ({ text, pro: false }))];
  return (
    <ul className="mt-8 w-full flex-1 divide-y divide-white/[0.07] rounded-2xl bg-[#222222] px-3.5 py-1.5 sm:px-5 sm:py-2">
      {points.map(({ text, pro }) => (
        <li key={text} className="flex items-start gap-2.5 py-3 sm:gap-3 sm:py-3.5">
          <svg
            viewBox="0 0 20 20"
            role="img"
            aria-label={pro ? "Pro" : "Con"}
            className={`h-5 w-5 shrink-0 ${pro ? "text-green-400" : "text-zinc-500"}`}
          >
            <circle cx="10" cy="10" r="10" fill="currentColor" opacity={pro ? 0.16 : 0.22} />
            <path
              d={pro ? "m6.200 10.300 2.500 2.500 5.100-5.400" : "m7.200 7.200 5.600 5.600m0-5.600-5.600 5.600"}
              fill="none"
              stroke={pro ? "currentColor" : "#d4d4d8"}
              strokeWidth="1.700"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={`text-[13px] leading-5 sm:text-[15px] ${pro ? "text-[#f5f5f5]" : "text-[#b3b3b3]"}`}>{text}</span>
        </li>
      ))}
    </ul>
  );
}
