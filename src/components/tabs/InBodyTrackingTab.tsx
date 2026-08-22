import React, { useState } from 'react';
import { 
  Scale, 
  Plus, 
  Search, 
  FileSpreadsheet, 
  AlertCircle, 
  CheckCircle, 
  TrendingDown, 
  TrendingUp, 
  Zap,
  Info,
  Trash2
} from 'lucide-react';
import { InBodyRecord, Participant } from '../../types';
import { downloadSheetAsCSV } from '../../utils/excelExporter';

interface InBodyTrackingTabProps {
  inBodyRecords: InBodyRecord[];
  participants: Participant[];
  currentWeek: number;
  onAddInBodyRecord: (record: Partial<InBodyRecord>) => void;
  onDeleteInBodyRecord: (id: string) => void;
  onOpenNewScanModal: () => void;
}

export const InBodyTrackingTab: React.FC<InBodyTrackingTabProps> = ({
  inBodyRecords,
  participants,
  currentWeek,
  onOpenNewScanModal,
  onDeleteInBodyRecord,
}) => {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('All');
  const [selectedWeek, setSelectedWeek] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecords = inBodyRecords
    .filter((r) => {
      const matchesParticipant = selectedParticipantId === 'All' || r.participantId === selectedParticipantId;
      const matchesWeek = selectedWeek === 'All' || r.week.toString() === selectedWeek;
      const p = participants.find(part => part.id === r.participantId);
      const matchesSearch = !searchQuery || 
        r.participantId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p && p.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesParticipant && matchesWeek && matchesSearch;
    })
    .sort((a, b) => a.participantId.localeCompare(b.participantId) || a.week - b.week);

  const handleExportCSV = () => {
    const csvData = filteredRecords.map((r) => {
      const p = participants.find(part => part.id === r.participantId);
      return {
        Date: r.date,
        Week: `Week ${r.week}`,
        ParticipantID: r.participantId,
        Name: p?.name || '',
        WeightKg: r.weight,
        BodyFatPercent: `${r.bodyFatPercent}%`,
        BodyFatMassKg: r.bodyFatMass || Number(((r.weight * r.bodyFatPercent) / 100).toFixed(1)),
        SkeletalMuscleMassKg: r.muscleMass,
        VisceralFatLevel: r.visceralFat,
        BMI: r.bmi || '',
        BMRKcal: r.bmr || '',
        InBodyScore: r.inBodyScore || '',
        StandardConditionsVerified: r.measuredConditionsVerified ? 'YES' : 'NO',
        Notes: r.notes || '',
      };
    });
    downloadSheetAsCSV(csvData, 'Amway_InBody_Dial_Tracking_Sheet');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200 uppercase tracking-wider">
              Tab 3 • Core Matrix
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">InBody Dial Weekly Measurement Log</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Weekly body composition readings (Weight, BF%, Skeletal Muscle Mass, Visceral Fat Level, BMI, BMR, & Score).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewScanModal}
            className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>Record InBody Scan</span>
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

      {/* InBody Dial Protocol & Accuracy Standard Banner */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-amber-900 text-xs leading-relaxed">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-amber-950 uppercase tracking-wider text-[11px]">InBody Dial Testing Protocol: </span>
          For reliable tracking accuracy, participants should measure under identical conditions:
          <strong className="text-slate-900"> Every Sunday morning</strong> • 
          <strong className="text-slate-900"> Before breakfast & after bathroom</strong> • 
          <strong className="text-slate-900"> Barefoot with clean dry electrodes</strong> • 
          <strong className="text-slate-900"> Same InBody Dial device</strong>. 
          Posture and hydration status affect impedance—consistency ensures valid comparisons!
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
            <span className="text-[10px] uppercase font-bold text-slate-400">Timeline:</span>
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="bg-slate-50 text-slate-800 font-medium rounded px-2 py-0.5 border border-slate-200 focus:outline-none cursor-pointer text-xs"
            >
              <option value="All">All Weeks (W0–W8)</option>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((wk) => (
                <option key={wk} value={wk.toString()}>
                  Week {wk} {wk === 0 ? '(Day 0 Baseline)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main InBody Spreadsheet Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Week</th>
                <th className="py-3 px-3">Participant</th>
                <th className="py-3 px-3 text-right">Weight</th>
                <th className="py-3 px-3 text-right">Body Fat %</th>
                <th className="py-3 px-3 text-right">Fat Mass</th>
                <th className="py-3 px-3 text-right text-teal-700 font-bold">Muscle Mass (SMM)</th>
                <th className="py-3 px-3 text-center text-amber-700 font-bold">Visceral Fat</th>
                <th className="py-3 px-3 text-right">BMI</th>
                <th className="py-3 px-3 text-right">BMR</th>
                <th className="py-3 px-3 text-center">InBody Score</th>
                <th className="py-3 px-3 text-center">Standard Protocol</th>
                <th className="py-3 px-3">Scan Notes</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[13px]">
              {filteredRecords.map((r) => {
                const p = participants.find((part) => part.id === r.participantId);
                const fatMass = r.bodyFatMass || Number(((r.weight * r.bodyFatPercent) / 100).toFixed(1));
                const isBaseline = r.week === 0;

                return (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isBaseline ? 'bg-slate-50/40' : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-slate-600 text-xs font-sans">
                      {r.date}
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        isBaseline 
                          ? 'bg-slate-100 text-slate-700 border border-slate-200' 
                          : 'bg-teal-50 text-teal-700 border border-teal-200/60'
                      }`}>
                        {isBaseline ? 'Day 0' : `Wk ${r.week}`}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <div className="font-bold text-slate-900">{p?.name || r.participantId}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{r.participantId}</div>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">
                      {r.weight} kg
                    </td>
                    <td className="py-3 px-3 text-right text-rose-600 font-bold">
                      {r.bodyFatPercent}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">
                      {fatMass} kg
                    </td>
                    <td className="py-3 px-3 text-right text-teal-700 font-bold">
                      {r.muscleMass} kg
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded font-bold text-xs ${
                        r.visceralFat <= 8
                          ? 'bg-teal-50 text-teal-700 border border-teal-200'
                          : r.visceralFat <= 12
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        Level {r.visceralFat}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">
                      {r.bmi || '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">
                      {r.bmr ? `${r.bmr} kcal` : '—'}
                    </td>
                    <td className="py-3 px-3 text-center font-sans font-bold text-indigo-600">
                      {r.inBodyScore ? `${r.inBodyScore}/100` : '—'}
                    </td>
                    <td className="py-3 px-3 text-center font-sans">
                      {r.measuredConditionsVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700">
                          <CheckCircle className="w-3.5 h-3.5 text-teal-600" /> Verified
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Standard</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-sans text-xs max-w-xs truncate">
                      {r.notes || '—'}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onDeleteInBodyRecord(r.id)}
                        className="p-1 text-rose-500 hover:text-rose-700 transition cursor-pointer"
                        title="Delete Scan Record"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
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
