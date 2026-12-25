import type { ActiveGame, DraftEvaluation, Player, StandingEntry } from '../types';

export const DEFAULT_TARGET_SCORE = 1000;
export const DEFAULT_ROUND_POOL = 360;

// Refined high-contrast, colorblind-distinguishable card-table series palette
export const PLAYER_COLORS = [
  '#0F4C3A', // Deep Felt Emerald
  '#B42318', // Suit Crimson
  '#1D4E89', // Royal Spade Navy
  '#B45309', // Warm Brass Amber
  '#5B3A70', // Club Plum
  '#3B5949', // Slate Sage
];

export const DEFAULT_PLAYER_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultGame(
  names: string[] = DEFAULT_PLAYER_NAMES,
  targetScore = DEFAULT_TARGET_SCORE,
  roundPool = DEFAULT_ROUND_POOL
): ActiveGame {
  const players: Player[] = names.map((name, i) => ({
    id: createId(`p${i}`),
    name: name.trim() || `Player ${i + 1}`,
    color: PLAYER_COLORS[i % PLAYER_COLORS.length],
  }));

  return {
    id: createId('game'),
    players,
    rounds: [],
    targetScore,
    roundPool,
    dealerIndex: 0,
    keepPlayingPastTarget: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Evaluates a round's draft text inputs against the 360-point pool and
 * automatically derives remaining scores whenever mathematically forced:
 * 1. If exactly 1 player is left blank and remaining >= 0, that player gets the remainder.
 * 2. If 1+ players are left blank and the entered scores already sum to the exact pool,
 *    every remaining blank player is mathematically forced to 0.
 */
export function evaluateDraftScores(draftInputs: string[], pool = DEFAULT_ROUND_POOL): DraftEvaluation {
  const parsedValues: (number | null)[] = [];
  const invalidIndices: number[] = [];
  const negativeIndices: number[] = [];
  const nonMultipleOfFiveIndices: number[] = [];
  const emptyIndices: number[] = [];

  let enteredSum = 0;

  draftInputs.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      parsedValues.push(null);
      emptyIndices.push(idx);
      return;
    }

    if (!/^-?\d+$/.test(trimmed)) {
      parsedValues.push(null);
      invalidIndices.push(idx);
      return;
    }

    const num = Number.parseInt(trimmed, 10);
    if (Number.isNaN(num)) {
      parsedValues.push(null);
      invalidIndices.push(idx);
      return;
    }

    if (num < 0) {
      negativeIndices.push(idx);
    } else if (num % 5 !== 0) {
      nonMultipleOfFiveIndices.push(idx);
    }

    parsedValues.push(num);
    enteredSum += num;
  });

  const remaining = pool - enteredSum;
  const autoDerivedMap: Record<number, number> = {};
  const hasErrors = invalidIndices.length > 0 || negativeIndices.length > 0;

  if (!hasErrors) {
    if (emptyIndices.length === 1 && remaining >= 0) {
      // Classic case: 3 entered (e.g., 180, 0, 0) -> 4th auto-derives to 180
      autoDerivedMap[emptyIndices[0]] = remaining;
    } else if (emptyIndices.length > 1 && remaining === 0 && draftInputs.length > emptyIndices.length) {
      // Exact pool already accounted for (e.g., 180, 180 or 360) -> remaining must be 0
      for (const idx of emptyIndices) {
        autoDerivedMap[idx] = 0;
      }
    }
  }

  const resolvedValues = parsedValues.map((val, idx) => {
    if (val !== null) return val;
    if (idx in autoDerivedMap) return autoDerivedMap[idx];
    return null;
  });

  const allResolved = resolvedValues.every((v) => v !== null);
  const effectiveSum = resolvedValues.reduce<number>((sum, v) => sum + (v ?? 0), 0);

  const isBalanced = !hasErrors && allResolved && effectiveSum === pool;
  const isOverPool = !hasErrors && enteredSum > pool;
  const isShortPool = !hasErrors && !isBalanced && !isOverPool && enteredSum < pool && (emptyIndices.length === 0 || emptyIndices.length > 1);

  const canSubmitCleanly = isBalanced;
  const canSubmitOverride = !hasErrors && draftInputs.length > 0 && (emptyIndices.length === 0 || allResolved) && effectiveSum !== pool;

  return {
    parsedValues,
    invalidIndices,
    negativeIndices,
    nonMultipleOfFiveIndices,
    autoDerivedMap,
    resolvedValues,
    enteredSum,
    effectiveSum,
    remaining,
    emptyIndices,
    isBalanced,
    isOverPool,
    isShortPool,
    canSubmitCleanly,
    canSubmitOverride,
  };
}

/**
 * Splits a remaining integer cleanly across targetCount slots,
 * keeping shares as multiples of 5 whenever possible (classic Hazare scoring).
 */
