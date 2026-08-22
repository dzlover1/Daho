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

  // 100-Point System Breakdown
  inBodyImprovementPoints: number; // max 30
  nutritionHabitPoints: number;    // max 25
  exercisePoints: number;          // max 20
  waterPoints: number;             // max 10
  dailyConsistencyPoints: number;  // max 10
  weeklyCheckInPoints: number;     // max 5
  totalWeekPoints: number;         // sum (max 100)

  // 4-Pillar Transformation Score (0-100)
  bodyCompScore: number;    // 40% weight
  habitsScore: number;      // 30% weight
  exerciseScore: number;    // 20% weight
  consistencyScore: number; // 10% weight
  transformationScore: number; // 40% BC + 30% H + 20% E + 10% C

  rank: number;
  improvementPercentage: number;
  checkInCount: number; // out of current weeks
  consistencyRate: number; // %
}

export type AwardType = 
  | 'body_transformation_champion' // Best overall composite
  | 'muscle_champion'              // Greatest muscle gain/preservation
  | 'fat_loss_champion'            // Greatest body fat % drop
  | 'consistency_champion'         // 100% check-ins + top habit completion
  | 'most_improved';               // Best handicap improvement relative to baseline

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
