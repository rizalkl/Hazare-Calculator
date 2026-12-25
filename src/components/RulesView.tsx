import React from 'react';
import { PlayingCard } from './PlayingCard';

export const RulesView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-3xl font-semibold text-[#142019] tracking-tight">
          How to Play Hazare
        </h2>
        <p className="text-sm text-[#526158] mt-1.5 leading-relaxed max-w-2xl">
          Hazare (also called Hazari, meaning “one thousand”) is a classic 4-player trick-comparison
          card game played with a standard 52-card deck. Every deal contains exactly 360 points,
          and the first player to reach 1,000 points wins.
        </p>
      </div>

      {/* 360-point deck breakdown */}
      <section className="bg-white border border-[#E0E2DA] rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-xl font-semibold text-[#142019] mb-4">
          Why every round adds up to 360
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <PlayingCard rank="A" suit="spades" size="sm" />
              <PlayingCard rank="K" suit="hearts" size="sm" />
              <PlayingCard rank="Q" suit="diamonds" size="sm" />
              <PlayingCard rank="J" suit="clubs" size="sm" />
              <PlayingCard rank="10" suit="spades" size="sm" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#142019]">
                Face cards & 10s = 10 points each
              </div>
              <p className="text-xs text-[#526158] font-mono-num mt-0.5">
                5 ranks × 4 suits = 20 cards × 10 pts = 200 points
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <PlayingCard rank="9" suit="hearts" size="sm" />
              <PlayingCard rank="7" suit="clubs" size="sm" />
              <PlayingCard rank="5" suit="diamonds" size="sm" />
              <PlayingCard rank="2" suit="spades" size="sm" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#142019]">
                Number cards (2 through 9) = 5 points each
              </div>
              <p className="text-xs text-[#526158] font-mono-num mt-0.5">
                8 ranks × 4 suits = 32 cards × 5 pts = 160 points
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#EFEFE9] flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm text-[#526158]">
            200 + 160 = <strong className="text-[#142019] font-mono-num">360 points total</strong> per deal
          </span>
          <span className="text-xs text-[#526158]">
            Every card score is always a multiple of 5.
          </span>
        </div>
      </section>

      {/* Step-by-step flow */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E0E2DA] rounded-2xl p-5">
          <div className="text-xs font-mono-num text-[#526158] mb-1">01</div>
          <h3 className="font-display text-lg font-semibold text-[#142019]">
            Deal & arrange 3–3–3–4
          </h3>
          <p className="text-sm text-[#526158] mt-1.5 leading-relaxed">
            Deal all 52 cards counter-clockwise so each player gets 13 cards. Privately split your
            hand into three groups of 3 cards and one final group of 4 cards, ordered from strongest
            to weakest. When ready, call out “Up”.
          </p>
        </div>

        <div className="bg-white border border-[#E0E2DA] rounded-2xl p-5">
          <div className="text-xs font-mono-num text-[#526158] mb-1">02</div>
          <h3 className="font-display text-lg font-semibold text-[#142019]">
            Reveal & win each round
          </h3>
          <p className="text-sm text-[#526158] mt-1.5 leading-relaxed">
            Starting from the player to the dealer’s right, reveal the first 3-card group. The
            highest hand takes all 12 cards played. Continue with the second group, third group,
            and finally the 4-card dump group (16 cards won).
          </p>
        </div>

        <div className="bg-white border border-[#E0E2DA] rounded-2xl p-5">
          <div className="text-xs font-mono-num text-[#526158] mb-1">03</div>
          <h3 className="font-display text-lg font-semibold text-[#142019]">
            Count points & verify 360
          </h3>
          <p className="text-sm text-[#526158] mt-1.5 leading-relaxed">
            Each player counts the cards they captured using 10 pts for A/K/Q/J/10 and 5 pts for
            2–9. Because the deck never changes, all four players’ scores must equal 360. Every
            score is always a multiple of 5.
          </p>
        </div>

        <div className="bg-white border border-[#E0E2DA] rounded-2xl p-5">
          <div className="text-xs font-mono-num text-[#526158] mb-1">04</div>
          <h3 className="font-display text-lg font-semibold text-[#142019]">
            Rotate dealer & race to 1,000
          </h3>
          <p className="text-sm text-[#526158] mt-1.5 leading-relaxed">
            Pass the deal counter-clockwise after each hand. The game finishes at the end of a round
            when one or more players reaches 1,000 points or more. The highest total wins.
          </p>
        </div>
      </section>

      {/* House rule tie tip */}
      <section className="bg-[#EFEFE9] rounded-2xl p-5 text-sm text-[#526158] leading-relaxed">
        <strong className="text-[#142019]">Tie tip:</strong> When two players tie for the exact
        same 3-card hand during a reveal, the cards stay in the center or the player who led last
        wins depending on your table’s house rule. Agree before the first deal! And if two players
        cross 1,000 on the same round with the exact same total, play one tie-breaker deal.
      </section>
    </div>
  );
};
