import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Search, 
  FileSpreadsheet, 
  Droplet, 
  Sparkles, 
  Check, 
  X, 
  Flame, 
  Moon, 
  Apple, 
  Activity 
} from 'lucide-react';
import { DailyHabitRecord, Participant } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface HabitTrackerTabProps {
  habitRecords: DailyHabitRecord[];
  participants: Participant[];
  currentWeek: number;
  onToggleHabit: (id: string, field: keyof DailyHabitRecord) => void;
  onAddHabitRecord: (record: Partial<DailyHabitRecord>) => void;
}

export const HabitTrackerTab: React.FC<HabitTrackerTabProps> = ({
  habitRecords,
  participants,
  currentWeek,
  onToggleHabit,
  onAddHabitRecord,
}) => {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('All');
  const [selectedWeek, setSelectedWeek] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick New Habit Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newParticipantId, setNewParticipantId] = useState(participants[0]?.id || 'AM001');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDay, setNewDay] = useState('Mon');
  const [newSteps, setNewSteps] = useState(8500);
  const [newSleepHours, setNewSleepHours] = useState(7.5);
  const [newWater, setNewWater] = useState(true);
  const [newProtein, setNewProtein] = useState(true);
  const [newVeg, setNewVeg] = useState(true);
  const [newNoSugar, setNewNoSugar] = useState(true);
  const [newExercise, setNewExercise] = useState(true);
  const [newNoLateSnack, setNewNoLateSnack] = useState(true);

  const calculateDailyScore = (h: DailyHabitRecord) => {
    let score = 0;
    if (h.waterGoalMet) score += 1.5;
    if (h.proteinGoalMet) score += 2.0;
    if (h.vegetablesFruitMet) score += 1.5;
    if (h.noSugaryDrinkMet) score += 1.5;
    if (h.exerciseMet || h.steps >= 8000) score += 2.0;
    if (h.sleepHours >= 7) score += 1.0;
    if (h.noLateSnackMet) score += 0.5;
    return Math.min(10, score).toFixed(1);
  };

  const filteredRecords = habitRecords
    .filter((h) => {
      const matchesParticipant = selectedParticipantId === 'All' || h.participantId === selectedParticipantId;
      const matchesWeek = selectedWeek === 'All' || h.weekNumber.toString() === selectedWeek;
      const p = participants.find(part => part.id === h.participantId);
      const matchesSearch = !searchQuery || 
        h.participantId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesParticipant && matchesWeek && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddHabitRecord({
      id: `h-${Date.now()}`,
      participantId: newParticipantId,
      date: newDate,
      dayOfWeek: newDay,
      weekNumber: currentWeek || 4,
      waterGoalMet: newWater,
      proteinGoalMet: newProtein,
      vegetablesFruitMet: newVeg,
      noSugaryDrinkMet: newNoSugar,
      exerciseMet: newExercise,
      steps: Number(newSteps),
      sleepHours: Number(newSleepHours),
      noLateSnackMet: newNoLateSnack,
    });
    setShowAddModal(false);
  };

  const handleExportCSV = () => {
    const csvData = filteredRecords.map((h) => {
      const p = participants.find(part => part.id === h.participantId);
      return {
        Date: h.date,
        Day: h.dayOfWeek,
        Week: `Week ${h.weekNumber}`,
        ParticipantID: h.participantId,
        Name: p?.name || '',
        WaterMet: h.waterGoalMet ? 'YES' : 'NO',
        ProteinMet: h.proteinGoalMet ? 'YES' : 'NO',
        VegFruitMet: h.vegetablesFruitMet ? 'YES' : 'NO',
        NoSugaryDrinkMet: h.noSugaryDrinkMet ? 'YES' : 'NO',
        ExerciseMet: h.exerciseMet ? 'YES' : 'NO',
        Steps: h.steps,
        SleepHours: h.sleepHours,
        NoLateSnackMet: h.noLateSnackMet ? 'YES' : 'NO',
        DailyScore: calculateDailyScore(h),
      };
    });
    downloadSheetAsCSV(csvData, 'Amway_Daily_Habit_Tracker');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 4 • Daily Habits
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Daily Habit Tracker & Micro-Points (Max 10 Pts/Day)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Points for hydration (2.5L+), protein goal (Nutrilite/Wholefood), veggies/fruit, zero sugar drinks, 30+ min exercise, steps, and 7h+ sleep.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Log Daily Habits</span>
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

      {/* Filter and Control Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search participant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Participant Filter */}
          <div className="flex items-center gap-1 bg-white rounded-lg px-2 py-1 border border-slate-200 text-xs text-slate-700 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400">Participant:</span>
            <select
              value={selectedParticipantId}
              onChange={(e) => setSelectedParticipantId(e.target.value)}
              className="bg-slate-50 text-slate-800 font-medium rounded px-2 py-0.5 border border-slate-200 focus:outline-none cursor-pointer text-xs"
            >
              <option value="All">All Participants</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} - {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Week Filter */}
          <div className="flex items-center gap-1 bg-white rounded-lg px-2 py-1 border border-slate-200 text-xs text-slate-700 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400">Week:</span>
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="bg-slate-50 text-slate-800 font-medium rounded px-2 py-0.5 border border-slate-200 focus:outline-none cursor-pointer text-xs"
            >
              <option value="All">All Weeks</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((wk) => (
                <option key={wk} value={wk.toString()}>
                  Week {wk}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Spreadsheet Habit Grid */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3">Date / Day</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-center">💧 Water (2.5L+)</th>
                <th className="py-3 px-3 text-center">🥩 Protein Goal</th>
                <th className="py-3 px-3 text-center">🥦 Veg & Fruits</th>
                <th className="py-3 px-3 text-center">🚫 No Sugar Drinks</th>
                <th className="py-3 px-3 text-center">🏃 Exercise (30m+)</th>
                <th className="py-3 px-3 text-right">👟 Steps</th>
                <th className="py-3 px-3 text-center">😴 Sleep (7h+)</th>
                <th className="py-3 px-3 text-center">🌙 No Late Snack</th>
                <th className="py-3 px-3 text-right text-teal-700 font-bold">Daily Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-xs">
              {filteredRecords.map((h) => {
                const p = participants.find(part => part.id === h.participantId);
                const score = calculateDailyScore(h);

                return (
                  <tr key={h.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-700 font-mono">
                      <div className="font-semibold text-slate-900">{h.date}</div>
                      <div className="text-[11px] text-slate-500 font-sans font-medium">{h.dayOfWeek} (Wk {h.weekNumber})</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{p?.name || h.participantId}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{h.participantId}</div>
                    </td>

                    {/* Water toggle */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'waterGoalMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.waterGoalMet
                            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                        title="Click to toggle Water (2.5L+)"
                      >
                        {h.waterGoalMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Protein toggle */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'proteinGoalMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.proteinGoalMet
                            ? 'bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                        title="Click to toggle Protein Target"
                      >
                        {h.proteinGoalMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Veg & Fruit toggle */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'vegetablesFruitMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.vegetablesFruitMet
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {h.vegetablesFruitMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* No Sugar Drink toggle */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'noSugaryDrinkMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.noSugaryDrinkMet
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {h.noSugaryDrinkMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Exercise toggle */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'exerciseMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.exerciseMet
                            ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {h.exerciseMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Steps */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">
                      <span className={h.steps >= 10000 ? 'text-teal-700' : 'text-slate-700'}>
                        {h.steps.toLocaleString()}
                      </span>
                    </td>

                    {/* Sleep */}
                    <td className="py-3 px-3 text-center font-mono text-slate-700">
                      <span className={h.sleepHours >= 7 ? 'text-indigo-700 font-bold' : 'text-slate-500'}>
                        {h.sleepHours} hrs
                      </span>
                    </td>

                    {/* No Late Snack */}
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onToggleHabit(h.id, 'noLateSnackMet')}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition cursor-pointer ${
                          h.noLateSnackMet
                            ? 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {h.noLateSnackMet ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>

                    {/* Daily Score */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-teal-700 text-sm">
                      {score}<span className="text-[10px] text-slate-400 font-normal">/10</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Habit Entry Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-teal-600" />
                Log Daily Habits
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateHabit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Participant</label>
                  <select
                    value={newParticipantId}
                    onChange={(e) => setNewParticipantId(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    {participants.map((p) => (
                      <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Daily Steps</label>
                  <input
                    type="number"
                    value={newSteps}
                    onChange={(e) => setNewSteps(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Sleep Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newSleepHours}
                    onChange={(e) => setNewSleepHours(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-slate-700 font-bold mb-2">Check Completed Habits:</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newWater}
                      onChange={(e) => setNewWater(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">💧 Water (2.5L+)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newProtein}
                      onChange={(e) => setNewProtein(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🥩 Protein Goal</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newVeg}
                      onChange={(e) => setNewVeg(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🥦 Veg & Fruits (3+)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newNoSugar}
                      onChange={(e) => setNewNoSugar(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🚫 Zero Sugar Drinks</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newExercise}
                      onChange={(e) => setNewExercise(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🏃 Exercise (30m+)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newNoLateSnack}
                      onChange={(e) => setNewNoLateSnack(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🌙 No Late Snack</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-200 rounded-lg cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Save Habit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
