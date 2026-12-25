import React from 'react';
import { PlayingCard, type Suit } from './PlayingCard';

interface HandRank {
  order: number;
  name: string;
  altName: string;
  description: string;
  exampleNote: string;
  cards: { rank: string; suit: Suit }[];
  tieBreaker: string;
}

const HAND_RANKINGS: HandRank[] = [
  {
    order: 1,
    name: 'Troy (Trial)',
    altName: 'Three of a kind',
    description: 'Three cards of the exact same rank.',
    exampleNote: 'Highest: A-A-A · Lowest: 2-2-2',
    cards: [
      { rank: 'A', suit: 'spades' },
      { rank: 'A', suit: 'hearts' },
      { rank: 'A', suit: 'diamonds' },
    ],
    tieBreaker: 'Higher rank wins immediately.',
  },
  {
    order: 2,
    name: 'Colour Run',
    altName: 'Straight flush',
    description: 'Three consecutive cards of the same suit.',
    exampleNote: 'Order: A-K-Q, then A-2-3, then K-Q-J down to 4-3-2',
    cards: [
      { rank: 'A', suit: 'spades' },
      { rank: 'K', suit: 'spades' },
      { rank: 'Q', suit: 'spades' },
    ],
    tieBreaker: 'A-K-Q beats A-2-3, which beats K-Q-J. Suits do not break ties.',
  },
  {
    order: 3,
    name: 'Run',
    altName: 'Straight (mixed suits)',
    description: 'Three consecutive cards of mixed suits.',
    exampleNote: 'Same sequence order as Colour Run (A-K-Q highest, A-2-3 second)',
    cards: [
      { rank: '9', suit: 'spades' },
      { rank: '8', suit: 'hearts' },
      { rank: '7', suit: 'clubs' },
    ],
    tieBreaker: 'Compare highest sequence. Note: 2-A-K is not a valid run.',
  },
  {
    order: 4,
    name: 'Colour',
    altName: 'Flush',
    description: 'Any three cards of the same suit not in consecutive order.',
    exampleNote: 'Highest non-run: A-K-J suited',
    cards: [
      { rank: 'K', suit: 'diamonds' },
      { rank: '9', suit: 'diamonds' },
      { rank: '4', suit: 'diamonds' },
    ],
    tieBreaker: 'Compare highest card first, then second, then lowest.',
  },
  {
    order: 5,
    name: 'Pair',
    altName: 'Jut / Two of a kind',
    description: 'Two cards of the same rank plus one unrelated kicker card.',
    exampleNote: 'Highest: A-A-K · Lowest: 2-2-3',
    cards: [
      { rank: 'Q', suit: 'clubs' },
      { rank: 'Q', suit: 'hearts' },
      { rank: '7', suit: 'spades' },
    ],
    tieBreaker: 'Higher pair wins; if pairs match, compare the kicker card.',
  },
  {
    order: 6,
    name: 'Indi (High Card)',
    altName: 'No combination',
    description: 'Three cards that form none of the combinations above.',
    exampleNote: 'Evaluated one card at a time from highest to lowest.',
    cards: [
      { rank: 'A', suit: 'clubs' },
      { rank: 'J', suit: 'diamonds' },
      { rank: '6', suit: 'spades' },
    ],
    tieBreaker: 'Compare top card, then middle card, then lowest card.',
  },
];

export const HandRankingsView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-semibold text-[#142019] tracking-tight">
          Hand Rankings
        </h2>
        <p className="text-sm text-[#526158] mt-1.5 leading-relaxed">
          In Hazare, every 3-card set (and the best 3 cards of your final 4-card set) is compared
          using these six tiers from strongest to weakest.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {HAND_RANKINGS.map((hand) => (
          <article
            key={hand.order}
            className="bg-white border border-[#E0E2DA] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-mono-num text-[#526158] mb-1">
                  0{hand.order} · {hand.altName}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#142019]">
                  {hand.name}
                </h3>
                <p className="text-sm text-[#526158] mt-1 leading-relaxed">
                  {hand.description}
                </p>
              </div>

              <div className="flex items-center -space-x-2 shrink-0">
                {hand.cards.map((card, i) => (
                  <div
                    key={`${hand.order}-${i}`}
                    className={i === 1 ? '-translate-y-1' : i === 2 ? 'translate-y-0.5' : ''}
                  >
                    <PlayingCard rank={card.rank} suit={card.suit} size="sm" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFEFE9] text-xs text-[#526158] space-y-1">
              <div className="font-medium text-[#142019]">{hand.exampleNote}</div>
              <div>{hand.tieBreaker}</div>
            </div>
          </article>
        ))}
      </div>

      {/* Special Note on 4-card final group */}
      <div className="bg-white border border-[#E0E2DA] rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-[#142019] mb-2">
          Special note on the 4-card final set
        </h3>
        <p className="text-sm text-[#526158] leading-relaxed max-w-3xl">
          Your fourth group holds four cards instead of three. You compare only the best 3-card
          combination inside it — the fourth card rides along as a dump card. Whoever wins that
          final trick captures all four cards from every player (16 cards total!), which is often
          where a huge chunk of the 360 points changes hands.
        </p>
      </div>
    </div>
  );
};
