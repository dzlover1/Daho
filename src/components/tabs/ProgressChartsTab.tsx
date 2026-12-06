import React, { useState } from 'react';
import { 
  LineChart as LineChartIcon, 
  Scale, 
  Flame, 
  Dumbbell, 
  TrendingDown, 
  TrendingUp, 
  Bot, 
  CheckCircle,
  Sparkles 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import { InBodyRecord, Participant, ParticipantScoreSummary } from '../../types';

interface ProgressChartsTabProps {
  participants: Participant[];
  inBodyRecords: InBodyRecord[];
  summaries: ParticipantScoreSummary[];
  currentWeek: number;
  onOpenAICoachWithParticipant: (participantId: string) => void;
}

export const ProgressChartsTab: React.FC<ProgressChartsTabProps> = ({
  participants,
  inBodyRecords,
  summaries,
  currentWeek,
  onOpenAICoachWithParticipant,
}) => {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>(
    participants[0]?.id || 'AM001'
  );

  const selectedParticipant = participants.find((p) => p.id === selectedParticipantId) || participants[0];
  const participantSummary = summaries.find((s) => s.participantId === selectedParticipantId);

  // Collect records for the selected participant sorted by week
  const pRecords = inBodyRecords
    .filter((r) => r.participantId === selectedParticipantId)
    .sort((a, b) => a.week - b.week);

  // Prepare chart data (W0 to W8)
  const chartData = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((wk) => {
    const record = pRecords.find((r) => r.week === wk);
    return {
      weekName: wk === 0 ? 'Day 0' : `Wk ${wk}`,
      week: wk,
      weight: record ? record.weight : null,
      bodyFatPercent: record ? record.bodyFatPercent : null,
      muscleMass: record ? record.muscleMass : null,
      visceralFat: record ? record.visceralFat : null,
      fatMass: record ? (record.bodyFatMass || Number(((record.weight * record.bodyFatPercent) / 100).toFixed(1))) : null,
      inBodyScore: record ? record.inBodyScore : null,
    };
  });

  // Filter only existing data points for current range
  const activeChartData = chartData.filter(d => d.weight !== null);

  return (
    <div className="space-y-6">
      {/* Header & Participant Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 8 • Visual Analytics
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">InBody Dial 8-Week Body Composition Progress Charts</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tracking the 4 Core InBody Metrics: Body Weight, Body Fat %, Skeletal Muscle Mass, and Visceral Fat Level.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-1.5 border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400">Challenger:</span>
            <select
              value={selectedParticipantId}
              onChange={(e) => setSelectedParticipantId(e.target.value)}
              className="bg-slate-50 text-xs font-bold text-teal-700 rounded-md px-2.5 py-1 border border-slate-200 focus:outline-none cursor-pointer"
            >
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} - {p.name} ({p.goal})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onOpenAICoachWithParticipant(selectedParticipantId)}
            className="px-3.5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Bot className="w-4 h-4 text-slate-950" />
            <span>AI Coach Review</span>
          </button>
        </div>
      </div>

      {/* Selected Challenger Before vs Current Delta Card */}
      {selectedParticipant && participantSummary && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{selectedParticipant.name}</h3>
                <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  {selectedParticipant.id}
                </span>
                <span className="text-xs text-slate-500">
                  {selectedParticipant.gender}, {selectedParticipant.age}y, {selectedParticipant.height}cm
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Goal: <strong className="text-amber-700 font-semibold">{selectedParticipant.goal}</strong> • Rank: <strong className="text-slate-900 font-bold">#{participantSummary.rank}</strong> of {participants.length}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">BF% Loss (Main) / InBody Score</div>
                <div className="text-xl font-black text-amber-700">
                  {participantSummary.bodyFatLossPercent > 0 ? `-${participantSummary.bodyFatLossPercent}%` : `+${Math.abs(participantSummary.bodyFatLossPercent)}%`}
                  <span className="text-xs font-bold text-slate-500 ml-2">({participantSummary.inBodyTotalScore}/100)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium flex items-center justify-center gap-1">
                <Scale className="w-3.5 h-3.5 text-slate-400" /> Body Weight
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {participantSummary.startWeight} → {participantSummary.currentWeight} kg
              </div>
              <div className="text-xs font-bold text-teal-700 mt-0.5">
                {participantSummary.deltaWeight > 0 ? `+${participantSummary.deltaWeight}` : participantSummary.deltaWeight} kg
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium flex items-center justify-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-500" /> Body Fat %
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {participantSummary.startBodyFat}% → {participantSummary.currentBodyFat}%
              </div>
              <div className="text-xs font-bold text-rose-600 mt-0.5">
                {participantSummary.deltaBodyFat > 0 ? `+${participantSummary.deltaBodyFat}%` : `${participantSummary.deltaBodyFat}%`}
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium flex items-center justify-center gap-1">
                <Dumbbell className="w-3.5 h-3.5 text-teal-600" /> Muscle Mass (SMM)
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {participantSummary.startMuscle} → {participantSummary.currentMuscle} kg
              </div>
              <div className="text-xs font-bold text-teal-700 mt-0.5">
                {participantSummary.deltaMuscle > 0 ? `+${participantSummary.deltaMuscle}` : participantSummary.deltaMuscle} kg
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium flex items-center justify-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-amber-600" /> Visceral Fat
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                Lvl {participantSummary.startVisceralFat} → Lvl {participantSummary.currentVisceralFat}
              </div>
              <div className="text-xs font-bold text-amber-700 mt-0.5">
                {participantSummary.deltaVisceralFat > 0 ? `+${participantSummary.deltaVisceralFat}` : participantSummary.deltaVisceralFat} lvl
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 Interactive InBody Recharts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Body Weight (kg) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-teal-600" />
                Chart 1: Body Weight Progression (kg)
              </h4>
              <p className="text-xs text-slate-500">Day 0 Baseline to Week {currentWeek}</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="weekName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value} kg`, 'Body Weight']}
                />
                <Area type="monotone" dataKey="weight" stroke="#0d9488" strokeWidth={2.5} fillOpacity={1} fill="url(#weightGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Body Fat % */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-500" />
                Chart 2: Body Fat % Reduction Curve
              </h4>
              <p className="text-xs text-slate-500">Pure adipose tissue loss trajectory</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="bfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="weekName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value}%`, 'Body Fat %']}
                />
                <Area type="monotone" dataKey="bodyFatPercent" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#bfGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Skeletal Muscle Mass (SMM kg) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-teal-600" />
                Chart 3: Skeletal Muscle Mass (SMM kg)
              </h4>
              <p className="text-xs text-slate-500">Lean tissue retention & hypertrophy</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activeChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="weekName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 0.5', 'dataMax + 0.5']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`${value} kg`, 'Skeletal Muscle']}
                />
                <Line type="monotone" dataKey="muscleMass" stroke="#0d9488" strokeWidth={3} dot={{ r: 4, fill: '#0d9488' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Visceral Fat Level */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-amber-600" />
                Chart 4: Visceral Fat Level (1–20)
              </h4>
              <p className="text-xs text-slate-500">Internal organ fat mobilization indicator</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activeChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="weekName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 15]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`Level ${value}`, 'Visceral Fat']}
                />
                <Line type="monotone" dataKey="visceralFat" stroke="#d97706" strokeWidth={3} dot={{ r: 4, fill: '#d97706' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
