import React from 'react';
import { 
  Trophy, 
  Dumbbell, 
  Flame, 
  CalendarCheck, 
  Rocket, 
  Sparkles, 
  FileSpreadsheet, 
  Award,
  Zap,
  Bot
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ParticipantScoreSummary, AwardWinner } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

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
      case 'CalendarCheck': return <CalendarCheck className="w-5 h-5 text-indigo-400" />;
      case 'Rocket': return <Rocket className="w-5 h-5 text-purple-400" />;
      default: return <Award className="w-5 h-5 text-yellow-400" />;
    }
  };

  const handleExportCSV = () => {
    const csvData = summaries.map((s) => ({
      Rank: s.rank,
      ID: s.participantId,
      Name: s.participantName,
      InBodyImprovementPointsMax30: s.inBodyImprovementPoints,
      NutritionHabitsMax25: s.nutritionHabitPoints,
      ExercisePointsMax20: s.exercisePoints,
      WaterPointsMax10: s.waterPoints,
      DailyConsistencyMax10: s.dailyConsistencyPoints,
      WeeklyCheckInMax5: s.weeklyCheckInPoints,
      TotalWeekPoints100: s.totalWeekPoints,
      BodyComp40: s.bodyCompScore,
      Habits30: s.habitsScore,
      Exercise20: s.exerciseScore,
      Consistency10: s.consistencyScore,
      TransformationScore: s.transformationScore,
    }));
    downloadSheetAsCSV(csvData, `Amway_Challenge_Leaderboard_Week${currentWeek}`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wider">
              Tab 7 • Grand Leaderboard
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Points & 5 Special Transformation Awards</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Scored on 100 points/week + The 4-Pillar Transformation Score formula (40% Body Comp, 30% Habits, 20% Exercise, 10% Consistency).
          </p>
        </div>

        <div className="flex items-center gap-3">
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

      {/* The 5 Grand Award Winner Showcase Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            The 5 Challenge Champion Categories
          </h3>
          <span className="text-xs text-slate-500">Fair evaluation beyond raw weight loss</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {awards.map((award) => {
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

      {/* 100-Point Model Breakdown Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-teal-600" />
          100-Points Per Week Scoring Model Architecture
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-xs">
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">InBody Progress</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">30 Pts</div>
            <div className="text-[10px] text-slate-400">BF% loss & Muscle retention</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">Nutrition Habits</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">25 Pts</div>
            <div className="text-[10px] text-slate-400">Protein, Veggies, Zero sugar</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">Exercise & Steps</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">20 Pts</div>
            <div className="text-[10px] text-slate-400">10k steps & Strength bonus</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">Water Hydration</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">10 Pts</div>
            <div className="text-[10px] text-slate-400">2.5L - 3.0L daily</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">Daily Consistency</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">10 Pts</div>
            <div className="text-[10px] text-slate-400">Habit streak retention</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/80">
            <div className="text-slate-500 font-medium text-[11px]">Weekly Check-In</div>
            <div className="text-base font-bold text-teal-700 mt-0.5">5 Pts</div>
            <div className="text-[10px] text-slate-400">Sunday AM InBody Scan</div>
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
                <th className="py-3 px-3 text-right text-teal-700 font-bold">InBody (Max 30)</th>
                <th className="py-3 px-3 text-right">Nutrition (Max 25)</th>
                <th className="py-3 px-3 text-right">Exercise (Max 20)</th>
                <th className="py-3 px-3 text-right">Water (Max 10)</th>
                <th className="py-3 px-3 text-right">Consistency (Max 10)</th>
                <th className="py-3 px-3 text-right">Check-In (Max 5)</th>
                <th className="py-3 px-3 text-right text-slate-700 font-bold">Week Score (/100)</th>
                <th className="py-3 px-3 text-right text-amber-700 font-bold">Transformation Score</th>
                <th className="py-3 px-3 text-center">AI Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[13px]">
              {summaries.map((s) => {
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
                      <div className="font-bold text-slate-900">{s.participantName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{s.participantId} • {s.goal}</div>
                    </td>
                    <td className="py-3 px-3 text-right text-teal-700 font-bold">
                      {s.inBodyImprovementPoints}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {s.nutritionHabitPoints}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {s.exercisePoints}
                    </td>
                    <td className="py-3 px-3 text-right text-blue-600 font-medium">
                      {s.waterPoints}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {s.dailyConsistencyPoints}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">
                      {s.weeklyCheckInPoints}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      {s.totalWeekPoints}
                    </td>
                    <td className="py-3 px-3 text-right font-sans font-black text-amber-700 text-sm">
                      {s.transformationScore}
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
