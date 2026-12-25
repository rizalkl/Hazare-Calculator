import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX, Trophy, RotateCcw } from 'lucide-react';
import feltTableImg from './assets/images/hazare_felt_table_1798187231826.jpg';
import type { ActiveGame, AppTab, ArchivedGame, RoundRecord } from './types';
import {
  buildScoreboardCsv,
  buildScoreboardText,
  computeStandings,
  createDefaultGame,
  createId,
} from './lib/hazare';
import {
  loadActiveGame,
  loadHistory,
  loadSoundPref,
  saveActiveGame,
  saveHistory,
  saveSoundPref,
} from './lib/storage';
import { playAutoFillSound, playRoundRecordedSound, playWinnerSound } from './lib/sound';
import { StandingsStrip } from './components/StandingsStrip';
import { RoundEntryPanel } from './components/RoundEntryPanel';
import { ScoreLedgerTable } from './components/ScoreLedgerTable';
import { ScoreChart } from './components/ScoreChart';
import { HandRankingsView } from './components/HandRankingsView';
import { RulesView } from './components/RulesView';
import { HistoryView } from './components/HistoryView';
import { NewGameModal } from './components/NewGameModal';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'scoreboard', label: 'Scoreboard' },
  { id: 'history', label: 'History' },
  { id: 'rankings', label: 'Rankings' },
  { id: 'rules', label: 'Rules' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('scoreboard');
  const [game, setGame] = useState<ActiveGame>(() => loadActiveGame());
  const [history, setHistory] = useState<ArchivedGame[]>(() => loadHistory());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPref());
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [copiedRecently, setCopiedRecently] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);

  useEffect(() => {
    saveActiveGame(game);
  }, [game]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveSoundPref(soundEnabled);
  }, [soundEnabled]);

  const { standings, leaders, winners, hasReachedTarget, isTieAtTop } = useMemo(
    () => computeStandings(game),
    [game]
  );

  const currentDealer = game.players[game.dealerIndex % game.players.length] ?? game.players[0];

  const archiveGame = (target: ActiveGame) => {
    if (target.rounds.length === 0) return;
    const summary = computeStandings(target);
    const finalTotals: Record<string, number> = {};
    summary.standings.forEach((s) => {
      finalTotals[s.player.id] = s.total;
    });

    const archived: ArchivedGame = {
      id: createId('arch'),
      players: target.players,
      roundsCount: target.rounds.length,
      finalTotals,
      winnerNames: summary.leaders.map((l) => l.player.name),
      winnerScore: summary.highestScore,
      targetScore: target.targetScore,
      completedAt: new Date().toISOString(),
      rounds: target.rounds,
    };

    setHistory((prev) => [archived, ...prev]);
  };

  const handleRecordRound = (scoresByPlayerId: Record<string, number>, isOverride: boolean) => {
    const roundTotal = Object.values(scoresByPlayerId).reduce((sum, v) => sum + v, 0);
    const newRound: RoundRecord = {
      id: createId('round'),
      roundNumber: game.rounds.length + 1,
      scores: scoresByPlayerId,
      dealerId: currentDealer.id,
      total: roundTotal,
      isOverride,
      timestamp: new Date().toISOString(),
    };

    const nextGame: ActiveGame = {
      ...game,
      rounds: [...game.rounds, newRound],
      dealerIndex: (game.dealerIndex + 1) % game.players.length,
    };

    const nextStandings = computeStandings(nextGame);
    setGame(nextGame);

    if (soundEnabled) {
      if (nextStandings.hasReachedTarget && !hasReachedTarget) {
        playWinnerSound();
      } else {
        playRoundRecordedSound();
      }
    }
  };

  const handleUpdateRound = (
    roundId: string,
    scores: Record<string, number>,
    isOverride: boolean
  ) => {
    const total = Object.values(scores).reduce((sum, v) => sum + v, 0);
    setGame((prev) => ({
      ...prev,
      rounds: prev.rounds.map((r) =>
        r.id === roundId ? { ...r, scores, total, isOverride } : r
      ),
    }));
  };

  const handleDeleteRound = (roundId: string) => {
    setGame((prev) => {
      const remaining = prev.rounds
        .filter((r) => r.id !== roundId)
        .map((r, i) => ({ ...r, roundNumber: i + 1 }));
      return {
        ...prev,
        rounds: remaining,
      };
    });
  };

  const handleUndoLastRound = () => {
    setGame((prev) => {
      if (prev.rounds.length === 0) return prev;
      return {
        ...prev,
        rounds: prev.rounds.slice(0, -1),
        dealerIndex: (prev.dealerIndex - 1 + prev.players.length) % prev.players.length,
      };
    });
  };

  const handleRenamePlayer = (playerId: string, newName: string) => {
    setGame((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === playerId ? { ...p, name: newName } : p)),
    }));
  };

  const handleSetDealer = (playerId: string) => {
    const idx = game.players.findIndex((p) => p.id === playerId);
    if (idx !== -1) {
      setGame((prev) => ({ ...prev, dealerIndex: idx }));
    }
  };

  const handleStartNewGame = (
    names: string[],
    targetScore: number,
    roundPool: number,
    shouldArchive: boolean
  ) => {
    if (shouldArchive) {
      archiveGame(game);
    }
    setGame(createDefaultGame(names, targetScore, roundPool));
    setActiveTab('scoreboard');
  };

  const handlePlayAgainSamePlayers = () => {
    archiveGame(game);
    setGame(
      createDefaultGame(
        game.players.map((p) => p.name),
        game.targetScore,
        game.roundPool
      )
    );
  };

  const handleCopySummary = async () => {
    const text = buildScoreboardText(game);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRecently(true);
      window.setTimeout(() => setCopiedRecently(false), 1800);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildScoreboardCsv(game);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hazare-scores-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const topLeader = leaders[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F2] text-[#142019]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F6F2]/95 backdrop-blur-sm border-b border-[#E0E2DA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('scoreboard')}
            className="font-display text-2xl font-semibold tracking-tight text-[#142019] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hazare Scorekeeper
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#0F4C3A] border-[#0F4C3A]'
                      : 'text-[#526158] border-transparent hover:text-[#142019]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setNewGameOpen(true)}
              className="h-9 px-4 text-sm font-semibold rounded-lg bg-[#0F4C3A] text-white hover:bg-[#0A3528] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Game
            </button>
          </div>
        </div>

        {/* Compact mobile tab strip */}
        <div className="md:hidden border-t border-[#E0E2DA]/70 px-4 flex items-center gap-5 overflow-x-auto h-11">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'text-[#0F4C3A] border-[#0F4C3A]'
                    : 'text-[#526158] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {activeTab === 'scoreboard' && (
          <>
            {/* Compact Atmospheric Felt Table Banner / Victory Announcement */}
            <section
              className="relative overflow-hidden rounded-2xl border border-[#0A3528]/20 min-h-[132px] flex items-center"
              style={{ backgroundColor: '#0F4C3A' }}
            >
              {!bannerImgError && (
                <img
                  src={feltTableImg}
                  alt="Green felt card table with playing cards"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerImgError(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#0A3528]/95 via-[#0F4C3A]/85 to-[#0F4C3A]/35"
                aria-hidden="true"
              />

              <div className="relative z-10 w-full px-5 sm:px-7 py-5 flex flex-wrap items-center justify-between gap-4">
                <div className="max-w-xl">
                  {hasReachedTarget ? (
                    <>
                      <div className="flex items-center gap-2 text-[#E5C98B] text-xs font-medium mb-1">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>
                          {isTieAtTop
                            ? `Dead tie at ${winners[0].total} — play a tie-breaker deal!`
                            : `Target ${game.targetScore} reached`}
                        </span>
                      </div>
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
                        {isTieAtTop
                          ? `${winners.map((w) => w.player.name).join(' & ')} are tied!`
                          : `${winners[0].player.name} wins with ${winners[0].total} points`}
                      </h1>
                      <p className="text-sm text-white/85 mt-1">
                        Dherai Dherai Badhai Cha Hamro Paisa Jeeteko Ma.
                      </p>
                    </>
                  ) : game.rounds.length === 0 ? (
                    <>
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
                        Hazare Scorekeeper
                      </h1>
                    </>
                  ) : (
                    <>
                      <div className="text-xs text-white/75 font-mono-num mb-1">
                        Round {game.rounds.length} complete · Target {game.targetScore}
                      </div>
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
                        {leaders.length > 1
                          ? `${leaders.map((l) => l.player.name).join(' & ')} share the lead at ${topLeader.total}`
                          : `${topLeader.player.name} leads with ${topLeader.total} — ${topLeader.pointsToTarget} to win`}
                      </h1>
                      <p className="text-sm text-white/85 mt-1">
                        Aba sabai milera rokney ho!
                      </p>
                    </>
                  )}
                </div>

                {/* Right toolbar controls on banner */}
                <div className="flex items-center gap-2 shrink-0">
                  {hasReachedTarget && (
                    <button
                      type="button"
                      onClick={handlePlayAgainSamePlayers}
                      className="h-9 px-4 text-sm font-semibold rounded-lg bg-white text-[#0F4C3A] hover:bg-[#F6F6F2] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Play Again</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((s) => !s)}
                    title={soundEnabled ? 'Mute sound chimes' : 'Enable sound chimes'}
                    aria-label={soundEnabled ? 'Mute sound chimes' : 'Enable sound chimes'}
                    className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </section>

            {/* Player Standings Strip */}
            <StandingsStrip
              standings={standings}
              playerSeatOrder={game.players.map((p) => p.id)}
              dealerId={currentDealer.id}
              targetScore={game.targetScore}
              hasRounds={game.rounds.length > 0}
              onRenamePlayer={handleRenamePlayer}
              onSetDealer={handleSetDealer}
            />

            {/* Main 360 Auto-Fill Round Entry */}
            <RoundEntryPanel
              players={game.players}
              roundNumber={game.rounds.length + 1}
              dealerName={currentDealer.name}
              roundPool={game.roundPool}
              onRecordRound={handleRecordRound}
              onAutoFillTriggered={() => {
                if (soundEnabled) playAutoFillSound();
              }}
            />

            {/* Score Sheet Ledger */}
            <ScoreLedgerTable
              players={game.players}
              rounds={game.rounds}
              roundPool={game.roundPool}
              onUpdateRound={handleUpdateRound}
              onDeleteRound={handleDeleteRound}
              onUndoLastRound={handleUndoLastRound}
              onCopySummary={handleCopySummary}
              onDownloadCsv={handleDownloadCsv}
              copiedRecently={copiedRecently}
            />

            {/* Interactive Chart */}
            <ScoreChart
              players={game.players}
              rounds={game.rounds}
              targetScore={game.targetScore}
            />
          </>
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onDeleteGame={(id) => setHistory((prev) => prev.filter((g) => g.id !== id))}
            onClearHistory={() => setHistory([])}
          />
        )}

        {activeTab === 'rankings' && <HandRankingsView />}

        {activeTab === 'rules' && <RulesView />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E0E2DA] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526158]">
          <span>Hazare Scorekeeper · Scores saved locally on this device</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('rankings')}
              className="hover:text-[#142019] cursor-pointer"
            >
              Hand Rankings
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className="hover:text-[#142019] cursor-pointer"
            >
              Game Rules
            </button>
          </div>
        </div>
      </footer>

      <NewGameModal
        open={newGameOpen}
        currentNames={game.players.map((p) => p.name)}
        currentTarget={game.targetScore}
        hasActiveRounds={game.rounds.length > 0}
        onClose={() => setNewGameOpen(false)}
        onStartGame={handleStartNewGame}
      />
    </div>
  );
}
