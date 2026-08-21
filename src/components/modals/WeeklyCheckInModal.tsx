import React, { useState } from 'react';
import { 
  CheckCircle2, 
  X, 
  Scale, 
  Flame, 
  Dumbbell, 
  TrendingDown, 
  ShieldCheck, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Participant, InBodyRecord, DailyHabitRecord, ExerciseRecord, NutritionRecord } from '../../types';

interface WeeklyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  currentWeek: number;
  onSubmitCheckIn: (data: {
    inBodyRecord: InBodyRecord;
    habitRecord?: Partial<DailyHabitRecord>;
    exerciseRecord?: Partial<ExerciseRecord>;
    nutritionRecord?: Partial<NutritionRecord>;
  }) => void;
}

export const WeeklyCheckInModal: React.FC<WeeklyCheckInModalProps> = ({
  isOpen,
  onClose,
  participants,
  currentWeek,
  onSubmitCheckIn,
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
  const [notes, setNotes] = useState<string>('Sunday AM fasting scan on InBody Dial');

  // Habit questions
  const [waterMet, setWaterMet] = useState(true);
  const [proteinMet, setProteinMet] = useState(true);
  const [vegMet, setVegMet] = useState(true);
  const [noSugarMet, setNoSugarMet] = useState(true);
  const [avgSteps, setAvgSteps] = useState(9000);
  const [exerciseMinutes, setExerciseMinutes] = useState(45);
  const [strengthDone, setStrengthDone] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newInBody: InBodyRecord = {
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

    const newHabit: Partial<DailyHabitRecord> = {
      id: `h-checkin-${Date.now()}`,
      participantId,
      date,
      dayOfWeek: 'Sun',
      weekNumber: Number(week),
      waterGoalMet: waterMet,
      proteinGoalMet: proteinMet,
      vegetablesFruitMet: vegMet,
      noSugaryDrinkMet: noSugarMet,
      exerciseMet: exerciseMinutes >= 30,
      steps: Number(avgSteps),
      sleepHours: 7.5,
      noLateSnackMet: true,
    };

    const newExercise: Partial<ExerciseRecord> = {
      id: `ex-checkin-${Date.now()}`,
      participantId,
      date,
      weekNumber: Number(week),
      steps: Number(avgSteps),
      walking: true,
      cardio: exerciseMinutes >= 45,
      strength: strengthDone,
      otherExercise: false,
      minutes: Number(exerciseMinutes),
      exerciseTypeDetails: 'Weekly Check-In Workout Summary',
    };

    const newNutrition: Partial<NutritionRecord> = {
      id: `nut-checkin-${Date.now()}`,
      participantId,
      date,
      weekNumber: Number(week),
      proteinGoal: proteinMet,
      vegetablesFruit: vegMet,
      waterGoal: waterMet,
      noSugaryDrinks: noSugarMet,
      noLateSnack: true,
      nutriliteBodyKeyLogged: true,
      notes: 'Weekly check-in nutrition log',
    };

    onSubmitCheckIn({
      inBodyRecord: newInBody,
      habitRecord: newHabit,
      exerciseRecord: newExercise,
      nutritionRecord: newNutrition,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-500 text-slate-950 shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Official Weekly Sunday Check-In</h3>
              <p className="text-xs text-slate-500">Record weekly InBody Dial scan & habit points (+5 check-in pts)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Participant & Week */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-slate-600 font-semibold block mb-1">Challenger</label>
              <select
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value)}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 font-bold shadow-xs focus:ring-1 focus:ring-teal-500"
              >
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-600 font-semibold block mb-1">Check-In Week</label>
              <select
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
                className="w-full bg-white text-teal-700 rounded-lg p-2 border border-slate-200 font-bold shadow-xs focus:ring-1 focus:ring-teal-500"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((wk) => (
                  <option key={wk} value={wk}>Week {wk} {wk === 0 ? '(Baseline)' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-600 font-semibold block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* InBody Dial Core Matrix Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="text-xs font-bold text-teal-700 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              1. InBody Dial Readings
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-slate-500 block mb-1 font-medium">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  required
                  className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 font-mono font-bold shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 font-medium">Body Fat %</label>
                <input
                  type="number"
                  step="0.1"
                  value={bodyFatPercent}
                  onChange={(e) => setBodyFatPercent(Number(e.target.value))}
                  required
                  className="w-full bg-white text-rose-600 rounded-lg p-2 border border-slate-200 font-mono font-bold shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 font-medium">Muscle (SMM kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={muscleMass}
                  onChange={(e) => setMuscleMass(Number(e.target.value))}
                  required
                  className="w-full bg-white text-teal-700 rounded-lg p-2 border border-slate-200 font-mono font-bold shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1 font-medium">Visceral Fat Level</label>
                <input
                  type="number"
                  value={visceralFat}
                  onChange={(e) => setVisceralFat(Number(e.target.value))}
                  required
                  className="w-full bg-white text-amber-700 rounded-lg p-2 border border-slate-200 font-mono font-bold shadow-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={conditionsVerified}
                onChange={(e) => setConditionsVerified(e.target.checked)}
                className="rounded text-amber-600"
              />
              <span>Standard protocol verified (Sunday morning, fasting, post-bathroom, barefoot on InBody Dial)</span>
            </label>
          </div>

          {/* Weekly Habits & Exercise Summary */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="text-xs font-bold text-teal-700 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              2. Weekly Habit & Activity Completion
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={waterMet}
                  onChange={(e) => setWaterMet(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span className="text-slate-700 font-medium">💧 Met Daily Hydration (2.5L+)</span>
              </label>
              <label className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={proteinMet}
                  onChange={(e) => setProteinMet(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span className="text-slate-700 font-medium">🥩 Met Protein Target (Nutrilite)</span>
              </label>
              <label className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={vegMet}
                  onChange={(e) => setVegMet(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span className="text-slate-700 font-medium">🥦 Veggies/Fruits Every Day</span>
              </label>
              <label className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={noSugarMet}
                  onChange={(e) => setNoSugarMet(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span className="text-slate-700 font-medium">🚫 Zero Sugary Drinks</span>
              </label>
              <label className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={strengthDone}
                  onChange={(e) => setStrengthDone(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span className="text-slate-700 font-medium">💪 Strength Sessions (+1 Pt)</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Average Daily Steps</label>
                <input
                  type="number"
                  value={avgSteps}
                  onChange={(e) => setAvgSteps(Number(e.target.value))}
                  className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Weekly Active Minutes</label>
                <input
                  type="number"
                  value={exerciseMinutes}
                  onChange={(e) => setExerciseMinutes(Number(e.target.value))}
                  className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-slate-600 font-medium block mb-1">Challenger Notes & Reflections</label>
            <input
              type="text"
              placeholder="e.g. Felt energized, bodykey helped with cravings, muscle feeling firm"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-white text-slate-900 rounded-lg p-2 border border-slate-200 shadow-xs"
            />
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
              Submit Check-In (+5 Pts)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
