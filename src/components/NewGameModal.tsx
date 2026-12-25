import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_TARGET_SCORE, DEFAULT_ROUND_POOL } from '../lib/hazare';

interface NewGameModalProps {
  open: boolean;
  currentNames: string[];
  currentTarget: number;
  hasActiveRounds: boolean;
  onClose: () => void;
  onStartGame: (names: string[], targetScore: number, roundPool: number, archiveCurrent: boolean) => void;
}

const TARGET_PRESETS = [500, 1000, 1500, 2000];

export const NewGameModal: React.FC<NewGameModalProps> = ({
  open,
  currentNames,
  currentTarget,
  hasActiveRounds,
  onClose,
  onStartGame,
}) => {
  const [playerCount, setPlayerCount] = useState(4);
  const [names, setNames] = useState<string[]>(currentNames);
  const [targetScore, setTargetScore] = useState(currentTarget);
  const [roundPool, setRoundPool] = useState(DEFAULT_ROUND_POOL);
  const [archiveCurrent, setArchiveCurrent] = useState(true);

  useEffect(() => {
    if (open) {
      setPlayerCount(currentNames.length >= 3 && currentNames.length <= 6 ? currentNames.length : 4);
      setNames(currentNames);
      setTargetScore(currentTarget || DEFAULT_TARGET_SCORE);
      setRoundPool(DEFAULT_ROUND_POOL);
      setArchiveCurrent(true);
    }
  }, [open, currentNames, currentTarget]);

  if (!open) return null;

  const displayedNames = Array.from({ length: playerCount }, (_, i) => names[i] ?? `Player ${i + 1}`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalNames = displayedNames.map((n, i) => n.trim() || `Player ${i + 1}`);
    const safeTarget = Math.max(100, Number(targetScore) || DEFAULT_TARGET_SCORE);
    const safePool = Math.max(10, Number(roundPool) || DEFAULT_ROUND_POOL);
    onStartGame(finalNames, safeTarget, safePool, hasActiveRounds && archiveCurrent);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142019]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-game-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E0E2DA] rounded-2xl w-full max-w-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFE9]">
          <h2 id="new-game-title" className="font-display text-2xl font-semibold text-[#142019]">
            New Game
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Number of players */}
          <div>
            <label className="block text-xs font-semibold text-[#526158] mb-2">
              Number of players
            </label>
            <div className="grid grid-cols-4 gap-2 p-1 bg-[#EFEFE9] rounded-lg">
              {[3, 4, 5, 6].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setPlayerCount(count)}
                  className={`h-9 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    playerCount === count
                      ? 'bg-white text-[#142019] shadow-sm'
                      : 'text-[#526158] hover:text-[#142019]'
                  }`}
                >
                  {count} {count === 4 ? '(Classic)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Player names */}
          <div>
            <label className="block text-xs font-semibold text-[#526158] mb-2">
              Player names (counter-clockwise seat order)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {displayedNames.map((name, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength={24}
                  value={name}
                  placeholder={`Player ${i + 1}`}
                  onChange={(e) => {
                    const next = [...displayedNames];
                    next[i] = e.target.value;
                    setNames(next);
                  }}
                  className="h-10 px-3 text-sm rounded-lg border border-[#D5D8CE] bg-[#FAFAF7] text-[#142019] focus:bg-white focus:outline-none focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/20"
                />
              ))}
            </div>
          </div>

          {/* Target score */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#526158] mb-2">
                Winning target score
              </label>
              <div className="flex items-center gap-1.5">
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTargetScore(preset)}
                    className={`h-9 flex-1 text-xs font-mono-num font-medium rounded-lg border transition-colors cursor-pointer ${
                      targetScore === preset
                        ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white'
                        : 'bg-white border-[#E0E2DA] text-[#526158] hover:text-[#142019]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="pool-input" className="block text-xs font-semibold text-[#526158] mb-2">
                Points per round
              </label>
              <input
                id="pool-input"
                type="number"
                min={10}
                step={5}
                value={roundPool}
                onChange={(e) => setRoundPool(Number(e.target.value))}
                className="h-9 w-full px-3 text-sm font-mono-num rounded-lg border border-[#D5D8CE] bg-[#FAFAF7] text-[#142019] focus:bg-white focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>
          </div>

          {hasActiveRounds && (
            <label className="flex items-center gap-2.5 text-sm text-[#142019] pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={archiveCurrent}
                onChange={(e) => setArchiveCurrent(e.target.checked)}
                className="w-4 h-4 accent-[#0F4C3A] rounded"
              />
              <span>Save current game to Past Games before resetting</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EFEFE9]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-sm font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 text-sm font-semibold rounded-lg bg-[#0F4C3A] text-white hover:bg-[#0A3528] transition-colors cursor-pointer"
            >
              Start Table
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
