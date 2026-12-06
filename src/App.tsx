import React, { useState, useEffect, useMemo } from 'react';
import { onSnapshot, Unsubscribe } from 'firebase/firestore';
import { collections, seedDatabaseIfEmpty, saveToDb, deleteFromDb, emptyCollection } from './firebaseUtils';
import { Navbar } from './components/Navbar';
import { TabNavigation } from './components/TabNavigation';
import { DashboardTab } from './components/tabs/DashboardTab';
import { RegistrationTab } from './components/tabs/RegistrationTab';
import { InBodyTrackingTab } from './components/tabs/InBodyTrackingTab';
import { HabitTrackerTab } from './components/tabs/HabitTrackerTab';
import { ExerciseTrackerTab } from './components/tabs/ExerciseTrackerTab';
import { NutritionTrackerTab } from './components/tabs/NutritionTrackerTab';
import { LeaderboardTab } from './components/tabs/LeaderboardTab';
import { ProgressChartsTab } from './components/tabs/ProgressChartsTab';
import { AICoachModal } from './components/modals/AICoachModal';
import { WeeklyCheckInModal } from './components/modals/WeeklyCheckInModal';
import { ParticipantModal } from './components/modals/ParticipantModal';
import { InBodyScanModal } from './components/modals/InBodyScanModal';
import { 
  Participant, 
  InBodyRecord, 
  DailyHabitRecord, 
  ExerciseRecord, 
  NutritionRecord,
  ChallengeGoal
} from './types';
import { 
  INITIAL_PARTICIPANTS, 
  INITIAL_INBODY_RECORDS, 
  INITIAL_HABITS, 
  INITIAL_EXERCISE_RECORDS, 
  INITIAL_NUTRITION_RECORDS 
} from './data/initialData';
import { calculateChallengeSummaries, calculateAwardWinners } from './utils/calculations';
import { exportFullChallengeWorkbook } from './utils/excelExporter';

