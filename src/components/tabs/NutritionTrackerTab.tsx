import React, { useState } from 'react';
import { 
  Apple, 
  Plus, 
  Search, 
  FileSpreadsheet, 
  Sparkles, 
  Droplet, 
  Check, 
  X, 
  BookOpen, 
  ShieldCheck, 
  Flame,
  Award
} from 'lucide-react';
import { NutritionRecord, Participant } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface NutritionTrackerTabProps {
  nutritionRecords: NutritionRecord[];
  participants: Participant[];
  currentWeek: number;
  onAddNutritionRecord: (record: Partial<NutritionRecord>) => void;
}

export const NutritionTrackerTab: React.FC<NutritionTrackerTabProps> = ({
  nutritionRecords,
  participants,
  currentWeek,
  onAddNutritionRecord,
}) => {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('All');
  const [selectedWeek, setSelectedWeek] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newParticipantId, setNewParticipantId] = useState(participants[0]?.id || 'AM001');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newProtein, setNewProtein] = useState(true);
  const [newVegFruit, setNewVegFruit] = useState(true);
  const [newWater, setNewWater] = useState(true);
  const [newNoSugar, setNewNoSugar] = useState(true);
  const [newNoLateSnack, setNewNoLateSnack] = useState(true);
  const [newNutriliteLogged, setNewNutriliteLogged] = useState(true);
  const [newNotes, setNewNotes] = useState('BodyKey shake + 2 scoops Nutrilite Plant Protein');

  const calculateNutritionScore = (n: NutritionRecord) => {
    let score = 0;
    if (n.proteinGoal) score += 6;
    if (n.vegetablesFruit) score += 5;
    if (n.waterGoal) score += 5;
    if (n.noSugaryDrinks) score += 5;
    if (n.noLateSnack) score += 4;
    return score; // /25 pts scale
  };

  const filteredRecords = nutritionRecords
    .filter((n) => {
      const matchesParticipant = selectedParticipantId === 'All' || n.participantId === selectedParticipantId;
      const matchesWeek = selectedWeek === 'All' || n.weekNumber.toString() === selectedWeek;
      const p = participants.find(part => part.id === n.participantId);
      const matchesSearch = !searchQuery || 
        n.participantId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesParticipant && matchesWeek && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleCreateNutrition = (e: React.FormEvent) => {
    e.preventDefault();
    onAddNutritionRecord({
      id: `nut-${Date.now()}`,
      participantId: newParticipantId,
      date: newDate,
      weekNumber: currentWeek || 4,
      proteinGoal: newProtein,
      vegetablesFruit: newVegFruit,
      waterGoal: newWater,
      noSugaryDrinks: newNoSugar,
      noLateSnack: newNoLateSnack,
      nutriliteBodyKeyLogged: newNutriliteLogged,
      notes: newNotes,
    });
    setShowAddModal(false);
  };

  const handleExportCSV = () => {
    const csvData = filteredRecords.map((n) => {
      const p = participants.find(part => part.id === n.participantId);
      return {
        Date: n.date,
        Week: `Week ${n.weekNumber}`,
        ParticipantID: n.participantId,
        Name: p?.name || '',
        ProteinGoalMet: n.proteinGoal ? 'YES' : 'NO',
        VegFruitGoalMet: n.vegetablesFruit ? 'YES' : 'NO',
        WaterGoalMet: n.waterGoal ? 'YES' : 'NO',
        NoSugaryDrinks: n.noSugaryDrinks ? 'YES' : 'NO',
        NoLateSnack: n.noLateSnack ? 'YES' : 'NO',
        NutriliteBodyKeyUsed: n.nutriliteBodyKeyLogged ? 'YES' : 'NO',
        NutritionScore25: calculateNutritionScore(n),
        Notes: n.notes || '',
      };
    });
    downloadSheetAsCSV(csvData, 'Amway_Nutrition_Tracker');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 6 • Nutrition & Fuel
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Practical Nutrition & Nutrilite/BodyKey Tracker (Max 25 Pts/Wk)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Focusing on sustainable habits without rigid calorie obsessions: High protein, colorful vegetables, zero liquid sugars, and overnight fasting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Log Nutrition Day</span>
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

      {/* Nutrilite & BodyKey Lifestyle Education Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700 font-bold border border-teal-100">
              🥩 1.6g/kg
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Muscle-Preserving Protein</h4>
              <p className="text-[11px] text-slate-500">Nutrilite All Plant Protein</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Consuming adequate protein (1.6g to 2.0g per kg body weight) preserves Skeletal Muscle Mass (SMM) during calorie deficits, preventing metabolic slow-downs.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-100">
              🥤 BodyKey
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Smart Meal Replacement</h4>
              <p className="text-[11px] text-slate-500">Balanced Macronutrients</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            BodyKey meal replacements deliver 22 essential vitamins, minerals, quality protein, and dietary fiber to keep you full and satisfied while dropping body fat %.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700 font-bold border border-amber-100">
              🌙 Fasting
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">No Late Night Snacking</h4>
              <p className="text-[11px] text-slate-500">Visceral Fat Mobilization</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Closing the kitchen 3 hours before sleep prevents nocturnal insulin spikes, directly assisting in lowering dangerous InBody Visceral Fat levels.
          </p>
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

      {/* Spreadsheet Nutrition Grid */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-center">🥩 Protein Goal (6 pts)</th>
                <th className="py-3 px-3 text-center">🥦 Veg & Fruits (5 pts)</th>
                <th className="py-3 px-3 text-center">💧 Water 2.5L+ (5 pts)</th>
                <th className="py-3 px-3 text-center">🚫 Zero Sugar (5 pts)</th>
                <th className="py-3 px-3 text-center">🌙 No Late Snack (4 pts)</th>
                <th className="py-3 px-3 text-center">🌿 Nutrilite / BodyKey</th>
                <th className="py-3 px-3 text-right text-teal-700 font-bold">Nutrition Score</th>
                <th className="py-3 px-3">Meal Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-xs">
              {filteredRecords.map((n) => {
                const p = participants.find(part => part.id === n.participantId);
                const score = calculateNutritionScore(n);

                return (
                  <tr key={n.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-700 font-mono">
                      <div className="font-semibold text-slate-900">{n.date}</div>
                      <div className="text-[11px] text-slate-500">Week {n.weekNumber}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{p?.name || n.participantId}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{n.participantId}</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.proteinGoal ? (
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 font-bold text-xs">✅ +6</span>
                      ) : <span className="text-slate-400">❌ 0</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.vegetablesFruit ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs">✅ +5</span>
                      ) : <span className="text-slate-400">❌ 0</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.waterGoal ? (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold text-xs">✅ +5</span>
                      ) : <span className="text-slate-400">❌ 0</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.noSugaryDrinks ? (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs">✅ +5</span>
                      ) : <span className="text-slate-400">❌ 0</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.noLateSnack ? (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-bold text-xs">✅ +4</span>
                      ) : <span className="text-slate-400">❌ 0</span>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {n.nutriliteBodyKeyLogged ? (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold text-[11px] border border-amber-200">
                          🌿 Logged
                        </span>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-teal-700 text-sm">
                      {score}<span className="text-[10px] text-slate-400 font-normal">/25</span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs max-w-xs truncate">
                      {n.notes || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Nutrition Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Apple className="w-5 h-5 text-teal-600" />
                Log Daily Nutrition & Nutrilite Support
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNutrition} className="space-y-4 text-xs">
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

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-slate-700 font-bold mb-2">Check Achieved Nutrition Goals:</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newProtein}
                      onChange={(e) => setNewProtein(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🥩 Protein Target (6 pts)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newVegFruit}
                      onChange={(e) => setNewVegFruit(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🥦 Veg & Fruits (5 pts)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newWater}
                      onChange={(e) => setNewWater(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">💧 Water 2.5L+ (5 pts)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newNoSugar}
                      onChange={(e) => setNewNoSugar(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🚫 Zero Sugary Drinks (5 pts)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newNoLateSnack}
                      onChange={(e) => setNewNoLateSnack(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🌙 No Late Snack (4 pts)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg cursor-pointer border border-slate-200/60 hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newNutriliteLogged}
                      onChange={(e) => setNewNutriliteLogged(e.target.checked)}
                      className="rounded text-teal-600 focus:ring-teal-500"
                    />
                    <span className="text-slate-700 font-medium">🌿 BodyKey / Nutrilite</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Nutrition Notes</label>
                <input
                  type="text"
                  placeholder="e.g. BodyKey Chocolate Shake, Double X, Grilled Salmon"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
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
                  Save Nutrition Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
