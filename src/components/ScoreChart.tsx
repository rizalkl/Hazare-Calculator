import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import type { Player, RoundRecord } from '../types';

interface ScoreChartProps {
  players: Player[];
  rounds: RoundRecord[];
  targetScore: number;
}

export const ScoreChart: React.FC<ScoreChartProps> = ({ players, rounds, targetScore }) => {
  const [mode, setMode] = useState<'race' | 'totals'>('race');

  const raceData = useMemo(() => {
    const running: Record<string, number> = {};
    players.forEach((p) => {
      running[p.id] = 0;
    });

    const startPoint: Record<string, string | number> = { label: 'Start' };
    players.forEach((p) => {
      startPoint[p.id] = 0;
    });

    const points = [startPoint];
    for (const r of rounds) {
      const point: Record<string, string | number> = { label: `R${r.roundNumber}` };
      players.forEach((p) => {
        running[p.id] += r.scores[p.id] ?? 0;
        point[p.id] = running[p.id];
      });
      points.push(point);
    }
    return points;
  }, [players, rounds]);

  const barData = useMemo(() => {
    return players.map((p) => ({
      name: p.name,
      total: rounds.reduce((sum, r) => sum + (r.scores[p.id] ?? 0), 0),
      color: p.color,
    }));
  }, [players, rounds]);

  const maxScore = Math.max(
    targetScore,
    ...barData.map((d) => d.total)
  );

  if (rounds.length === 0) return null;

  return (
    <section className="bg-white border border-[#E0E2DA] rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#142019]">Score Progression</h3>
          <p className="text-xs text-[#526158] mt-0.5">
            {mode === 'race'
              ? `Cumulative race toward ${targetScore} points across ${rounds.length} round${rounds.length === 1 ? '' : 's'}.`
              : 'Current cumulative total per player.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('race')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'race'
                ? 'bg-white text-[#142019] shadow-sm'
                : 'text-[#526158] hover:text-[#142019]'
            }`}
          >
            Race to {targetScore}
          </button>
          <button
            type="button"
            onClick={() => setMode('totals')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'totals'
                ? 'bg-white text-[#142019] shadow-sm'
                : 'text-[#526158] hover:text-[#142019]'
            }`}
          >
            Totals
          </button>
        </div>
      </div>

      {/* Color Legend for Race Chart */}
      {mode === 'race' && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-xs text-[#526158]">
          {players.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-0.5 rounded-full"
                style={{ backgroundColor: p.color }}
                aria-hidden="true"
              />
              <span className="font-medium text-[#142019]">{p.name}</span>
            </span>
          ))}
        </div>
      )}

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'race' ? (
            <LineChart data={raceData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EAE3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#526158', fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#E0E2DA' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, Math.ceil(maxScore / 100) * 100]}
                tick={{ fontSize: 12, fill: '#526158', fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E0E2DA',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono, monospace',
                  boxShadow: '0 4px 12px rgba(20,32,25,0.08)',
                }}
              />
              <ReferenceLine
                y={targetScore}
                stroke="#0F4C3A"
                strokeDasharray="5 5"
                strokeOpacity={0.55}
                label={{
                  value: `Goal ${targetScore}`,
                  position: 'insideTopRight',
                  fill: '#0F4C3A',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              />
              {players.map((p) => (
                <Line
                  key={p.id}
                  type="monotone"
                  dataKey={p.id}
                  name={p.name}
                  stroke={p.color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 1.5, fill: '#FFFFFF' }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={barData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EAE3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#142019', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                axisLine={{ stroke: '#E0E2DA' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, Math.ceil(maxScore / 100) * 100]}
                tick={{ fontSize: 12, fill: '#526158', fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#F6F6F2' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E0E2DA',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono, monospace',
                  boxShadow: '0 4px 12px rgba(20,32,25,0.08)',
                }}
              />
              <ReferenceLine
                y={targetScore}
                stroke="#0F4C3A"
                strokeDasharray="5 5"
                strokeOpacity={0.55}
              />
              <Bar dataKey="total" name="Total Score" radius={[6, 6, 0, 0]} maxBarSize={72}>
                {barData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
};
