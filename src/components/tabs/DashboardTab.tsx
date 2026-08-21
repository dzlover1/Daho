import React, { useState } from 'react';
import { 
  Trophy, 
  Flame, 
  Dumbbell, 
  TrendingDown, 
  TrendingUp, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  ArrowUpRight, 
  Sparkles,
  Award,
  CheckCircle2,
  Calendar,
  Zap,
  Bot
} from 'lucide-react';
import { 
  ParticipantScoreSummary, 
  AwardWinner, 
  ChallengeGoal 
} from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface DashboardTabProps {
  summaries: ParticipantScoreSummary[];
  awards: AwardWinner[];
  currentWeek: number;
  onOpenCheckIn: () => void;
  onOpenAICoachWithParticipant: (participantId: string) => void;
  onExportAllExcel: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  summaries,
  awards,
  currentWeek,
  onOpenCheckIn,
  onOpenAICoachWithParticipant,
  onExportAllExcel,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'transformationScore' | 'deltaBodyFat' | 'deltaMuscle' | 'totalWeekPoints'>('transformationScore');

  // Aggregated KPIs
  const totalParticipants = summaries.length;
  const avgFatLoss = summaries.length > 0
    ? (summaries.reduce((acc, s) => acc + s.deltaBodyFat, 0) / totalParticipants).toFixed(1)
    : '0.0';
  const avgMuscleChange = summaries.length > 0
    ? (summaries.reduce((acc, s) => acc + s.deltaMuscle, 0) / totalParticipants).toFixed(1)
    : '0.0';
  const avgVisceralChange = summaries.length > 0
    ? (summaries.reduce((acc, s) => acc + s.deltaVisceralFat, 0) / totalParticipants).toFixed(1)
    : '0.0';
  const avgConsistency = summaries.length > 0
    ? Math.round(summaries.reduce((acc, s) => acc + s.consistencyRate, 0) / totalParticipants)
    : 100;

  // Filter and sort
  const filteredSummaries = summaries
    .filter((s) => {
      const matchesSearch = s.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.participantId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGoal = selectedGoal === 'All' || s.goal === selectedGoal;
      return matchesSearch && matchesGoal;
    })
    .sort((a, b) => {
      if (sortBy === 'transformationScore') return b.transformationScore - a.transformationScore;
      if (sortBy === 'deltaBodyFat') return a.deltaBodyFat - b.deltaBodyFat; // biggest reduction first
      if (sortBy === 'deltaMuscle') return b.deltaMuscle - a.deltaMuscle; // biggest gain first
      if (sortBy === 'totalWeekPoints') return b.totalWeekPoints - a.totalWeekPoints;
      return 0;
    });

  const handleExportCSV = () => {
    const csvData = filteredSummaries.map((s) => ({
      Rank: s.rank,
      ID: s.participantId,
      Name: s.participantName,
      Goal: s.goal,
      StartWeight: s.startWeight,
      CurrentWeight: s.currentWeight,
      DeltaWeight: s.deltaWeight,
      StartBF: `${s.startBodyFat}%`,
      CurrentBF: `${s.currentBodyFat}%`,
      DeltaBF: `${s.deltaBodyFat}%`,
      StartMuscle: s.startMuscle,
      CurrentMuscle: s.currentMuscle,
      DeltaMuscle: s.deltaMuscle,
      StartVisceral: s.startVisceralFat,
      CurrentVisceral: s.currentVisceralFat,
      DeltaVisceral: s.deltaVisceralFat,
      WeekScore: s.totalWeekPoints,
      TransformationScore: s.transformationScore,
      Consistency: `${s.consistencyRate}%`,
    }));
    downloadSheetAsCSV(csvData, `Amway_Challenge_Dashboard_Week${currentWeek}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner / Protocol Spotlight */}
      <div className="bg-teal-900 rounded-xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest px-2 py-0.5 bg-teal-950/60 rounded border border-teal-700/50 flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-teal-400" />
              InBody Dial 8-Week Protocol
            </span>
            <span className="text-xs text-teal-200/80 font-medium">Phase: Week {currentWeek} of 8</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Leader's Control Center & Transformation Matrix
          </h2>
          <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
            Evaluated on true body recomposition across <strong>4 Pillars</strong>: Body Composition (40%), Daily Habits (30%), Exercise (20%), and Weekly Consistency (10%).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={onOpenCheckIn}
            className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold shadow-sm flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-slate-950" />
            <span>Weekly Check-In</span>
          </button>
          <button
            onClick={onExportAllExcel}
            className="px-4 py-2.5 bg-teal-800 hover:bg-teal-700 text-teal-100 border border-teal-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-teal-300" />
            <span>Export 8-Tab Workbook</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <span>Participants</span>
            <span className="text-sm">👥</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{totalParticipants}</div>
          <div className="text-[10px] text-teal-600 mt-1 font-bold">100% active challengers</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <span>Avg Body Fat Δ</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2">
            {Number(avgFatLoss) > 0 ? `+${avgFatLoss}` : avgFatLoss}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-medium">Shedding pure adiposity</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <span>Avg Muscle Δ</span>
            <Dumbbell className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-teal-700 mt-2">
            {Number(avgMuscleChange) > 0 ? `+${avgMuscleChange}` : avgMuscleChange} kg
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-medium">Skeletal muscle preserved</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <span>Avg Visceral Δ</span>
            <TrendingDown className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-2">
            {Number(avgVisceralChange) > 0 ? `+${avgVisceralChange}` : avgVisceralChange} lvl
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-medium">Core metabolic health</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            <span>Check-In Rate</span>
            <Calendar className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-indigo-600 mt-2">{avgConsistency}%</div>
          <div className="text-[10px] text-slate-500 mt-1 font-medium">Sunday AM InBody scans</div>
        </div>
      </div>

      {/* Top 3 Transformation Leaders Podium */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-teal-500 rounded-full" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Transformation Leaders Podium (Week {currentWeek})
            </h3>
          </div>
          <span className="text-[10px] text-slate-500 uppercase font-semibold">
            Formula: 40% Body Comp + 30% Habits + 20% Exercise + 10% Consistency
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {summaries.slice(0, 3).map((leader, idx) => {
            const medal = idx === 0 ? '🥇 1st Place' : idx === 1 ? '🥈 2nd Place' : '🥉 3rd Place';
            const cardBg = idx === 0 
              ? 'border-teal-500 bg-teal-50/40 shadow-sm' 
              : 'border-slate-200 bg-slate-50/70';

            return (
              <div key={leader.participantId} className={`rounded-xl p-4 border ${cardBg} flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-800 border border-slate-200 shadow-xs">
                      {medal}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 font-semibold">{leader.participantId}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{leader.participantName}</h4>
                      <p className="text-xs text-slate-500 font-medium">{leader.goal}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-black text-teal-700">{leader.transformationScore}</div>
                      <div className="text-[9px] uppercase font-bold text-slate-400">Score</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white rounded-lg p-1.5 border border-slate-200 shadow-xs">
                    <div className="text-[9px] text-slate-400 uppercase font-bold">Δ Body Fat</div>
                    <div className="text-xs font-bold text-rose-600">{leader.deltaBodyFat}%</div>
                  </div>
                  <div className="bg-white rounded-lg p-1.5 border border-slate-200 shadow-xs">
                    <div className="text-[9px] text-slate-400 uppercase font-bold">Δ Muscle</div>
                    <div className="text-xs font-bold text-teal-700">
                      {leader.deltaMuscle > 0 ? `+${leader.deltaMuscle}` : leader.deltaMuscle}kg
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-1.5 border border-slate-200 shadow-xs">
                    <div className="text-[9px] text-slate-400 uppercase font-bold">Week Pts</div>
                    <div className="text-xs font-bold text-slate-800">{leader.totalWeekPoints}/100</div>
                  </div>
                </div>

                <div className="mt-3">
                  <button
                    onClick={() => onOpenAICoachWithParticipant(leader.participantId)}
                    className="w-full py-1.5 bg-white hover:bg-slate-100 text-teal-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                  >
                    <Bot className="w-3.5 h-3.5 text-teal-600" />
                    <span>InBody Coach Insights</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Spreadsheet Matrix Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {/* Table Controls */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search participant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-white text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 w-48 shadow-xs"
              />
            </div>

            {/* Goal Filter */}
            <div className="flex items-center gap-1 bg-white rounded-lg p-0.5 border border-slate-200 shadow-xs">
              {['All', 'Fat Loss', 'Muscle Gain', 'Body Recomposition'].map((goal) => (
                <button
                  key={goal}
                  onClick={() => setSelectedGoal(goal)}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition cursor-pointer ${
                    selectedGoal === goal
                      ? 'bg-teal-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-slate-200 text-xs text-slate-700 shadow-xs">
              <span className="text-[10px] text-slate-400 uppercase font-bold px-1">Sort:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-slate-50 text-slate-800 font-medium rounded px-2 py-0.5 border border-slate-200 focus:outline-none cursor-pointer text-xs"
              >
                <option value="transformationScore">Transformation Score</option>
                <option value="deltaBodyFat">Body Fat % Reduction</option>
                <option value="deltaMuscle">Skeletal Muscle Gain</option>
                <option value="totalWeekPoints">100-Point Weekly Score</option>
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
              title="Download this table as CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* The Spreadsheet Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3 w-14 text-center">Rank</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-right">Start Wt</th>
                <th className="py-3 px-3 text-right">Curr Wt</th>
                <th className="py-3 px-3 text-right text-slate-900">Δ Weight</th>
                <th className="py-3 px-3 text-right">Start BF%</th>
                <th className="py-3 px-3 text-right">Curr BF%</th>
                <th className="py-3 px-3 text-right text-rose-600 font-bold">Δ BF%</th>
                <th className="py-3 px-3 text-right">Start SMM</th>
                <th className="py-3 px-3 text-right">Curr SMM</th>
                <th className="py-3 px-3 text-right text-teal-700 font-bold">Δ Muscle</th>
                <th className="py-3 px-3 text-center">Visceral Δ</th>
                <th className="py-3 px-3 text-right text-slate-700">Week Pts</th>
                <th className="py-3 px-3 text-right text-teal-800 font-black">Transf. Score</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[13px]">
              {filteredSummaries.map((row) => {
                const isTop3 = row.rank <= 3;
                return (
                  <tr
                    key={row.participantId}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isTop3 ? 'bg-teal-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-center font-bold">
                      {row.rank === 1 ? (
                        <span className="text-amber-500 font-black">🥇 1</span>
                      ) : row.rank === 2 ? (
                        <span className="text-slate-500 font-black">🥈 2</span>
                      ) : row.rank === 3 ? (
                        <span className="text-amber-700 font-black">🥉 3</span>
                      ) : (
                        <span className="text-slate-400">{row.rank}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <div className="font-bold text-slate-900">{row.participantName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 font-mono">
                        <span>{row.participantId}</span>
                        <span>•</span>
                        <span className="text-teal-700 font-medium">{row.goal}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500">{row.startWeight}kg</td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">{row.currentWeight}kg</td>
                    <td className="py-3 px-3 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${
                        row.deltaWeight < 0 
                          ? 'bg-teal-50 text-teal-700 border border-teal-200/60' 
                          : row.deltaWeight > 0 && row.goal === 'Muscle Gain'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200/60'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {row.deltaWeight > 0 ? `+${row.deltaWeight}` : row.deltaWeight} kg
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500">{row.startBodyFat}%</td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">{row.currentBodyFat}%</td>
                    <td className="py-3 px-3 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                        row.deltaBodyFat < 0 
                          ? 'bg-rose-50 text-rose-700 border border-rose-200/60' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {row.deltaBodyFat > 0 ? `+${row.deltaBodyFat}%` : `${row.deltaBodyFat}%`}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500">{row.startMuscle}kg</td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">{row.currentMuscle}kg</td>
                    <td className="py-3 px-3 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                        row.deltaMuscle > 0 
                          ? 'bg-teal-50 text-teal-700 border border-teal-200/60' 
                          : row.deltaMuscle >= -0.2
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {row.deltaMuscle > 0 ? `+${row.deltaMuscle}` : row.deltaMuscle} kg
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-slate-600 text-xs">
                        {row.startVisceralFat} → <strong className="text-amber-700">{row.currentVisceralFat}</strong>
                        {' '}({row.deltaVisceralFat > 0 ? `+${row.deltaVisceralFat}` : row.deltaVisceralFat})
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-800 font-semibold">
                      {row.totalWeekPoints}<span className="text-[10px] text-slate-400 font-normal">/100</span>
                    </td>
                    <td className="py-3 px-3 text-right font-sans font-black text-teal-800 text-sm">
                      {row.transformationScore}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <button
                        onClick={() => onOpenAICoachWithParticipant(row.participantId)}
                        className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-teal-700 border border-slate-200 transition cursor-pointer shadow-xs"
                        title="Analyze InBody results with AI Coach"
                      >
                        <Bot className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
