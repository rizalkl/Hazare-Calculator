import React from 'react';
import { Trash2, Trophy } from 'lucide-react';
import type { ArchivedGame } from '../types';

interface HistoryViewProps {
  history: ArchivedGame[];
  onDeleteGame: (gameId: string) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onDeleteGame,
  onClearHistory,
}) => {
  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#142019] tracking-tight">
            Past Games
          </h2>
          <p className="text-sm text-[#526158] mt-1">
            Completed tables saved locally on this device.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="h-9 px-3.5 text-xs font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#B42318] hover:border-[#B42318]/40 hover:bg-[#FEF3F2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Clear all history
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-[#E0E2DA] rounded-2xl px-6 py-16 text-center">
          <p className="font-display text-xl text-[#142019]">No finished games yet</p>
          <p className="text-sm text-[#526158] mt-1.5 max-w-md mx-auto">
            Whenever you finish a table or start a new game after recording rounds, the final
            standings will be archived here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((game) => {
            const sortedPlayers = [...game.players].sort(
              (a, b) => (game.finalTotals[b.id] ?? 0) - (game.finalTotals[a.id] ?? 0)
            );

            return (
              <article
                key={game.id}
                className="bg-white border border-[#E0E2DA] rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-[#0F4C3A] font-semibold">
                      <Trophy className="w-4 h-4 shrink-0" />
                      <span className="font-display text-lg text-[#142019]">
                        {game.winnerNames.join(' & ')} won
                      </span>
                      <span className="font-mono-num text-sm text-[#0F4C3A]">
                        {game.winnerScore} pts
                      </span>
                    </div>
                    <div className="text-xs text-[#526158] mt-0.5">
                      {formatDate(game.completedAt)}
                      <span aria-hidden="true"> · </span>
                      {game.roundsCount} round{game.roundsCount === 1 ? '' : 's'}
                      <span aria-hidden="true"> · </span>
                      Target {game.targetScore}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteGame(game.id)}
                    aria-label="Delete saved game"
                    className="p-2 rounded-lg text-[#526158] hover:text-[#B42318] hover:bg-[#FEF3F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EFEFE9]">
                  {sortedPlayers.map((p, idx) => {
                    const total = game.finalTotals[p.id] ?? 0;
                    const isWinner = game.winnerNames.includes(p.name) && total === game.winnerScore;
                    return (
                      <div key={p.id} className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-[#526158] truncate">
                          <span className="font-mono-num">#{idx + 1}</span>
                          <span
                            className="w-2 h-2 rounded-sm shrink-0"
                            style={{ backgroundColor: p.color }}
                            aria-hidden="true"
                          />
                          <span className={`truncate ${isWinner ? 'font-semibold text-[#142019]' : ''}`}>
                            {p.name}
                          </span>
                        </div>
                        <div className="font-mono-num text-lg font-semibold text-[#142019] mt-0.5">
                          {total}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
