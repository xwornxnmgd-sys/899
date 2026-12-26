import type { BadgeStyle, RankTier } from '../types/portal';

interface RankInsigniaProps {
  style: BadgeStyle;
  tier: RankTier;
  size?: number;
}

const TIER_COLORS: Record<RankTier, string> = {
  enlisted: 'text-[#526058]',
  nco: 'text-[var(--color-accent)]',
  officer: 'text-[#8F681D]',
  command: 'text-[#7A2E2E]',
};

export function RankInsignia({ style, tier, size = 28 }: RankInsigniaProps) {
  const colorClass = TIER_COLORS[tier];
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 w-9 h-9 rounded-lg bg-[#F0F2EF] ${colorClass}`}
      aria-hidden="true"
    >
      <svg
        width={size - 8}
        height={size - 8}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {style === 'chevron' && (
          <>
            <path d="M5 14l7-5 7 5" />
            <path d="M5 18l7-5 7 5" />
          </>
        )}
        {style === 'stripe' && (
          <>
            <path d="M5 9l7-4 7 4" />
            <path d="M5 13l7-4 7 4" />
            <path d="M6 18h12" />
          </>
        )}
        {style === 'bar' && (
          <>
            <rect x="4" y="8" width="16" height="3" rx="1" fill="currentColor" stroke="none" />
            <rect x="4" y="13" width="16" height="3" rx="1" fill="currentColor" stroke="none" />
          </>
        )}
        {style === 'star' && (
          <path
            d="M12 3.5l2.6 5.3 5.9.8-4.2 4.1 1 5.8L12 16.7l-5.3 2.8 1-5.8-4.2-4.1 5.9-.8L12 3.5z"
            fill="currentColor"
            stroke="none"
          />
        )}
        {style === 'shield' && (
          <>
            <path d="M12 3l7 3v5.5c0 4.6-3 7.9-7 9.5-4-1.6-7-4.9-7-9.5V6l7-3z" />
            <path d="M9.5 12l2 2 3.5-4" />
          </>
        )}
      </svg>
    </span>
  );
}
