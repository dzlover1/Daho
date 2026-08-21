import React, { useState } from 'react';
import { Scale, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Participant, InBodyRecord } from '../../types';

interface InBodyScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  currentWeek: number;
  onSaveScan: (record: InBodyRecord) => void;
}

export const InBodyScanModal: React.FC<InBodyScanModalProps> = ({
  isOpen,
  onClose,
  participants,
  currentWeek,
  onSaveScan,
}) => {
  const [participantId, setParticipantId] = useState(participants[0]?.id || 'AM001');
  const [week, setWeek] = useState(currentWeek || 4);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState<number>(75.0);
  const [bodyFatPercent, setBodyFatPercent] = useState<number>(24.0);
  const [muscleMass, setMuscleMass] = useState<number>(31.0);
  const [visceralFat, setVisceralFat] = useState<number>(7);
  const [inBodyScore, setInBodyScore] = useState<number>(78);
  const [conditionsVerified, setConditionsVerified] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('Sunday AM InBody Dial scan');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newRecord: InBodyRecord = {
      id: `ib-${Date.now()}`,
      participantId,
      date,
      week: Number(week),
      weight: Number(weight),
      bodyFatPercent: Number(bodyFatPercent),
      bodyFatMass: Number(((weight * bodyFatPercent) / 100).toFixed(1)),
      muscleMass: Number(muscleMass),
      visceralFat: Number(visceralFat),
      bmi: Number((weight / (1.75 * 1.75)).toFixed(1)),
      bmr: Math.round(370 + 21.6 * muscleMass),
      inBodyScore: Number(inBodyScore) || 75,
      measuredConditionsVerified: conditionsVerified,
      notes,
    };

    onSaveScan(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-md">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Record InBody Dial Scan</h3>
              <p className="text-xs text-slate-400">Add weekly body composition impedance metrics</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Challenger</label>
              <select
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value)}
                className="w-full bg-slate-800 text-white rounded-lg p-2 border border-slate-700 font-bold"
              >
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Week Number</label>
              <select
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
                className="w-full bg-slate-800 text-emerald-400 font-bold rounded-lg p-2 border border-slate-700"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((wk) => (
                  <option key={wk} value={wk}>Week {wk} {wk === 0 ? '(Day 0 Baseline)' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-800 text-white rounded-lg p-2 border border-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Body Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                required
                className="w-full bg-slate-800 text-white font-mono font-bold rounded-lg p-2 border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Body Fat %</label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPercent}
                onChange={(e) => setBodyFatPercent(Number(e.target.value))}
                required
                className="w-full bg-slate-800 text-rose-300 font-mono font-bold rounded-lg p-2 border border-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Skeletal Muscle (kg)</label>
              <input
                type="number"
                step="0.1"
                value={muscleMass}
                onChange={(e) => setMuscleMass(Number(e.target.value))}
                required
                className="w-full bg-slate-800 text-emerald-400 font-mono font-bold rounded-lg p-2 border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Visceral Fat Level</label>
              <input
                type="number"
                value={visceralFat}
                onChange={(e) => setVisceralFat(Number(e.target.value))}
                required
                className="w-full bg-slate-800 text-amber-300 font-mono font-bold rounded-lg p-2 border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">InBody Score (0-100)</label>
              <input
                type="number"
                value={inBodyScore}
                onChange={(e) => setInBodyScore(Number(e.target.value))}
                className="w-full bg-slate-800 text-indigo-300 font-mono font-bold rounded-lg p-2 border border-slate-700"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/40 p-2.5 rounded-lg border border-amber-500/30 cursor-pointer">
            <input
              type="checkbox"
              checked={conditionsVerified}
              onChange={(e) => setConditionsVerified(e.target.checked)}
              className="rounded text-amber-500"
            />
            <span>Standard InBody Dial conditions verified (Fasting, morning, barefoot)</span>
          </label>

          <div>
            <label className="text-slate-400 block mb-1">Notes</label>
            <input
              type="text"
              placeholder="e.g. Measured at 7:30 AM before breakfast"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-800 text-white rounded-lg p-2 border border-slate-700"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md cursor-pointer"
            >
              Save InBody Scan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
