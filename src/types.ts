export type AppTab = 'scoreboard' | 'history' | 'rankings' | 'rules';

export interface Player {
  id: string;
  name: string;
  color: string;
}

export interface RoundRecord {
  id: string;
  roundNumber: number;
  scores: Record<string, number>; // playerId -> score
  dealerId: string;
  total: number;
  isOverride?: boolean;
  timestamp: string;
}

export interface ActiveGame {
  id: string;
  players: Player[];
  rounds: RoundRecord[];
  targetScore: number;
  roundPool: number;
  dealerIndex: number;
  keepPlayingPastTarget: boolean;
  createdAt: string;
}

export interface ArchivedGame {
  id: string;
  players: Player[];
  roundsCount: number;
  finalTotals: Record<string, number>;
  winnerNames: string[];
  winnerScore: number;
  targetScore: number;
  completedAt: string;
  rounds: RoundRecord[];
}

export interface StandingEntry {
  player: Player;
  total: number;
  lastDelta: number | null;
  rank: number;
  pointsToTarget: number;
  progressPct: number;
  roundsWon: number;
  bestRound: number;
  averageRound: number;
  isLeader: boolean;
  isWinner: boolean;
}

export interface DraftEvaluation {
  parsedValues: (number | null)[];
  invalidIndices: number[];
  negativeIndices: number[];
  nonMultipleOfFiveIndices: number[];
  autoDerivedMap: Record<number, number>; // index -> derived value
  resolvedValues: (number | null)[];
  enteredSum: number;
  effectiveSum: number;
  remaining: number; // pool - enteredSum
  emptyIndices: number[];
  isBalanced: boolean;
  isOverPool: boolean;
  isShortPool: boolean;
  canSubmitCleanly: boolean;
  canSubmitOverride: boolean;
}
