import React from 'react';

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

interface PlayingCardProps {
  rank: string;
  suit: Suit;
  size?: 'sm' | 'md';
  dimmed?: boolean;
}

const SUIT_SYMBOL: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

const SUIT_LABEL: Record<Suit, string> = {
  spades: 'spades',
  hearts: 'hearts',
  diamonds: 'diamonds',
  clubs: 'clubs',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  rank,
  suit,
  size = 'md',
  dimmed = false,
}) => {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const symbol = SUIT_SYMBOL[suit];

  const dims =
    size === 'sm'
      ? 'w-10 h-14 text-xs rounded-md p-1'
      : 'w-12 h-17 sm:w-14 sm:h-20 text-sm rounded-lg p-1.5';

  return (
    <div
      aria-label={`${rank} of ${SUIT_LABEL[suit]}`}
      className={`relative select-none bg-white border border-[#D4D7CE] shadow-[0_1px_2px_rgba(20,32,25,0.06)] flex flex-col justify-between shrink-0 ${dims} ${
        isRed ? 'text-[#B42318]' : 'text-[#142019]'
      } ${dimmed ? 'opacity-45' : ''}`}
    >
      <div className="flex flex-col items-center leading-none self-start font-mono-num font-semibold">
        <span>{rank}</span>
        <span className={size === 'sm' ? 'text-[10px]' : 'text-[11px]'}>{symbol}</span>
      </div>
      <div
        className={`self-center leading-none ${
          size === 'sm' ? 'text-base' : 'text-xl sm:text-2xl'
        } pb-1`}
        aria-hidden="true"
      >
        {symbol}
      </div>
    </div>
  );
};