export default function App() {
  // Navigation & Time Horizon - Default to Week 8 (Finals & Awards)
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentWeek, setCurrentWeek] = useState(8);

  // State initialization
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [inBodyRecords, setInBodyRecords] = useState<InBodyRecord[]>([]);
  const [habitRecords, setHabitRecords] = useState<DailyHabitRecord[]>([]);
  const [exerciseRecords, setExerciseRecords] = useState<ExerciseRecord[]>([]);
  const [nutritionRecords, setNutritionRecords] = useState<NutritionRecord[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Modals state
  const [isAICoachOpen, setIsAICoachOpen] = useState(false);
  const [aiCoachParticipantId, setAiCoachParticipantId] = useState<string>('');
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isParticipantModalOpen, setIsParticipantModalOpen] = useState(false);
  const [participantToEdit, setParticipantToEdit] = useState<Participant | null>(null);
  const [isInBodyScanModalOpen, setIsInBodyScanModalOpen] = useState(false);

  // Sync to Firebase
  useEffect(() => {
    let unsubs: Unsubscribe[] = [];
    
    const init = async () => {
      await seedDatabaseIfEmpty();
      
      unsubs.push(onSnapshot(collections.participants, (snap) => {
        setParticipants(snap.docs.map(d => d.data() as Participant));
      }));
      
      unsubs.push(onSnapshot(collections.inBodyRecords, (snap) => {
        setInBodyRecords(snap.docs.map(d => d.data() as InBodyRecord));
      }));

      unsubs.push(onSnapshot(collections.habitRecords, (snap) => {
        setHabitRecords(snap.docs.map(d => d.data() as DailyHabitRecord));
      }));

      unsubs.push(onSnapshot(collections.exerciseRecords, (snap) => {
        setExerciseRecords(snap.docs.map(d => d.data() as ExerciseRecord));
      }));

      unsubs.push(onSnapshot(collections.nutritionRecords, (snap) => {
        setNutritionRecords(snap.docs.map(d => d.data() as NutritionRecord));
      }));
      
      setIsDataLoaded(true);
    };

    init();

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, []);

  // Derived Challenge Calculations
  const summaries = useMemo(() => {
    return calculateChallengeSummaries(
      participants,
      inBodyRecords,
      habitRecords,
      exerciseRecords,
      nutritionRecords,
      currentWeek
    );
  }, [participants, inBodyRecords, habitRecords, exerciseRecords, nutritionRecords, currentWeek]);

  const awards = useMemo(() => {
    return calculateAwardWinners(summaries);
  }, [summaries]);

  // Handlers for Participant CRUD
  const handleSaveParticipant = async (p: Participant) => {
    await saveToDb('participants', p);

    // Ensure baseline Day 0 InBody record exists for new participant
    const exists = inBodyRecords.find((r) => r.participantId === p.id && r.week === 0);
    if (!exists) {
      const baseline: InBodyRecord = {
        id: `ib-${p.id}-0`,
        participantId: p.id,
        date: new Date().toISOString().split('T')[0],
        week: 0,
        weight: p.startingWeight,
        bodyFatPercent: p.startingBodyFat,
        bodyFatMass: Number(((p.startingWeight * p.startingBodyFat) / 100).toFixed(1)),
        muscleMass: p.startingMuscle,
        visceralFat: p.startingVisceralFat,
        bmi: Number((p.startingWeight / ((p.height / 100) * (p.height / 100))).toFixed(1)),
        bmr: Math.round(370 + 21.6 * p.startingMuscle),
        inBodyScore: 70,
        measuredConditionsVerified: true,
        notes: 'Day 0 InBody Dial baseline',
      };
      await saveToDb('inBodyRecords', baseline);
    }
  };

  const handleDeleteParticipant = async (id: string) => {
    await deleteFromDb('participants', id);
    
    const inBodyToDelete = inBodyRecords.filter(r => r.participantId === id);
    for (const doc of inBodyToDelete) await deleteFromDb('inBodyRecords', doc.id);
    
    const habitsToDelete = habitRecords.filter(r => r.participantId === id);
    for (const doc of habitsToDelete) await deleteFromDb('habitRecords', doc.id);
    
    const exercisesToDelete = exerciseRecords.filter(r => r.participantId === id);
    for (const doc of exercisesToDelete) await deleteFromDb('exerciseRecords', doc.id);
    
    const nutritionToDelete = nutritionRecords.filter(r => r.participantId === id);
    for (const doc of nutritionToDelete) await deleteFromDb('nutritionRecords', doc.id);
  };

  const handleEmptyParticipants = async () => {
    await emptyCollection('participants');
    await emptyCollection('inBodyRecords');
    await emptyCollection('habitRecords');
    await emptyCollection('exerciseRecords');
    await emptyCollection('nutritionRecords');
  };

  const handleResetToBaseline = async () => {
    const docsToDelete = inBodyRecords.filter(r => r.week !== 0);
    for (const d of docsToDelete) {
      await deleteFromDb('inBodyRecords', d.id);
    }
    await emptyCollection('habitRecords');
    await emptyCollection('exerciseRecords');
    await emptyCollection('nutritionRecords');
  };

  const handleEditParticipant = (p: Participant) => {
    setParticipantToEdit(p);
    setIsParticipantModalOpen(true);
  };

  // Handlers for InBody Records
  const handleSaveInBodyRecord = async (record: InBodyRecord) => {
    await saveToDb('inBodyRecords', record);
  };

  const handleDeleteInBodyRecord = async (id: string) => {
    await deleteFromDb('inBodyRecords', id);
  };

  // Handlers for Daily Habits
  const handleToggleHabit = async (id: string, field: keyof DailyHabitRecord) => {
    const habit = habitRecords.find((h) => h.id === id);
    if (habit) {
      await saveToDb('habitRecords', { ...habit, [field]: !habit[field] });
    }
  };

  const handleAddHabitRecord = async (record: Partial<DailyHabitRecord>) => {
    if (!record.id) record.id = `h-${Date.now()}`;
    await saveToDb('habitRecords', record);
  };

  // Handlers for Exercise & Nutrition
  const handleAddExerciseRecord = async (record: Partial<ExerciseRecord>) => {
    if (!record.id) record.id = `ex-${Date.now()}`;
    await saveToDb('exerciseRecords', record);
  };

  const handleAddNutritionRecord = async (record: Partial<NutritionRecord>) => {
    if (!record.id) record.id = `nut-${Date.now()}`;
    await saveToDb('nutritionRecords', record);
  };

  // Handler for Full Sunday Check-In
  const handleWeeklyCheckInSubmit = async (data: {
    inBodyRecord: InBodyRecord;
    habitRecord?: Partial<DailyHabitRecord>;
    exerciseRecord?: Partial<ExerciseRecord>;
    nutritionRecord?: Partial<NutritionRecord>;
  }) => {
    await handleSaveInBodyRecord(data.inBodyRecord);
    if (data.habitRecord) {
      await handleAddHabitRecord(data.habitRecord);
    }
    if (data.exerciseRecord) {
      await handleAddExerciseRecord(data.exerciseRecord);
    }
    if (data.nutritionRecord) {
      await handleAddNutritionRecord(data.nutritionRecord);
    }
  };

  // AI Coach trigger
  const handleOpenAICoachWithParticipant = (participantId: string) => {
    setAiCoachParticipantId(participantId);
    setIsAICoachOpen(true);
  };

  // Export Full 8-Sheet Workbook
  const handleExportFullWorkbook = () => {
    exportFullChallengeWorkbook(
      summaries,
      participants,
      inBodyRecords,
      habitRecords,
      exerciseRecords,
      nutritionRecords,
      awards,
      currentWeek
    );
  };

  const handleResetDataToDefaults = async () => {
    await emptyCollection('participants');
    await emptyCollection('inBodyRecords');
    await emptyCollection('habitRecords');
    await emptyCollection('exerciseRecords');
    await emptyCollection('nutritionRecords');
    await seedDatabaseIfEmpty();
    setCurrentWeek(4);
  };

  if (!isDataLoaded) {
    return (
      <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex items-center justify-center">
        <div className="animate-pulse text-teal-600 font-semibold text-lg">Loading real-time data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col selection:bg-teal-500/20 selection:text-teal-900">
      {/* Top Navbar */}
      <Navbar
        currentWeek={currentWeek}
        onWeekChange={setCurrentWeek}
        onOpenAICoach={() => {
          setAiCoachParticipantId(participants[0]?.id || 'AM001');
          setIsAICoachOpen(true);
        }}
        onOpenCheckIn={() => setIsCheckInOpen(true)}
        onExportExcel={handleExportFullWorkbook}
        onResetData={handleResetDataToDefaults}
      />

      {/* 8-Tab Navigation Bar */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            summaries={summaries}
            awards={awards}
            currentWeek={currentWeek}
            onOpenCheckIn={() => setIsCheckInOpen(true)}
            onOpenAICoachWithParticipant={handleOpenAICoachWithParticipant}
            onExportAllExcel={handleExportFullWorkbook}
          />
        )}

        {activeTab === 'registration' && (
          <RegistrationTab
            participants={participants}
            onAddParticipant={() => {
              setParticipantToEdit(null);
              setIsParticipantModalOpen(true);
            }}
            onEditParticipant={handleEditParticipant}
            onDeleteParticipant={handleDeleteParticipant}
            onEmptyParticipants={handleEmptyParticipants}
            onResetToBaseline={handleResetToBaseline}
          />
        )}

        {activeTab === 'inbody' && (
          <InBodyTrackingTab
            inBodyRecords={inBodyRecords}
            participants={participants}
            currentWeek={currentWeek}
            onAddInBodyRecord={handleSaveInBodyRecord}
            onDeleteInBodyRecord={handleDeleteInBodyRecord}
            onOpenNewScanModal={() => setIsInBodyScanModalOpen(true)}
          />
        )}

        {activeTab === 'habits' && (
          <HabitTrackerTab
            habitRecords={habitRecords}
            participants={participants}
            currentWeek={currentWeek}
            onToggleHabit={handleToggleHabit}
            onAddHabitRecord={handleAddHabitRecord}
          />
        )}

        {activeTab === 'exercise' && (
          <ExerciseTrackerTab
            exerciseRecords={exerciseRecords}
            participants={participants}
            currentWeek={currentWeek}
            onAddExerciseRecord={handleAddExerciseRecord}
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionTrackerTab
            nutritionRecords={nutritionRecords}
            participants={participants}
            currentWeek={currentWeek}
            onAddNutritionRecord={handleAddNutritionRecord}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardTab
            summaries={summaries}
            awards={awards}
            currentWeek={currentWeek}
            onOpenAICoachWithParticipant={handleOpenAICoachWithParticipant}
          />
        )}

        {activeTab === 'charts' && (
          <ProgressChartsTab
            participants={participants}
            inBodyRecords={inBodyRecords}
            summaries={summaries}
            currentWeek={currentWeek}
            onOpenAICoachWithParticipant={handleOpenAICoachWithParticipant}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-3.5 shrink-0 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 uppercase font-bold tracking-widest gap-2">
        <div>Powered by InBody Dial & Nutrilite</div>
        <div>Criteria: Main: Body Fat Loss (%) • Supporting: Muscle, Visceral, Weight & BMI</div>
        <div>Amway Challenge • Phase 01</div>
      </footer>

      {/* Interactive Modals */}
      <AICoachModal
        isOpen={isAICoachOpen}
        onClose={() => setIsAICoachOpen(false)}
        participants={participants}
        summaries={summaries}
        inBodyRecords={inBodyRecords}
        initialParticipantId={aiCoachParticipantId}
      />

      <WeeklyCheckInModal
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        participants={participants}
        currentWeek={currentWeek}
        onSubmitCheckIn={handleWeeklyCheckInSubmit}
      />

      <ParticipantModal
        isOpen={isParticipantModalOpen}
        onClose={() => {
          setIsParticipantModalOpen(false);
          setParticipantToEdit(null);
        }}
        onSave={handleSaveParticipant}
        participantToEdit={participantToEdit}
        existingCount={participants.length}
      />

      <InBodyScanModal
        isOpen={isInBodyScanModalOpen}
        onClose={() => setIsInBodyScanModalOpen(false)}
        participants={participants}
        currentWeek={currentWeek}
        onSaveScan={handleSaveInBodyRecord}
      />
    </div>
  );
}
