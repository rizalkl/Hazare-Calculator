import React, { useState } from 'react';
import type { StandingEntry } from '../types';
import { Pencil, Check } from 'lucide-react';

interface StandingsStripProps {
  standings: StandingEntry[];
  playerSeatOrder: string[]; // original seat ids to locate dealer
  dealerId: string;
  targetScore: number;
  hasRounds: boolean;
  onRenamePlayer: (playerId: string, newName: string) => void;
  onSetDealer: (playerId: string) => void;
}

export const StandingsStrip: React.FC<StandingsStripProps> = ({
  standings,
  playerSeatOrder,
  dealerId,
  targetScore,
  hasRounds,
  onRenamePlayer,
  onSetDealer,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  // Keep card strip in fixed seat order so players don't jump around mid-game
  const seatOrdered = playerSeatOrder
    .map((id) => standings.find((s) => s.player.id === id))
    .filter((s): s is StandingEntry => Boolean(s));

  const startEdit = (entry: StandingEntry) => {
    setEditingId(entry.player.id);
    setDraftName(entry.player.name);
  };

  const commitEdit = () => {
    if (editingId) {
      const cleaned = draftName.trim();
      if (cleaned) {
        onRenamePlayer(editingId, cleaned);
      }
      setEditingId(null);
    }
  };

  const colClass =
    seatOrdered.length === 3
      ? 'sm:grid-cols-3'
      : seatOrdered.length === 5
      ? 'sm:grid-cols-3 lg:grid-cols-5'
      : seatOrdered.length === 6
      ? 'sm:grid-cols-3 lg:grid-cols-6'
      : 'sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section aria-label="Player standings" className={`grid grid-cols-1 ${colClass} gap-3`}>
      {seatOrdered.map((entry) => {
        const isDealer = entry.player.id === dealerId;
        const isEditing = editingId === entry.player.id;

        return (
          <div
            key={entry.player.id}
            className={`bg-white rounded-xl border p-4 transition-colors ${
              entry.isWinner
                ? 'border-[#0F4C3A] bg-[#F2F7F5]'
                : entry.isLeader && hasRounds
                ? 'border-[#0F4C3A]/50'
                : 'border-[#E0E2DA]'
            }`}
          >
            {/* Top row: seat color + editable name + rank/dealer metadata */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitEdit();
                    }}
                    className="flex items-center gap-1"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={draftName}
                      maxLength={24}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={commitEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="w-full px-2 py-0.5 text-sm font-semibold text-[#142019] bg-[#F6F6F2] border border-[#0F4C3A] rounded focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save player name"
                      className="p-1 text-[#0F4C3A] hover:bg-[#E7F0EC] rounded shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    title="Click to rename player"
                    className="group flex items-center gap-1.5 text-left max-w-full cursor-pointer"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: entry.player.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-[#142019] truncate">
                      {entry.player.name}
                    </span>
                    <Pencil className="w-3 h-3 text-[#526158] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                )}

                <div className="flex items-center gap-1.5 text-xs text-[#526158] mt-1">
                  {hasRounds ? (
                    <span className={entry.isWinner ? 'text-[#0F4C3A] font-semibold' : ''}>
                      {entry.isWinner
                        ? 'Winner'
                        : entry.isLeader
                        ? 'Leading · #1'
                        : `#${entry.rank}`}
                    </span>
                  ) : (
                    <span>Seat {playerSeatOrder.indexOf(entry.player.id) + 1}</span>
                  )}
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onSetDealer(entry.player.id)}
                    className={`cursor-pointer hover:underline whitespace-nowrap shrink-0 ${
                      isDealer ? 'text-[#0F4C3A] font-semibold' : 'text-[#526158]'
                    }`}
                  >
                    {isDealer ? 'Dealer' : 'Make dealer'}
                  </button>
                </div>
              </div>
            </div>

            {/* Big cumulative score */}
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-display text-3xl font-semibold tracking-tight text-[#142019] tabular-nums leading-none">
                {entry.total}
              </div>
              <div className="text-xs font-mono-num text-[#526158] whitespace-nowrap shrink-0">
                {entry.lastDelta !== null ? (
                  <span className={entry.lastDelta > 0 ? 'text-[#0F4C3A] font-medium' : ''}>
                    +{entry.lastDelta} last
                  </span>
                ) : (
                  <span>0 rounds</span>
                )}
              </div>
            </div>

            {/* Progress bar toward target */}
            <div className="mt-3">
              <div className="h-1.5 w-full bg-[#EFEFE9] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${entry.progressPct}%`,
                    backgroundColor: entry.player.color,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#526158] mt-1.5 font-mono-num">
                <span>
                  {entry.pointsToTarget === 0
                    ? `Reached ${targetScore}`
                    : `${entry.pointsToTarget} to win`}
                </span>
                {hasRounds && (
                  <span>Avg {entry.averageRound}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};
