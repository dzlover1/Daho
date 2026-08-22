import React, { useState } from 'react';
import { 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  ShieldCheck, 
  FileSpreadsheet,
  Target,
  Scale,
  History
} from 'lucide-react';
import { Participant, ChallengeGoal } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface RegistrationTabProps {
  participants: Participant[];
  onAddParticipant: () => void;
  onEditParticipant: (participant: Participant) => void;
  onDeleteParticipant: (id: string) => void;
  onEmptyParticipants: () => void;
  onResetToBaseline: () => void;
}

export const RegistrationTab: React.FC<RegistrationTabProps> = ({
  participants,
  onAddParticipant,
  onEditParticipant,
  onDeleteParticipant,
  onEmptyParticipants,
  onResetToBaseline,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedGoal, setSelectedGoal] = useState<string>('All');

  const filtered = participants.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = selectedGender === 'All' || p.gender === selectedGender;
    const matchesGoal = selectedGoal === 'All' || p.goal === selectedGoal;
    return matchesSearch && matchesGender && matchesGoal;
  });

  const handleExportCSV = () => {
    const csvData = participants.map((p) => ({
      ID: p.id,
      Name: p.name,
      Gender: p.gender,
      Age: p.age,
      HeightCm: p.height,
      StartWeightKg: p.startingWeight,
      StartBodyFatPercent: `${p.startingBodyFat}%`,
      StartMuscleKg: p.startingMuscle,
      StartVisceralFat: p.startingVisceralFat,
      Goal: p.goal,
      UplinePlatinum: p.uplinePlatinum || '',
      Notes: p.notes || '',
    }));
    downloadSheetAsCSV(csvData, 'Amway_Participant_Registration_Directory');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 2 • Directory
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Participant Registration & Baseline Registry</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official challenger roster with assigned IDs (AM001, AM002...) and Day 0 InBody Dial baseline benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onAddParticipant}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-slate-950" />
            <span>Register Challenger</span>
          </button>
          <button
            onClick={onEmptyParticipants}
            className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-white" />
            <span>Empty All Participants</span>
          </button>
          <button
            onClick={onResetToBaseline}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <History className="w-4 h-4 text-slate-950" />
            <span>Reset to Baseline (Day 0)</span>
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

      {/* Goal Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Registered</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{participants.length}</div>
          </div>
          <div className="p-2 rounded-lg bg-teal-50 text-teal-600 border border-teal-200/50">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Fat Loss Goals</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              {participants.filter(p => p.goal === 'Fat Loss').length}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-200/50">🔥</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Muscle Gain Goals</div>
            <div className="text-2xl font-bold text-teal-700 mt-1">
              {participants.filter(p => p.goal === 'Muscle Gain').length}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/50">💪</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Recomposition Goals</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {participants.filter(p => p.goal === 'Body Recomposition').length}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/50">⚡</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by ID (e.g. AM001) or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Gender */}
          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="bg-white text-xs font-medium text-slate-700 rounded-lg px-3 py-1.5 border border-slate-200 focus:outline-none cursor-pointer shadow-xs"
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          {/* Goal */}
          <select
            value={selectedGoal}
            onChange={(e) => setSelectedGoal(e.target.value)}
            className="bg-white text-xs font-medium text-slate-700 rounded-lg px-3 py-1.5 border border-slate-200 focus:outline-none cursor-pointer shadow-xs"
          >
            <option value="All">All Goals</option>
            <option value="Fat Loss">Fat Loss</option>
            <option value="Muscle Gain">Muscle Gain</option>
            <option value="Body Recomposition">Body Recomposition</option>
            <option value="Health & Vitality">Health & Vitality</option>
          </select>
        </div>
      </div>

      {/* Participants Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3">Participant ID</th>
                <th className="py-3 px-3">Full Name</th>
                <th className="py-3 px-3">Gender / Age</th>
                <th className="py-3 px-3 text-right">Height</th>
                <th className="py-3 px-3 text-right">Start Weight</th>
                <th className="py-3 px-3 text-right">Start BF%</th>
                <th className="py-3 px-3 text-right">Start SMM</th>
                <th className="py-3 px-3 text-center">Start Visceral</th>
                <th className="py-3 px-3">Primary Goal</th>
                <th className="py-3 px-3">Upline Platinum</th>
                <th className="py-3 px-3">Notes / Plan</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-teal-700">
                    {p.id}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {p.name}
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    {p.gender}, {p.age}y
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-600">
                    {p.height} cm
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-800">
                    {p.startingWeight} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-rose-600">
                    {p.startingBodyFat}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-teal-700">
                    {p.startingMuscle} kg
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-amber-700 font-semibold">
                    Level {p.startingVisceralFat}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.goal === 'Fat Loss'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : p.goal === 'Muscle Gain'
                        ? 'bg-teal-50 text-teal-700 border border-teal-200'
                        : p.goal === 'Body Recomposition'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                    }`}>
                      {p.goal}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {p.uplinePlatinum || '—'}
                  </td>
                  <td className="py-3 px-3 text-slate-500 text-[11px] max-w-xs truncate">
                    {p.notes || '—'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onEditParticipant(p)}
                        className="p-1 text-slate-400 hover:text-teal-600 transition cursor-pointer"
                        title="Edit Participant"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteParticipant(p.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        title="Delete Participant"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
