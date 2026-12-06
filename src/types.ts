export type Gender = 'Male' | 'Female' | 'Other';
export type ChallengeGoal = 'Fat Loss' | 'Muscle Gain' | 'Body Recomposition' | 'Health & Vitality';

export interface Participant {
  id: string; // e.g. AM001
  name: string;
  gender: Gender;
  age: number;
  height: number; // in cm
  startingWeight: number; // kg
  startingBodyFat: number; // %
  startingMuscle: number; // kg (Skeletal Muscle Mass)
  startingVisceralFat: number; // level 1-20
  goal: ChallengeGoal;
  avatarColor?: string;
  notes?: string;
  uplinePlatinum?: string;
  active: boolean;
}

export interface InBodyRecord {
  id: string;
  participantId: string;
  week: number; // 0 to 8
  date: string;
  weight: number; // kg
  bodyFatPercent: number; // %
  bodyFatMass?: number; // kg
  muscleMass: number; // kg (SMM)
  visceralFat: number; // level
  bmi?: number;
  bmr?: number;
  inBodyScore?: number; // 0-100 score given by InBody
  measuredConditionsVerified?: boolean; // Sunday AM, fasting, same dial
  notes?: string;
}

export interface DailyHabitRecord {
  id: string;
  participantId: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // Mon, Tue, etc.
  weekNumber: number; // 1 to 8
  waterGoalMet: boolean; // 2.5L - 3L
  proteinGoalMet: boolean; // 1.6-2g/kg or Nutrilite All Plant Protein / BodyKey
  vegetablesFruitMet: boolean; // 3+ servings
  noSugaryDrinkMet: boolean;
  exerciseMet: boolean; // 30+ min
  steps: number;
  sleepHours: number; // 7h+
  noLateSnackMet: boolean;
  notes?: string;
}

export interface ExerciseRecord {
  id: string;
  participantId: string;
  date: string;
  weekNumber: number;
  steps: number;
  walking: boolean;
  cardio: boolean;
  strength: boolean;
  otherExercise: boolean;
  minutes: number;
  exerciseTypeDetails?: string;
}

export interface NutritionRecord {
  id: string;
  participantId: string;
  date: string;
  weekNumber: number;
  proteinGoal: boolean;
  vegetablesFruit: boolean;
  waterGoal: boolean;
  noSugaryDrinks: boolean;
  noLateSnack: boolean;
  nutriliteBodyKeyLogged: boolean;
  notes?: string;
}

export interface WeeklyCheckInSubmission {
  id: string;
  submittedAt: string;
  participantId: string;
  weekNumber: number;
  weight: number;
  bodyFatPercent: number;
  muscleMass: number;
  visceralFat: number;
  avgDailySteps: number;
  exerciseSessionsCount: number;
  waterConsistencyRating: number; // 1 to 5
  nutritionConsistencyRating: number; // 1 to 5
  mood: 'great' | 'neutral' | 'struggling';
  biggestAchievement: string;
  keyChallenge: string;
}

export interface ParticipantScoreSummary {
  participantId: string;
  participantName: string;
  gender: Gender;
  goal: ChallengeGoal;
  
  // Starting & Current Metrics
  startWeight: number;
  currentWeight: number;
  deltaWeight: number;
  
  startBodyFat: number;
  currentBodyFat: number;
  deltaBodyFat: number;
  
  startMuscle: number;
  currentMuscle: number;
  deltaMuscle: number;

  startVisceralFat: number;
  currentVisceralFat: number;
  deltaVisceralFat: number;

  startFatMass: number;
  currentFatMass: number;
  deltaFatMass: number;

  startBMI: number;
  currentBMI: number;
  deltaBMI: number;
  bmiNormalizationGain: number; // positive = moved closer to or into healthy range (18.5-24.9)
  bmiHealthyStatus: 'Normalized' | 'Healthy Range' | 'Improved' | 'Maintained' | 'Away from Range';

  // Official InBody-Only Guidelines & Scoring Criteria (100% InBody Dial)
  bodyFatLossPercent: number;         // Main Criterion: startBodyFat - currentBodyFat (positive = loss)
  bodyFatRelativeLossPercent: number; // Relative % drop from baseline body fat
  bodyFatLossScore: number;           // Max 60 (Main Criterion)
  muscleMassScore: number;            // Max 15 (Supporting: increases or maintenance)
  visceralFatScore: number;           // Max 10 (Supporting: reductions ideal)
  weightContextScore: number;         // Max 7.5 (Supporting: weight in context with BF & SMM)
  bmiNormalizationScore: number;      // Max 7.5 (Supporting: normalization toward 18.5-24.9)
  supportingCriteriaScore: number;    // Max 40 (sum of 4 Supporting Criteria)
  inBodyTotalScore: number;           // Max 100 (Main + Supporting InBody Score)

  rank: number;
  improvementPercentage: number;
  inBodyScansCompleted: number;
  hasBaselineAndFinal: boolean;
  maxWeeksCompleted?: number;
  hasCompleted8Weeks?: boolean;
}

export type AwardType = 
  | 'body_transformation_champion' // Main Criterion Winner: Highest Body Fat Loss (%)
  | 'muscle_champion'              // Greatest skeletal muscle gain/preservation
  | 'fat_loss_champion'            // Greatest relative BF% & fat mass drop
  | 'visceral_bmi_champion'        // Best visceral fat reduction & BMI normalization
  | 'most_improved';               // Best balanced supporting InBody recomposition

export interface AwardWinner {
  award: AwardType;
  title: string;
  subtitle: string;
  iconName: string;
  badgeColor: string;
  participantId: string;
  participantName: string;
  highlightMetric: string;
  description: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'registration'
  | 'inbody'
  | 'habits'
  | 'exercise'
  | 'nutrition'
  | 'leaderboard'
  | 'charts';
