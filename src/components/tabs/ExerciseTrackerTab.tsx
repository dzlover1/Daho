import React, { useState } from 'react';
import { 
  Activity, 
  Plus, 
  Search, 
  FileSpreadsheet, 
  Dumbbell, 
  Footprints, 
  HeartPulse, 
  Flame, 
  Timer 
} from 'lucide-react';
import { ExerciseRecord, Participant } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface ExerciseTrackerTabProps {
  exerciseRecords: ExerciseRecord[];
  participants: Participant[];
  currentWeek: number;
  onAddExerciseRecord: (record: Partial<ExerciseRecord>) => void;
}

export const ExerciseTrackerTab: React.FC<ExerciseTrackerTabProps> = ({
  exerciseRecords,
  participants,
  currentWeek,
  onAddExerciseRecord,
}) => {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('All');
  const [selectedWeek, setSelectedWeek] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newParticipantId, setNewParticipantId] = useState(participants[0]?.id || 'AM001');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newSteps, setNewSteps] = useState(9000);
  const [newMinutes, setNewMinutes] = useState(45);
  const [newWalking, setNewWalking] = useState(true);
  const [newCardio, setNewCardio] = useState(false);
  const [newStrength, setNewStrength] = useState(true);
  const [newOther, setNewOther] = useState(false);
  const [newDetails, setNewDetails] = useState('Upper body dumbbells + brisk walk');

  const calculateExercisePoints = (e: ExerciseRecord) => {
    let pts = 0;
    if (e.steps >= 10000) pts += 2;
    else if (e.steps >= 7000) pts += 1;

    if (e.minutes >= 30) pts += 2;
    else if (e.minutes > 0) pts += 1;

    if (e.strength) pts += 1; // bonus +1 for muscle preservation!
    return pts;
  };

  const filteredRecords = exerciseRecords
    .filter((e) => {
      const matchesParticipant = selectedParticipantId === 'All' || e.participantId === selectedParticipantId;
      const matchesWeek = selectedWeek === 'All' || e.weekNumber.toString() === selectedWeek;
      const p = participants.find(part => part.id === e.participantId);
      const matchesSearch = !searchQuery || 
        e.participantId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesParticipant && matchesWeek && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExerciseRecord({
      id: `ex-${Date.now()}`,
      participantId: newParticipantId,
      date: newDate,
      weekNumber: currentWeek || 4,
      steps: Number(newSteps),
      minutes: Number(newMinutes),
      walking: newWalking,
      cardio: newCardio,
      strength: newStrength,
      otherExercise: newOther,
      exerciseTypeDetails: newDetails,
    });
    setShowAddModal(false);
  };

  const handleExportCSV = () => {
    const csvData = filteredRecords.map((e) => {
      const p = participants.find(part => part.id === e.participantId);
      return {
        Date: e.date,
        Week: `Week ${e.weekNumber}`,
        ParticipantID: e.participantId,
        Name: p?.name || '',
        Steps: e.steps,
        Walking: e.walking ? 'YES' : 'NO',
        Cardio: e.cardio ? 'YES' : 'NO',
        StrengthTraining: e.strength ? 'YES' : 'NO',
        Other: e.otherExercise ? 'YES' : 'NO',
        DurationMinutes: e.minutes,
        PointsEarned: calculateExercisePoints(e),
        Details: e.exerciseTypeDetails || '',
      };
    });
    downloadSheetAsCSV(csvData, 'Amway_Exercise_Tracker');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 5 • Activity & Steps
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Exercise & Movement Tracker (Max 20 Pts/Wk)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Scoring: 10,000+ daily steps (+2 pts) • 30+ min exercise (+2 pts) • Strength training bonus (+1 pt for lean muscle growth).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Log Workout / Steps</span>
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
                <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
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
                <option key={wk} value={wk.toString()}>Week {wk}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Spreadsheet Exercise Grid */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-right">👟 Daily Steps</th>
                <th className="py-3 px-3 text-center">🚶 Walking</th>
                <th className="py-3 px-3 text-center">❤️ Cardio</th>
                <th className="py-3 px-3 text-center text-teal-700 font-bold">💪 Strength (+1 Pt)</th>
                <th className="py-3 px-3 text-center">🎯 Other</th>
                <th className="py-3 px-3 text-right">⏱️ Minutes</th>
                <th className="py-3 px-3 text-right text-amber-700 font-bold">Session Points</th>
                <th className="py-3 px-3">Workout Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-xs">
              {filteredRecords.map((e) => {
                const p = participants.find(part => part.id === e.participantId);
                const pts = calculateExercisePoints(e);

                return (
                  <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-700 font-mono">
                      <div className="font-semibold text-slate-900">{e.date}</div>
                      <div className="text-[11px] text-slate-500 font-sans">Week {e.weekNumber}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{p?.name || e.participantId}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{e.participantId}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold">
                      <span className={e.steps >= 10000 ? 'text-teal-700' : 'text-slate-700'}>
                        {e.steps.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {e.walking ? (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-[11px]">Walk</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {e.cardio ? (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-[11px]">Cardio</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {e.strength ? (
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 font-bold text-[11px]">
                          Strength (+1)
                        </span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {e.otherExercise ? (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[11px]">Active</span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">
                      {e.minutes} min
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-amber-700 text-sm">
                      +{pts} pts
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs max-w-xs truncate">
                      {e.exerciseTypeDetails || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Exercise Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                Log Exercise & Activity Session
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExercise} className="space-y-4 text-xs">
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
                  <label className="text-slate-600 font-medium block mb-1">Total Steps</label>
                  <input
                    type="number"
                    value={newSteps}
                    onChange={(e) => setNewSteps(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Workout Duration (Minutes)</label>
                  <input
                    type="number"
                    value={newMinutes}
                    onChange={(e) => setNewMinutes(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-slate-700 font-bold mb-2">Training Modes:</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newStrength}
                      onChange={(e) => setNewStrength(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">💪 Strength Training (+1 pt)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newWalking}
                      onChange={(e) => setNewWalking(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🚶 Walking / Step Session</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newCardio}
                      onChange={(e) => setNewCardio(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">❤️ Cardio / HIIT</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newOther}
                      onChange={(e) => setNewOther(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🎯 Mobility / Sport</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Workout Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Dumbbell bench press, pull-ups, 5km walk"
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                  className="w-full bg-slate-50 text-slate-800 rounded-lg p-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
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
                  Save Workout
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
