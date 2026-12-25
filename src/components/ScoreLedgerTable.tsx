import React, { useMemo, useState } from 'react';
import { Pencil, Trash2, Check, X, Undo2, Copy, Download } from 'lucide-react';
import type { Player, RoundRecord } from '../types';
import { evaluateDraftScores } from '../lib/hazare';

interface ScoreLedgerTableProps {
  players: Player[];
  rounds: RoundRecord[];
  roundPool: number;
  onUpdateRound: (roundId: string, scores: Record<string, number>, isOverride: boolean) => void;
  onDeleteRound: (roundId: string) => void;
  onUndoLastRound: () => void;
  onCopySummary: () => void;
  onDownloadCsv: () => void;
  copiedRecently: boolean;
}

export const ScoreLedgerTable: React.FC<ScoreLedgerTableProps> = ({
  players,
  rounds,
  roundPool,
  onUpdateRound,
  onDeleteRound,
  onUndoLastRound,
  onCopySummary,
  onDownloadCsv,
  copiedRecently,
}) => {
  const [editingRoundId, setEditingRoundId] = useState<string | null>(null);
  const [editInputs, setEditInputs] = useState<string[]>([]);

  const startEdit = (round: RoundRecord) => {
    setEditingRoundId(round.id);
    setEditInputs(players.map((p) => String(round.scores[p.id] ?? 0)));
  };

  const cancelEdit = () => {
    setEditingRoundId(null);
    setEditInputs([]);
  };

  const editEval = useMemo(
    () => evaluateDraftScores(editInputs, roundPool),
    [editInputs, roundPool]
  );

  const commitEdit = (roundId: string) => {
    if (!editEval.canSubmitCleanly && !editEval.canSubmitOverride) return;
    const nextScores: Record<string, number> = {};
    players.forEach((p, idx) => {
      nextScores[p.id] = editEval.resolvedValues[idx] ?? 0;
    });
    onUpdateRound(roundId, nextScores, !editEval.isBalanced);
    setEditingRoundId(null);
    setEditInputs([]);
  };

  const totalsByPlayer = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const p of players) {
      totals[p.id] = rounds.reduce((sum, r) => sum + (r.scores[p.id] ?? 0), 0);
    }
    return totals;
  }, [players, rounds]);

  const grandTotal = rounds.reduce((sum, r) => sum + r.total, 0);

  return (
    <section className="bg-white border border-[#E0E2DA] rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EFEFE9]">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#142019]">Score Sheet</h3>
          <p className="text-xs text-[#526158] mt-0.5">
            {rounds.length === 0
              ? 'Recorded rounds will appear here automatically.'
              : `${rounds.length} round${rounds.length === 1 ? '' : 's'} played · Click edit on any row to fix a typo.`}
          </p>
        </div>

        {rounds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onUndoLastRound}
              className="h-8 px-3 text-xs font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo last</span>
            </button>
            <button
              type="button"
              onClick={onCopySummary}
              className="h-8 px-3 text-xs font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedRecently ? <Check className="w-3.5 h-3.5 text-[#0F4C3A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRecently ? 'Copied' : 'Copy text'}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadCsv}
              className="h-8 px-3 text-xs font-medium rounded-lg border border-[#E0E2DA] text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          </div>
        )}
      </div>

      {rounds.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm text-[#526158]">
            No rounds recorded yet. Enter scores for Round 1 above to start the table.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E0E2DA] bg-[#FAFAF7] text-left">
                <th className="py-3 px-4 font-semibold text-xs text-[#526158] whitespace-nowrap w-20">
                  Round
                </th>
                {players.map((p) => (
                  <th
                    key={p.id}
                    className="py-3 px-4 font-semibold text-xs text-[#142019] text-right whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1.5 justify-end">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: p.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate max-w-[120px]">{p.name}</span>
                    </span>
                  </th>
                ))}
                <th className="py-3 px-4 font-semibold text-xs text-[#526158] text-right whitespace-nowrap w-24">
                  Sum
                </th>
                <th className="py-3 px-4 font-semibold text-xs text-[#526158] text-right whitespace-nowrap w-24">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE9]">
              {rounds.map((round) => {
                const isEditing = editingRoundId === round.id;
                const dealerName = players.find((p) => p.id === round.dealerId)?.name;
                const maxInRound = Math.max(...players.map((p) => round.scores[p.id] ?? 0));

                return (
                  <tr
                    key={round.id}
                    className={`${isEditing ? 'bg-[#F2F7F5]' : 'hover:bg-[#FAFAF7]'} transition-colors`}
                  >
                    <td className="py-3 px-4 font-mono-num text-[#142019] whitespace-nowrap">
                      <div className="font-semibold">R{round.roundNumber}</div>
                      {dealerName && (
                        <div className="text-[11px] font-sans text-[#526158] truncate max-w-[84px]">
                          {dealerName}
                        </div>
                      )}
                    </td>

                    {players.map((p, idx) => {
                      const val = round.scores[p.id] ?? 0;
                      const isRoundHigh = !isEditing && val === maxInRound && val > 0;
                      const autoVal = editEval.autoDerivedMap[idx];
                      const isAuto = isEditing && (editInputs[idx] ?? '').trim() === '' && autoVal !== undefined;

                      return (
                        <td
                          key={p.id}
                          className="py-3 px-4 text-right font-mono-num whitespace-nowrap"
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              inputMode="numeric"
                              value={editInputs[idx] ?? ''}
                              placeholder={isAuto ? String(autoVal) : '0'}
                              onChange={(e) => {
                                const v = e.target.value;
                                if (v !== '' && !/^-?\d*$/.test(v)) return;
                                setEditInputs((prev) => {
                                  const next = [...prev];
                                  next[idx] = v;
                                  return next;
                                });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitEdit(round.id);
                                }
                                if (e.key === 'Escape') cancelEdit();
                              }}
                              className="w-16 h-8 px-2 text-right font-mono-num text-sm border border-[#0F4C3A]/50 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30"
                            />
                          ) : (
                            <span
                              className={
                                isRoundHigh
                                  ? 'font-semibold text-[#0F4C3A]'
                                  : val === 0
                                  ? 'text-[#8B948A]'
                                  : 'text-[#142019]'
                              }
                            >
                              {val}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td className="py-3 px-4 text-right font-mono-num whitespace-nowrap">
                      {isEditing ? (
                        <span
                          className={`text-xs font-semibold ${
                            editEval.isBalanced ? 'text-[#0F4C3A]' : 'text-[#B45309]'
                          }`}
                        >
                          {editEval.effectiveSum}
                        </span>
                      ) : (
                        <span
                          className={`text-xs font-medium ${
                            round.total === roundPool ? 'text-[#526158]' : 'text-[#B45309] font-semibold'
                          }`}
                          title={
                            round.total === roundPool
                              ? `Balanced at ${roundPool}`
                              : `Override round (expected ${roundPool})`
                          }
                        >
                          {round.total}
                          {round.total !== roundPool ? ' *' : ''}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => commitEdit(round.id)}
                            aria-label="Save round changes"
                            className="p-1.5 rounded text-[#0F4C3A] hover:bg-[#D5E6DF] cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            aria-label="Cancel editing round"
                            className="p-1.5 rounded text-[#526158] hover:bg-[#EFEFE9] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(round)}
                            aria-label={`Edit round ${round.roundNumber}`}
                            className="p-1.5 rounded text-[#526158] hover:text-[#142019] hover:bg-[#EFEFE9] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRound(round.id)}
                            aria-label={`Delete round ${round.roundNumber}`}
                            className="p-1.5 rounded text-[#526158] hover:text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#E0E2DA] bg-[#F2F7F5]">
                <td className="py-3.5 px-4 font-semibold text-[#142019]">Total</td>
                {players.map((p) => (
                  <td
                    key={p.id}
                    className="py-3.5 px-4 text-right font-mono-num font-bold text-base text-[#142019]"
                  >
                    {totalsByPlayer[p.id]}
                  </td>
                ))}
                <td className="py-3.5 px-4 text-right font-mono-num text-xs font-semibold text-[#526158]">
                  {grandTotal}
                </td>
                <td className="py-3.5 px-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};