export function splitRemainderEvenly(remaining: number, count: number): number[] {
  if (count <= 0 || remaining <= 0) return Array(Math.max(0, count)).fill(0);

  if (remaining % 5 === 0) {
    const units = remaining / 5;
    const baseUnits = Math.floor(units / count);
    const extraUnits = units % count;
    return Array.from({ length: count }, (_, i) => (baseUnits + (i < extraUnits ? 1 : 0)) * 5);
  }

  const base = Math.floor(remaining / count);
  const extra = remaining % count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}

export function computeStandings(game: ActiveGame): {
  standings: StandingEntry[];
  highestScore: number;
  leaders: StandingEntry[];
  winners: StandingEntry[];
  hasReachedTarget: boolean;
  isTieAtTop: boolean;
} {
  const totals: Record<string, number> = {};
  const roundsWon: Record<string, number> = {};
  const bestRound: Record<string, number> = {};

  for (const p of game.players) {
    totals[p.id] = 0;
    roundsWon[p.id] = 0;
    bestRound[p.id] = 0;
  }

  for (const round of game.rounds) {
    let maxInRound = -Infinity;
    for (const p of game.players) {
      const score = round.scores[p.id] ?? 0;
      totals[p.id] += score;
      if (score > bestRound[p.id]) bestRound[p.id] = score;
      if (score > maxInRound) maxInRound = score;
    }
    if (maxInRound > 0) {
      for (const p of game.players) {
        if ((round.scores[p.id] ?? 0) === maxInRound) {
          roundsWon[p.id] += 1;
        }
      }
    }
  }

  const lastRound = game.rounds.length > 0 ? game.rounds[game.rounds.length - 1] : null;
  const highestScore = game.players.length > 0 ? Math.max(...game.players.map((p) => totals[p.id])) : 0;
  const hasReachedTarget = game.rounds.length > 0 && highestScore >= game.targetScore;

  const entries: StandingEntry[] = game.players.map((player) => {
    const total = totals[player.id];
    const isLeader = game.rounds.length > 0 && total === highestScore;
    const isWinner = hasReachedTarget && isLeader;
    return {
      player,
      total,
      lastDelta: lastRound ? (lastRound.scores[player.id] ?? 0) : null,
      rank: 1,
      pointsToTarget: Math.max(0, game.targetScore - total),
      progressPct: Math.min(100, Math.max(0, Math.round((total / game.targetScore) * 100))),
      roundsWon: roundsWon[player.id],
      bestRound: bestRound[player.id],
      averageRound: game.rounds.length > 0 ? Math.round(total / game.rounds.length) : 0,
      isLeader,
      isWinner,
    };
  });

  // Sort highest total first, preserving original seat order on ties
  entries.sort((a, b) => b.total - a.total);

  // Assign competition ranks (1, 1, 3, 4)
  for (let i = 0; i < entries.length; i++) {
    if (i > 0 && entries[i].total === entries[i - 1].total) {
      entries[i].rank = entries[i - 1].rank;
    } else {
      entries[i].rank = i + 1;
    }
  }

  const leaders = entries.filter((e) => e.isLeader);
  const winners = entries.filter((e) => e.isWinner);
  const isTieAtTop = hasReachedTarget && winners.length > 1;

  return {
    standings: entries,
    highestScore,
    leaders,
    winners,
    hasReachedTarget,
    isTieAtTop,
  };
}

export function buildScoreboardText(game: ActiveGame): string {
  const { standings, winners, hasReachedTarget } = computeStandings(game);
  const lines: string[] = [];
  lines.push(`Hazare Scorekeeper — ${game.rounds.length} round${game.rounds.length === 1 ? '' : 's'} (Target: ${game.targetScore})`);
  lines.push('---');
  for (const s of standings) {
    const tag = s.isWinner ? ' [Winner]' : s.isLeader && game.rounds.length > 0 ? ' [Leader]' : '';
    lines.push(`${s.rank}. ${s.player.name}: ${s.total} pts${tag}`);
  }
  lines.push('---');
  if (hasReachedTarget) {
    const names = winners.map((w) => w.player.name).join(' & ');
    lines.push(`Winner: ${names}. Dherai Dherai Badhai Cha!`);
  } else if (game.rounds.length > 0) {
    const leader = standings[0];
    lines.push(`${leader.pointsToTarget} pts away from ${game.targetScore}. Aba sabai milera rokney ho!`);
  }
  return lines.join('\n');
}

export function buildScoreboardCsv(game: ActiveGame): string {
  const headers = ['Round', 'Dealer', ...game.players.map((p) => p.name), 'Round Total'];
  const rows = game.rounds.map((r) => {
    const dealerName = game.players.find((p) => p.id === r.dealerId)?.name ?? '';
    return [
      r.roundNumber,
      dealerName,
      ...game.players.map((p) => r.scores[p.id] ?? 0),
      r.total,
    ];
  });

  const totalsRow = [
    'Total',
    '',
    ...game.players.map((p) => game.rounds.reduce((sum, r) => sum + (r.scores[p.id] ?? 0), 0)),
    game.rounds.reduce((sum, r) => sum + r.total, 0),
  ];

  const escape = (v: string | number) => {
    const str = String(v);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  return [headers, ...rows, totalsRow].map((row) => row.map(escape).join(',')).join('\n');
}
