import React, { useState, useEffect } from 'react';
import { UserPlus, X, Scale, User, Target } from 'lucide-react';
import { Participant, ChallengeGoal } from '../../types';

interface ParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (participant: Participant) => void;
  participantToEdit?: Participant | null;
  existingCount: number;
}

export const ParticipantModal: React.FC<ParticipantModalProps> = ({
  isOpen,
  onClose,
  onSave,
  participantToEdit,
  existingCount,
}) => {
  const [id, setId] = useState(`AM${String(existingCount + 1).padStart(3, '0')}`);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [age, setAge] = useState(32);
  const [height, setHeight] = useState(165);
  const [startingWeight, setStartingWeight] = useState(70.0);
  const [startingBodyFat, setStartingBodyFat] = useState(28.0);
  const [startingMuscle, setStartingMuscle] = useState(26.5);
  const [startingVisceralFat, setStartingVisceralFat] = useState(7);
  const [goal, setGoal] = useState<ChallengeGoal>('Fat Loss');
  const [notes, setNotes] = useState('Nutrilite Protein + Daily Steps');
  const [uplinePlatinum, setUplinePlatinum] = useState('');

  useEffect(() => {
    if (participantToEdit) {
      setId(participantToEdit.id);
      setName(participantToEdit.name);
      setGender(participantToEdit.gender);
      setAge(participantToEdit.age);
      setHeight(participantToEdit.height);
      setStartingWeight(participantToEdit.startingWeight);
      setStartingBodyFat(participantToEdit.startingBodyFat);
      setStartingMuscle(participantToEdit.startingMuscle);
      setStartingVisceralFat(participantToEdit.startingVisceralFat);
      setGoal(participantToEdit.goal);
      setNotes(participantToEdit.notes || '');
      setUplinePlatinum(participantToEdit.uplinePlatinum || '');
    } else {
      setId(`AM${String(existingCount + 1).padStart(3, '0')}`);
      setName('');
      setGender('Female');
      setAge(32);
      setHeight(165);
      setStartingWeight(70.0);
      setStartingBodyFat(28.0);
      setStartingMuscle(26.5);
      setStartingVisceralFat(7);
      setGoal('Fat Loss');
      setNotes('Nutrilite Protein + Daily Steps');
      setUplinePlatinum('');
    }
  }, [participantToEdit, existingCount, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id,
      name,
      gender,
      age: Number(age),
      height: Number(height),
      startingWeight: Number(startingWeight),
      startingBodyFat: Number(startingBodyFat),
      startingMuscle: Number(startingMuscle),
      startingVisceralFat: Number(startingVisceralFat),
      goal,
      notes,
      uplinePlatinum,
      active: true,
      avatarColor: participantToEdit?.avatarColor || `bg-slate-700`
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-500 text-slate-950 shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {participantToEdit ? 'Edit Challenger Profile' : 'Register New Challenger'}
              </h3>
              <p className="text-xs text-slate-500">Assign ID and capture Day 0 InBody Dial baseline</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-600 font-medium block mb-1">Participant ID</label>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                required
                className="w-full bg-white text-teal-700 font-mono font-bold rounded-lg p-2 border border-slate-200 shadow-xs"
              />
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Sarah Connor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
              />
            </div>
          </div>
          
          <div>
            <label className="text-slate-600 font-medium block mb-1">Upline Platinum</label>
            <input
              type="text"
              placeholder="e.g. John Smith"
              value={uplinePlatinum}
              onChange={(e) => setUplinePlatinum(e.target.value)}
              className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-slate-600 font-medium block mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e: any) => setGender(e.target.value)}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Age (Years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
              />
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
              />
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="text-slate-700 font-bold text-xs">Day 0 InBody Dial Baseline Readings:</div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="text-slate-500 block mb-1 text-[10px] font-medium">Start Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={startingWeight}
                  onChange={(e) => setStartingWeight(Number(e.target.value))}
                  required
                  className="w-full bg-white text-slate-900 font-mono font-bold rounded-lg p-1.5 border border-slate-200 text-xs shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 text-[10px] font-medium">Start Body Fat %</label>
                <input
                  type="number"
                  step="0.1"
                  value={startingBodyFat}
                  onChange={(e) => setStartingBodyFat(Number(e.target.value))}
                  required
                  className="w-full bg-white text-rose-600 font-mono font-bold rounded-lg p-1.5 border border-slate-200 text-xs shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 text-[10px] font-medium">Start Muscle (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={startingMuscle}
                  onChange={(e) => setStartingMuscle(Number(e.target.value))}
                  required
                  className="w-full bg-white text-teal-700 font-mono font-bold rounded-lg p-1.5 border border-slate-200 text-xs shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 text-[10px] font-medium">Visceral Fat Lvl</label>
                <input
                  type="number"
                  value={startingVisceralFat}
                  onChange={(e) => setStartingVisceralFat(Number(e.target.value))}
                  required
                  className="w-full bg-white text-amber-700 font-mono font-bold rounded-lg p-1.5 border border-slate-200 text-xs shadow-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-600 font-medium block mb-1">Primary Challenge Goal</label>
              <select
                value={goal}
                onChange={(e: any) => setGoal(e.target.value)}
                className="w-full bg-white text-teal-700 font-bold rounded-lg p-2 border border-slate-200 shadow-xs"
              >
                <option value="Fat Loss">Fat Loss</option>
                <option value="Muscle Gain">Muscle Gain</option>
                <option value="Body Recomposition">Body Recomposition</option>
                <option value="Health & Vitality">Health & Vitality</option>
              </select>
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Nutrilite / Strategy Notes</label>
              <input
                type="text"
                placeholder="e.g. BodyKey Shake + Double X"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg border border-slate-200 shadow-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg shadow-xs cursor-pointer active:scale-95 transition"
            >
              Save Challenger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
