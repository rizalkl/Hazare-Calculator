import React, { useMemo, useRef, useState } from 'react';
import { Calculator, RotateCcw, Equal, CornerDownLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Player } from '../types';
import { evaluateDraftScores, splitRemainderEvenly } from '../lib/hazare';

interface RoundEntryPanelProps {
  players: Player[];
  roundNumber: number;
  dealerName: string;
  roundPool: number;
  onRecordRound: (scoresByPlayerId: Record<string, number>, isOverride: boolean) => void;
  onAutoFillTriggered?: () => void;
}

export const RoundEntryPanel: React.FC<RoundEntryPanelProps> = ({
  players,
  roundNumber,
  dealerName,
  roundPool,
  onRecordRound,
  onAutoFillTriggered,
}) => {
  const [inputs, setInputs] = useState<string[]>(() => players.map(() => ''));
  const [cardHelperIdx, setCardHelperIdx] = useState<number | null>(null);
  const [tensCount, setTensCount] = useState(0);
  const [fivesCount, setFivesCount] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Keep inputs length synced if player count changes
  const syncedInputs = useMemo(() => {
    if (inputs.length === players.length) return inputs;
    return players.map((_, i) => inputs[i] ?? '');
  }, [inputs, players]);

  const evalResult = useMemo(
    () => evaluateDraftScores(syncedInputs, roundPool),
    [syncedInputs, roundPool]
  );

  const updateInput = (index: number, value: string) => {
    // Allow empty string or optional leading minus + digits
    if (value !== '' && !/^-?\d*$/.test(value)) return;
    setInputs((prev) => {
      const next = players.map((_, i) => prev[i] ?? '');
      next[index] = value;
      return next;
    });
  };

  const nudgeInput = (index: number, delta: number) => {
    const currentRaw = syncedInputs[index]?.trim() ?? '';
    const derived = evalResult.autoDerivedMap[index];
    const base =
      currentRaw !== '' && !Number.isNaN(Number(currentRaw))
        ? Number.parseInt(currentRaw, 10)
        : derived !== undefined
        ? derived
        : 0;
    const nextVal = Math.max(0, base + delta);
    updateInput(index, String(nextVal));
  };

  const fillRestForPlayer = (index: number) => {
    const currentRaw = syncedInputs[index]?.trim() ?? '';
    const existing =
      currentRaw !== '' && /^-?\d+$/.test(currentRaw) ? Number.parseInt(currentRaw, 10) : 0;
    const target = Math.max(0, existing + evalResult.remaining);
    updateInput(index, String(target));
    onAutoFillTriggered?.();
  };

  const setEmptyToZero = () => {
    setInputs((prev) =>
      players.map((_, i) => {
        const cur = prev[i]?.trim() ?? '';
        return cur === '' ? '0' : cur;
      })
    );
    onAutoFillTriggered?.();
  };

  const splitRemainingAcrossEmpty = () => {
    if (evalResult.emptyIndices.length === 0 || evalResult.remaining < 0) return;
    const shares = splitRemainderEvenly(evalResult.remaining, evalResult.emptyIndices.length);
    setInputs((prev) => {
      const next = players.map((_, i) => prev[i] ?? '');
      evalResult.emptyIndices.forEach((playerIdx, shareIdx) => {
        next[playerIdx] = String(shares[shareIdx]);
      });
      return next;
    });
    onAutoFillTriggered?.();
  };

  const clearAll = () => {
    setInputs(players.map(() => ''));
    setCardHelperIdx(null);
    setTensCount(0);
    setFivesCount(0);
    inputRefs.current[0]?.focus();
  };

  const openCardHelper = (idx: number) => {
    if (cardHelperIdx === idx) {
      setCardHelperIdx(null);
      return;
    }
    setCardHelperIdx(idx);
    setTensCount(0);
    setFivesCount(0);
  };

  const applyCardHelper = () => {
    if (cardHelperIdx === null) return;
    const score = tensCount * 10 + fivesCount * 5;
    updateInput(cardHelperIdx, String(score));
    setCardHelperIdx(null);
    setTensCount(0);
    setFivesCount(0);
  };

  const submitRound = (isOverride = false) => {
    if (!isOverride && !evalResult.canSubmitCleanly) return;
    if (isOverride && !evalResult.canSubmitOverride) return;

    const scoresByPlayerId: Record<string, number> = {};
    players.forEach((p, i) => {
      scoresByPlayerId[p.id] = evalResult.resolvedValues[i] ?? 0;
    });

    onRecordRound(scoresByPlayerId, isOverride);
    setInputs(players.map(() => ''));
    setCardHelperIdx(null);
    setTensCount(0);
    setFivesCount(0);
    inputRefs.current[0]?.focus();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (evalResult.canSubmitCleanly) {
      submitRound(false);
    }
  };

  const progressRatio = Math.min(100, Math.max(0, (evalResult.effectiveSum / roundPool) * 100));
  const autoFilledEntries = Object.entries(evalResult.autoDerivedMap).map(([idxStr, val]) => ({
    name: players[Number(idxStr)]?.name ?? '',
    val,
  }));

  const gridCols =
    players.length === 3
      ? 'sm:grid-cols-3'
      : players.length === 5
      ? 'sm:grid-cols-3 lg:grid-cols-5'
      : players.length === 6
      ? 'sm:grid-cols-3 lg:grid-cols-6'
      : 'sm:grid-cols-2 lg:grid-cols-4';

  const hasAnyInput = syncedInputs.some((v) => v.trim() !== '');

  return (
    <section className="bg-white border border-[#E0E2DA] rounded-2xl p-5 sm:p-6">
      {/* Header row */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#142019] tracking-tight">
            Round {roundNumber}
          </h2>
          <p className="text-sm text-[#526158] mt-0.5">
            Dealing: <span className="font-medium text-[#142019]">{dealerName}</span>
            <span aria-hidden="true"> · </span>
            Total pool: {roundPool} points
          </p>
        </div>

        {/* Live 360 Pool Counter */}
        <div className="text-right font-mono-num shrink-0">
          <div
            className={`text-lg font-semibold ${
              evalResult.isBalanced
                ? 'text-[#0F4C3A]'
                : evalResult.isOverPool || evalResult.negativeIndices.length > 0
                ? 'text-[#B42318]'
                : 'text-[#142019]'
            }`}
          >
            {evalResult.effectiveSum} / {roundPool}
          </div>
          <div className="text-xs text-[#526158]">
            {evalResult.isBalanced
              ? 'Balanced'
              : evalResult.isOverPool
              ? `Over by ${Math.abs(evalResult.remaining)}`
              : evalResult.remaining === roundPool
              ? `${roundPool} left to assign`
              : `${evalResult.remaining} left`}
          </div>
        </div>
      </div>

      {/* Slim visual 360 pool bar */}
      <div className="h-1.5 w-full bg-[#EFEFE9] rounded-full overflow-hidden mb-5">
        <div
          className={`h-full transition-all duration-200 rounded-full ${
            evalResult.isOverPool
              ? 'bg-[#B42318]'
              : evalResult.isBalanced
              ? 'bg-[#0F4C3A]'
              : 'bg-[#0F4C3A]/60'
          }`}
          style={{ width: `${progressRatio}%` }}
        />
      </div>

      <form onSubmit={handleFormSubmit}>
        <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
          {players.map((player, idx) => {
            const rawVal = syncedInputs[idx] ?? '';
            const isAutoDerived = rawVal.trim() === '' && idx in evalResult.autoDerivedMap;
            const autoVal = evalResult.autoDerivedMap[idx];
            const isInvalid =
              evalResult.invalidIndices.includes(idx) || evalResult.negativeIndices.includes(idx);
            const isNonMult5 = evalResult.nonMultipleOfFiveIndices.includes(idx);
            const canClickRest =
              !isAutoDerived &&
              evalResult.remaining > 0 &&
              (rawVal.trim() === '' || evalResult.emptyIndices.length === 0);

            return (
              <div
                key={player.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isInvalid
                    ? 'border-[#B42318]/60 bg-[#FEF3F2]'
                    : isAutoDerived
                    ? 'border-[#0F4C3A]/45 bg-[#F2F7F5]'
                    : 'border-[#E0E2DA] bg-[#FAFAF7]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor={`score-input-${player.id}`}
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#142019] truncate cursor-pointer"
                  >
                    <span
                      className="w-2 h-2 rounded-sm shrink-0"
                      style={{ backgroundColor: player.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{player.name}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => openCardHelper(idx)}
                    title="Count 10-pt and 5-pt cards"
                    className={`flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded transition-colors cursor-pointer shrink-0 ${
                      cardHelperIdx === idx
                        ? 'bg-[#0F4C3A] text-white'
                        : 'text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9]'
                    }`}
                  >
                    <Calculator className="w-3 h-3" />
                    <span>Cards</span>
                  </button>
                </div>

                {/* Big numeric score field */}
                <div className="relative">
                  <input
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    id={`score-input-${player.id}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={rawVal}
                    placeholder={isAutoDerived ? String(autoVal) : '0'}
                    onChange={(e) => updateInput(idx, e.target.value)}
                    className={`w-full h-14 px-3 rounded-lg border bg-white font-mono-num text-2xl font-semibold focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 focus:border-[#0F4C3A] transition-colors ${
                      isInvalid
                        ? 'border-[#B42318] text-[#B42318]'
                        : isAutoDerived
                        ? 'border-[#0F4C3A]/35 placeholder:text-[#0F4C3A] text-[#142019]'
                        : 'border-[#D5D8CE] text-[#142019] placeholder:text-[#B4B9AE]'
                    }`}
                  />
                  {isAutoDerived && (
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#0F4C3A]">
                      Auto
                    </span>
                  )}
                </div>

                {/* Per-player quick controls */}
                <div className="flex items-center justify-between gap-1 mt-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateInput(idx, '0')}
                      className="h-8 px-2 text-xs font-mono-num font-medium rounded-md border border-[#E0E2DA] bg-white text-[#526158] hover:text-[#142019] hover:border-[#BFC4B8] transition-colors cursor-pointer"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeInput(idx, -5)}
                      aria-label={`Subtract 5 from ${player.name}`}
                      className="h-8 px-2 text-xs font-mono-num font-medium rounded-md border border-[#E0E2DA] bg-white text-[#526158] hover:text-[#142019] hover:border-[#BFC4B8] transition-colors cursor-pointer"
                    >
                      −5
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeInput(idx, 5)}
                      aria-label={`Add 5 to ${player.name}`}
                      className="h-8 px-2 text-xs font-mono-num font-medium rounded-md border border-[#E0E2DA] bg-white text-[#526158] hover:text-[#142019] hover:border-[#BFC4B8] transition-colors cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeInput(idx, 10)}
                      aria-label={`Add 10 to ${player.name}`}
                      className="h-8 px-2 text-xs font-mono-num font-medium rounded-md border border-[#E0E2DA] bg-white text-[#526158] hover:text-[#142019] hover:border-[#BFC4B8] transition-colors cursor-pointer"
                    >
                      +10
                    </button>
                  </div>

                  {canClickRest && evalResult.emptyIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => fillRestForPlayer(idx)}
                      className="h-8 px-2 text-xs font-medium rounded-md bg-[#E7F0EC] text-[#0F4C3A] hover:bg-[#D5E6DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Rest ({evalResult.remaining})
                    </button>
                  )}
                  {canClickRest && evalResult.emptyIndices.length === 0 && (
                    <button
                      type="button"
                      onClick={() => fillRestForPlayer(idx)}
                      className="h-8 px-2 text-xs font-medium rounded-md bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      +{evalResult.remaining}
                    </button>
                  )}
                </div>

                {/* Inline feedback line if non-multiple of 5 or invalid */}
                {isInvalid && (
                  <p className="text-[11px] text-[#B42318] mt-1.5">Enter a whole number ≥ 0.</p>
                )}
                {!isInvalid && isNonMult5 && (
                  <p className="text-[11px] text-[#92400E] mt-1.5">
                    Not a multiple of 5 (cards are 5 or 10).
                  </p>
                )}

                {/* Compact inline Card Stack Counter */}
                {cardHelperIdx === idx && (
                  <div className="mt-3 pt-3 border-t border-[#E0E2DA] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#526158]">10-pt (A, K, Q, J, 10)</span>
                      <div className="flex items-center gap-1 font-mono-num">
                        <button
                          type="button"
                          onClick={() => setTensCount((c) => Math.max(0, c - 1))}
                          className="w-7 h-7 rounded border border-[#D5D8CE] bg-white hover:bg-[#EFEFE9] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold">{tensCount}</span>
                        <button
                          type="button"
                          onClick={() => setTensCount((c) => Math.min(20, c + 1))}
                          className="w-7 h-7 rounded border border-[#D5D8CE] bg-white hover:bg-[#EFEFE9] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#526158]">5-pt (2 through 9)</span>
                      <div className="flex items-center gap-1 font-mono-num">
                        <button
                          type="button"
                          onClick={() => setFivesCount((c) => Math.max(0, c - 1))}
                          className="w-7 h-7 rounded border border-[#D5D8CE] bg-white hover:bg-[#EFEFE9] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold">{fivesCount}</span>
                        <button
                          type="button"
                          onClick={() => setFivesCount((c) => Math.min(32, c + 1))}
                          className="w-7 h-7 rounded border border-[#D5D8CE] bg-white hover:bg-[#EFEFE9] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-mono-num font-semibold text-[#142019]">
                        = {tensCount * 10 + fivesCount * 5} pts
                      </span>
                      <button
                        type="button"
                        onClick={applyCardHelper}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#0F4C3A] text-white hover:bg-[#0A3528] cursor-pointer"
                      >
                        Use Score
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom action & feedback strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#EFEFE9]">
          {/* Left: Clear status message & multi-empty quick helpers */}
          <div className="flex flex-wrap items-center gap-2 text-sm min-h-[2.25rem]">
            {evalResult.isBalanced && (
              <div className="flex items-center gap-1.5 text-[#0F4C3A] font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Ready to record
                  {autoFilledEntries.length > 0 && (
                    <span className="text-[#526158] font-normal">
                      {' '}
                      · Auto-filled{' '}
                      {autoFilledEntries.map((e) => `${e.name} (${e.val})`).join(', ')}
                    </span>
                  )}
                </span>
              </div>
            )}

            {evalResult.isOverPool && (
              <div className="flex items-center gap-1.5 text-[#B42318] font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Total is {evalResult.enteredSum} — {Math.abs(evalResult.remaining)} over{' '}
                  {roundPool}.
                </span>
              </div>
            )}

            {!evalResult.isBalanced &&
              !evalResult.isOverPool &&
              evalResult.emptyIndices.length > 1 &&
              hasAnyInput &&
              evalResult.remaining > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#526158]">
                    {evalResult.remaining} pts left across {evalResult.emptyIndices.length} blank
                    players:
                  </span>
                  <button
                    type="button"
                    onClick={setEmptyToZero}
                    className="h-8 px-2.5 text-xs font-medium rounded-md border border-[#E0E2DA] bg-white text-[#142019] hover:bg-[#EFEFE9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Fill blanks with 0
                  </button>
                  <button
                    type="button"
                    onClick={splitRemainingAcrossEmpty}
                    className="h-8 px-2.5 text-xs font-medium rounded-md border border-[#E0E2DA] bg-white text-[#142019] hover:bg-[#EFEFE9] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Equal className="w-3 h-3" />
                    <span>Split evenly</span>
                  </button>
                </div>
              )}

            {!hasAnyInput && (
              <span className="text-xs text-[#526158]">
                Enter player scores for this deal to balance to {roundPool}.
              </span>
            )}
          </div>

          {/* Right: Action buttons */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {hasAnyInput && (
              <button
                type="button"
                onClick={clearAll}
                className="h-10 px-3.5 text-sm font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}

            {evalResult.canSubmitOverride && (
              <button
                type="button"
                onClick={() => submitRound(true)}
                className="h-10 px-4 text-sm font-medium rounded-lg border border-[#B45309]/40 bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Record as {evalResult.effectiveSum}
              </button>
            )}

            <button
              type="submit"
              disabled={!evalResult.canSubmitCleanly}
              className={`h-10 px-5 text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                evalResult.canSubmitCleanly
                  ? 'bg-[#0F4C3A] text-white hover:bg-[#0A3528] cursor-pointer'
                  : 'bg-[#E5E7DF] text-[#838C81] cursor-not-allowed'
              }`}
            >
              <span>Record Round</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
