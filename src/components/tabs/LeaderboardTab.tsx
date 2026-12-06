import React from 'react';
import { 
  Trophy, 
  Dumbbell, 
  Flame, 
  Activity, 
  Rocket, 
  Sparkles, 
  FileSpreadsheet, 
  Award,
  Bot,
  CheckCircle2,
  Users,
  Scale
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ParticipantScoreSummary, AwardWinner } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';
import { compareInBodyRank, determineAwardWinners } from '../../utils/calculations';

interface LeaderboardTabProps {
  summaries: ParticipantScoreSummary[];
  awards: AwardWinner[];
  currentWeek: number;
  onOpenAICoachWithParticipant: (participantId: string) => void;
}

export const LeaderboardTab: React.FC<LeaderboardTabProps> = ({
  summaries,
  awards,
  currentWeek,
  onOpenAICoachWithParticipant,
}) => {
  const [filterOnly8Weeks, setFilterOnly8Weeks] = React.useState<boolean>(true);

  // Filter summaries if user chooses to view only 8-week finishers
  const displayedSummaries = React.useMemo(() => {
    let list = [...summaries];
    if (filterOnly8Weeks) {
      list = list.filter((s) => s.hasCompleted8Weeks);
      list.sort(compareInBodyRank);
      list = list.map((s, idx) => ({ ...s, rank: idx + 1 }));
    }
    return list;
  }, [summaries, filterOnly8Weeks]);

  const displayedAwards = React.useMemo(() => {
    if (filterOnly8Weeks) {
      return determineAwardWinners(displayedSummaries);
    }
    return awards;
  }, [filterOnly8Weeks, displayedSummaries, awards]);

  const total8WeekFinishers = summaries.filter((s) => s.hasCompleted8Weeks).length;

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const getAwardIcon = (iconName: string) => {
    switch (iconName) {
      case 'Trophy': return <Trophy className="w-5 h-5 text-amber-400" />;
      case 'Dumbbell': return <Dumbbell className="w-5 h-5 text-emerald-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-rose-400" />;
      case 'Activity': return <Activity className="w-5 h-5 text-indigo-400" />;
      case 'Rocket': return <Rocket className="w-5 h-5 text-purple-400" />;
      default: return <Award className="w-5 h-5 text-yellow-400" />;
    }
  };

  const handleExportCSV = () => {
    const csvData = displayedSummaries.map((s) => ({
      Rank: s.rank,
      ID: s.participantId,
      Name: s.participantName,
      Qualified8Weeks: s.hasCompleted8Weeks ? 'YES' : 'NO',
      StartBF: `${s.startBodyFat}%`,
      CurrentBF: `${s.currentBodyFat}%`,
      BodyFatLossPercentMain: `${s.bodyFatLossPercent}%`,
      DeltaMuscleKg: s.deltaMuscle,
      DeltaVisceralFat: s.deltaVisceralFat,
      DeltaWeightKg: s.deltaWeight,
      StartBMI: s.startBMI,
      CurrentBMI: s.currentBMI,
      BMIStatus: s.bmiHealthyStatus,
      SupportingCriteriaScore40: s.supportingCriteriaScore,
      InBodyTotalScore100: s.inBodyTotalScore,
    }));
    downloadSheetAsCSV(csvData, `Amway_Challenge_InBody_Leaderboard_Week${currentWeek}`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wider">
              Tab 7 • Official InBody Leaderboard
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Official Winners & InBody Dial Rankings</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            All final rankings and winners are determined strictly using <strong>InBody Dial measurements</strong> — Main Criterion: <strong>Highest Body Fat Loss (%)</strong>, without including any other points.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 8-Week Completers Filter Toggle */}
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setFilterOnly8Weeks(false)}
              className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                !filterOnly8Weeks
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>All Challengers ({summaries.length})</span>
            </button>
            <button
              onClick={() => setFilterOnly8Weeks(true)}
              className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                filterOnly8Weeks
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>8-Week Finishers ({total8WeekFinishers})</span>
            </button>
          </div>

          <button
            onClick={triggerConfetti}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Celebrate Winners!</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-teal-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {filterOnly8Weeks && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Official 8-Week Finals Mode:</strong> Showing only the <strong>{total8WeekFinishers} qualified challengers</strong> who completed official InBody Dial weigh-ins from start to Week 8, ranked strictly by <strong>Highest Body Fat Loss (%)</strong>.
            </span>
          </div>
          <button
            onClick={() => setFilterOnly8Weeks(false)}
            className="text-xs text-emerald-700 underline font-semibold hover:text-emerald-900 cursor-pointer ml-3 shrink-0"
          >
            Show All Challengers
          </button>
        </div>
      )}

      {/* The 5 Grand Award Winner Showcase Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Official InBody Challenge Champions {filterOnly8Weeks ? '(8-Week Completers)' : ''}
          </h3>
          <span className="text-xs text-slate-500">
            {filterOnly8Weeks ? 'Evaluated strictly from InBody Dial measurements' : 'Fair evaluation based strictly on InBody Dial'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {displayedAwards.map((award) => {
            return (
              <div
                key={award.award}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 transition relative overflow-hidden group shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                      {getAwardIcon(award.iconName)}
                    </div>
                    <span className="text-[10px] font-mono font-medium text-slate-400">{award.participantId}</span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 tracking-tight">{award.title}</h4>
                  <div className="text-[11px] font-bold text-amber-600 mt-1">
                    {award.participantName}
                  </div>
                  <div className="mt-2 text-xs font-bold text-teal-700 bg-teal-50 p-1.5 rounded border border-teal-200 text-center font-mono">
                    {award.highlightMetric}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {award.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Guidelines & Scoring Criteria Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Scale className="w-4 h-4 text-teal-600" />
          InBody Challenge Official Guidelines & Scoring Criteria (No Other Points Included)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          <div className="bg-rose-50 rounded-lg p-3 border border-rose-200">
            <div className="text-rose-700 font-bold text-[11px] uppercase tracking-wide">🥇 Main Criterion</div>
            <div className="text-sm font-black text-slate-900 mt-0.5">Body Fat Loss (%)</div>
            <div className="text-[11px] text-slate-600 mt-1">Primary deciding factor for the winner (Start BF% → Week 8 BF%).</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
            <div className="text-teal-700 font-bold text-[11px]">🔼 Supporting • Muscle Mass</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Gain / Maintenance</div>
            <div className="text-[11px] text-slate-500 mt-1">Increases or preservation of skeletal muscle rewarded.</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
            <div className="text-amber-700 font-bold text-[11px]">🔽 Supporting • Visceral Fat</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Level Reduction</div>
            <div className="text-[11px] text-slate-500 mt-1">Reductions in visceral fat level are ideal.</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
            <div className="text-slate-700 font-bold text-[11px]">🔽 Supporting • Body Weight</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Recomposition Context</div>
            <div className="text-[11px] text-slate-500 mt-1">Evaluated alongside body fat and muscle changes.</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80">
            <div className="text-indigo-700 font-bold text-[11px]">🎯 Supporting • BMI</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Healthy Range (18.5–24.9)</div>
            <div className="text-[11px] text-slate-500 mt-1">Normalization or improvement toward healthy BMI.</div>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3 w-14 text-center">Rank</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-right">Body Fat % (Start → End)</th>
                <th className="py-3 px-3 text-right text-rose-700 font-black">BF% Loss (Main)</th>
                <th className="py-3 px-3 text-right text-teal-700 font-bold">Muscle Δ (kg)</th>
                <th className="py-3 px-3 text-center">Visceral Δ</th>
                <th className="py-3 px-3 text-right">Weight Δ (kg)</th>
                <th className="py-3 px-3 text-center">BMI (Start → End)</th>
                <th className="py-3 px-3 text-right text-slate-700 font-bold">Supporting (/40)</th>
                <th className="py-3 px-3 text-right text-amber-700 font-bold">InBody Score (/100)</th>
                <th className="py-3 px-3 text-center">AI Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[13px]">
              {displayedSummaries.map((s) => {
                const isTop3 = s.rank <= 3;
                return (
                  <tr
                    key={s.participantId}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isTop3 ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-center font-bold">
                      {s.rank === 1 ? (
                        <span className="text-amber-600">🥇 1</span>
                      ) : s.rank === 2 ? (
                        <span className="text-slate-600">🥈 2</span>
                      ) : s.rank === 3 ? (
                        <span className="text-amber-700">🥉 3</span>
                      ) : (
                        <span className="text-slate-400">{s.rank}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <div className="flex items-center gap-2">
                        <div className="font-bold text-slate-900">{s.participantName}</div>
                        {s.hasCompleted8Weeks ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-2.5 h-2.5" /> 8 Wks
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                            {s.maxWeeksCompleted || 0}/8 Wks
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{s.participantId} • {s.goal}</div>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 text-xs">
                      {s.startBodyFat}% → <strong className="text-slate-900">{s.currentBodyFat}%</strong>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className={`px-2 py-0.5 rounded text-xs font-black ${
                        s.bodyFatLossPercent > 0
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {s.bodyFatLossPercent > 0 ? `-${s.bodyFatLossPercent}%` : `+${Math.abs(s.bodyFatLossPercent)}%`}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                        s.deltaMuscle > 0
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : s.deltaMuscle >= -0.3
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {s.deltaMuscle > 0 ? `+${s.deltaMuscle}` : s.deltaMuscle} kg
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center text-xs text-slate-600">
                      {s.startVisceralFat} → <strong className="text-amber-700">{s.currentVisceralFat}</strong>
                      {' '}({s.deltaVisceralFat > 0 ? `+${s.deltaVisceralFat}` : s.deltaVisceralFat})
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700 text-xs">
                      <div>{s.startWeight}→{s.currentWeight}kg</div>
                      <div className="font-bold">({s.deltaWeight > 0 ? `+${s.deltaWeight}` : s.deltaWeight}kg)</div>
                    </td>
                    <td className="py-3 px-3 text-center text-xs">
                      <div className="text-slate-700">
                        {s.startBMI} → <strong>{s.currentBMI}</strong>
                      </div>
                      <div className="text-[10px] font-sans font-semibold text-indigo-600">{s.bmiHealthyStatus}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-700">
                      {s.supportingCriteriaScore}<span className="text-[10px] text-slate-400 font-normal">/40</span>
                    </td>
                    <td className="py-3 px-3 text-right font-sans font-black text-amber-700 text-sm">
                      {s.inBodyTotalScore}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      <button
                        onClick={() => onOpenAICoachWithParticipant(s.participantId)}
                        className="p-1 rounded-lg bg-white hover:bg-slate-100 text-teal-700 border border-slate-200 shadow-xs transition cursor-pointer"
                        title="AI Analysis"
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
