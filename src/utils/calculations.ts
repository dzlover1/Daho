import { 
  Participant, 
  InBodyRecord, 
  DailyHabitRecord, 
  ExerciseRecord, 
  NutritionRecord,
  WeeklyCheckInSubmission, 
  ParticipantScoreSummary,
  AwardWinner 
} from '../types';

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function calculateBodyFatMass(weightKg: number, bodyFatPercent: number): number {
  if (!weightKg || !bodyFatPercent) return 0;
  return Number(((weightKg * bodyFatPercent) / 100).toFixed(1));
}

export function calculateBMR(muscleMassKg: number, weightKg: number, gender: string, age: number): number {
  // Using Katch-McArdle when muscle mass is known, else Mifflin-St Jeor
  if (muscleMassKg > 0) {
    return Math.round(370 + 21.6 * muscleMassKg);
  }
  if (gender === 'Male') {
    return Math.round(10 * weightKg + 6.25 * 175 - 5 * age + 5);
  }
  return Math.round(10 * weightKg + 6.25 * 162 - 5 * age - 161);
}

export function calculateInBodyHealthScore(
  weight: number,
  bodyFatPercent: number,
  muscleMass: number,
  visceralFat: number,
  gender: string
): number {
  // Base 70
  let score = 70;
  
  // Body fat bonus/penalty based on healthy ranges (M: 10-20%, F: 18-28%)
  const idealBfMin = gender === 'Male' ? 12 : 20;
  const idealBfMax = gender === 'Male' ? 18 : 26;
  
  if (bodyFatPercent >= idealBfMin && bodyFatPercent <= idealBfMax) {
    score += 15;
  } else if (bodyFatPercent < idealBfMin) {
    score += 10;
  } else {
    const excess = bodyFatPercent - idealBfMax;
    score -= Math.min(25, excess * 1.2);
  }

  // Visceral fat penalty (ideal <= 8)
  if (visceralFat <= 5) score += 10;
  else if (visceralFat <= 8) score += 5;
  else score -= (visceralFat - 8) * 2;

  // Muscle ratio bonus (Muscle / Weight)
  const muscleRatio = (muscleMass / weight);
  if (muscleRatio > 0.42) score += 10;
  else if (muscleRatio > 0.36) score += 5;

  return Math.max(40, Math.min(100, Math.round(score)));
}

/**
 * Calculates full participant summary scores and rankings for the challenge
 */
export function calculateChallengeSummaries(
  participants: Participant[],
  inBodyRecords: InBodyRecord[],
  habitRecords: DailyHabitRecord[],
  exerciseRecords: ExerciseRecord[],
  nutritionRecords: NutritionRecord[],
  currentWeek: number = 4,
  checkIns: WeeklyCheckInSubmission[] = []
): ParticipantScoreSummary[] {
  const summaries: ParticipantScoreSummary[] = participants
    .filter(p => p.active)
    .map(p => {
      const pInBody = inBodyRecords
        .filter(r => r.participantId === p.id)
        .sort((a, b) => a.week - b.week);

      const baselineRecord = pInBody.find(r => r.week === 0) || {
        weight: p.startingWeight,
        bodyFatPercent: p.startingBodyFat,
        muscleMass: p.startingMuscle,
        visceralFat: p.startingVisceralFat,
      };

      // Latest record up to current week
      const latestRecord = [...pInBody]
        .reverse()
        .find(r => r.week <= currentWeek) || baselineRecord;

      const startWeight = baselineRecord.weight || p.startingWeight;
      const currentWeight = latestRecord.weight || p.startingWeight;
      const deltaWeight = Number((currentWeight - startWeight).toFixed(1));

      const startBodyFat = baselineRecord.bodyFatPercent || p.startingBodyFat;
      const currentBodyFat = latestRecord.bodyFatPercent || p.startingBodyFat;
      const deltaBodyFat = Number((currentBodyFat - startBodyFat).toFixed(1));

      const startMuscle = baselineRecord.muscleMass || p.startingMuscle;
      const currentMuscle = latestRecord.muscleMass || p.startingMuscle;
      const deltaMuscle = Number((currentMuscle - startMuscle).toFixed(1));

      const startVisceralFat = baselineRecord.visceralFat || p.startingVisceralFat;
      const currentVisceralFat = latestRecord.visceralFat || p.startingVisceralFat;
      const deltaVisceralFat = Number((currentVisceralFat - startVisceralFat).toFixed(1));

      const startFatMass = calculateBodyFatMass(startWeight, startBodyFat);
      const currentFatMass = calculateBodyFatMass(currentWeight, currentBodyFat);
      const deltaFatMass = Number((currentFatMass - startFatMass).toFixed(1));

      // Habits stats
      const pHabits = habitRecords.filter(h => h.participantId === p.id);
      const totalHabitsTracked = pHabits.length;
      let habitScoreSum = 0;
      let waterMetCount = 0;
      let proteinMetCount = 0;
      let exerciseMetCount = 0;

      pHabits.forEach(h => {
        let dayScore = 0;
        if (h.waterGoalMet) { dayScore += 1.5; waterMetCount++; }
        if (h.proteinGoalMet) { dayScore += 2; proteinMetCount++; }
        if (h.vegetablesFruitMet) dayScore += 1.5;
        if (h.noSugaryDrinkMet) dayScore += 1.5;
        if (h.exerciseMet || h.steps >= 8000) { dayScore += 2; exerciseMetCount++; }
        if (h.sleepHours >= 7) dayScore += 1;
        if (h.noLateSnackMet) dayScore += 0.5;
        habitScoreSum += Math.min(10, dayScore);
      });

      const avgDailyHabitScore = totalHabitsTracked > 0 ? (habitScoreSum / totalHabitsTracked) : 7.5; // /10

      // Exercise points (max 20 pts/week)
      const pExercises = exerciseRecords.filter(e => e.participantId === p.id);
      const avgExerciseMinutes = pExercises.length > 0
        ? pExercises.reduce((sum, e) => sum + e.minutes, 0) / pExercises.length
        : 35;
      const avgSteps = pExercises.length > 0
        ? pExercises.reduce((sum, e) => sum + e.steps, 0) / pExercises.length
        : 7500;

      // Check-ins count
      const pCheckIns = checkIns.filter(c => c.participantId === p.id);
      const checkInCount = pCheckIns.length;
      const expectedCheckIns = Math.max(1, currentWeek);
      const consistencyRate = Math.min(100, Math.round((checkInCount / expectedCheckIns) * 100));

      // 100-Point weekly score model breakdown
      // 1. InBody Improvement (max 30 pts)
      let inBodyPts = 20; // baseline good faith
      // BF% reduction: each 0.5% lost = +2 pts (max +8)
      if (deltaBodyFat < 0) {
        inBodyPts += Math.min(6, Math.abs(deltaBodyFat) * 2.5);
      }
      // Muscle gain/maintenance: each 0.2kg gained = +2 pts (max +4)
      if (deltaMuscle > 0) {
        inBodyPts += Math.min(4, deltaMuscle * 8);
      } else if (deltaMuscle >= -0.3) {
        inBodyPts += 2; // muscle maintained while losing fat is great
      }
      // Visceral fat drop: each level dropped = +2 pts
      if (deltaVisceralFat < 0) {
        inBodyPts += Math.min(4, Math.abs(deltaVisceralFat) * 2);
      }
      const inBodyImprovementPoints = Number(Math.min(30, Math.max(10, inBodyPts)).toFixed(1));

      // 2. Nutrition habits (max 25 pts)
      const pNutri = nutritionRecords.filter(n => n.participantId === p.id);
      let nutritionCompliance = 0.8;
      if (pNutri.length > 0) {
        const metCount = pNutri.reduce((sum, n) => 
          sum + (n.proteinGoal ? 1 : 0) + (n.vegetablesFruit ? 1 : 0) + (n.noSugaryDrinks ? 1 : 0) + (n.noLateSnack ? 1 : 0), 0);
        nutritionCompliance = metCount / (pNutri.length * 4);
      }
      const nutritionHabitPoints = Number((nutritionCompliance * 25).toFixed(1));

      // 3. Exercise points (max 20 pts)
      let exercisePts = 0;
      if (avgSteps >= 10000) exercisePts += 8;
      else if (avgSteps >= 7000) exercisePts += 5;
      else exercisePts += 3;

      if (avgExerciseMinutes >= 45) exercisePts += 8;
      else if (avgExerciseMinutes >= 30) exercisePts += 6;
      else exercisePts += 3;

      const hasStrength = pExercises.some(e => e.strength);
      if (hasStrength) exercisePts += 4;
      else exercisePts += 2;
      const exercisePoints = Number(Math.min(20, exercisePts).toFixed(1));

      // 4. Water points (max 10 pts)
      const waterRate = totalHabitsTracked > 0 ? (waterMetCount / totalHabitsTracked) : 0.85;
      const waterPoints = Number((waterRate * 10).toFixed(1));

      // 5. Daily consistency (max 10 pts)
      const dailyConsistencyPoints = Number(Math.min(10, avgDailyHabitScore).toFixed(1));

      // 6. Weekly check-in (max 5 pts)
      const weeklyCheckInPoints = checkInCount >= currentWeek ? 5 : Math.round((checkInCount / Math.max(1, currentWeek)) * 5);

      const totalWeekPoints = Number(
        (inBodyImprovementPoints + nutritionHabitPoints + exercisePoints + waterPoints + dailyConsistencyPoints + weeklyCheckInPoints).toFixed(1)
      );

      // --- 4-Pillar Transformation Score (0-100) ---
      // 1. Body Composition (40% weight):
      // Evaluates Fat Loss % + Muscle retention ratio + Visceral reduction
      let bcScore = 75;
      if (startBodyFat > 0) {
        const bfRelativeDrop = ((startBodyFat - currentBodyFat) / startBodyFat) * 100;
        bcScore += bfRelativeDrop * 1.5;
      }
      if (deltaMuscle > 0) bcScore += deltaMuscle * 10;
      if (deltaVisceralFat < 0) bcScore += Math.abs(deltaVisceralFat) * 4;
      const bodyCompScore = Math.min(100, Math.max(50, Number(bcScore.toFixed(1))));

      // 2. Healthy Habits (30% weight)
      const habitsScore = Math.min(100, Math.max(40, Number((avgDailyHabitScore * 10).toFixed(1))));

      // 3. Exercise (20% weight)
      const exerciseScore = Math.min(100, Math.max(40, Number((exercisePoints * 5).toFixed(1))));

      // 4. Consistency (10% weight)
      const consistencyScore = Math.min(100, Math.max(30, consistencyRate));

      // Final Transformation Score Formula:
      // Transformation Score = 40% Body Composition + 30% Habits + 20% Exercise + 10% Consistency
      const transformationScore = Number(
        (bodyCompScore * 0.40 + habitsScore * 0.30 + exerciseScore * 0.20 + consistencyScore * 0.10).toFixed(1)
      );

      // Overall improvement percentage vs baseline
      const improvementPercentage = Number(
        ((Math.abs(deltaBodyFat) / Math.max(1, startBodyFat) * 60) + 
         (Math.max(0, deltaMuscle) / Math.max(1, startMuscle) * 40)).toFixed(1)
      );

      return {
        participantId: p.id,
        participantName: p.name,
        gender: p.gender,
        goal: p.goal,
        startWeight,
        currentWeight,
        deltaWeight,
        startBodyFat,
        currentBodyFat,
        deltaBodyFat,
        startMuscle,
        currentMuscle,
        deltaMuscle,
        startVisceralFat,
        currentVisceralFat,
        deltaVisceralFat,
        startFatMass,
        currentFatMass,
        deltaFatMass,
        inBodyImprovementPoints,
        nutritionHabitPoints,
        exercisePoints,
        waterPoints,
        dailyConsistencyPoints,
        weeklyCheckInPoints,
        totalWeekPoints,
        bodyCompScore,
        habitsScore,
        exerciseScore,
        consistencyScore,
        transformationScore,
        rank: 1,
        improvementPercentage,
        checkInCount,
        consistencyRate,
      };
    });

  // Sort by Transformation Score descending to assign ranks
  summaries.sort((a, b) => b.transformationScore - a.transformationScore);
  summaries.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  return summaries;
}

/**
 * Computes the 5 Special Challenge Award Winners based on the challenge criteria:
 * 1. 🥇 Body Transformation Champion (Best overall composite improvement)
 * 2. 💪 Muscle Champion (Greatest improvement/maintenance of skeletal muscle)
 * 3. 🔥 Fat Loss Champion (Greatest drop in body fat % & mass)
 * 4. 📅 Consistency Champion (Best attendance + habit tracking + 100% check-ins)
 * 5. 🚀 Most Improved (Proportional improvement relative to starting baseline)
 */
export function determineAwardWinners(summaries: ParticipantScoreSummary[]): AwardWinner[] {
  if (summaries.length === 0) return [];

  // 1. Body Transformation Champion -> Highest transformationScore
  const overallChamp = [...summaries].sort((a, b) => b.transformationScore - a.transformationScore)[0];

  // 2. Muscle Champion -> Highest deltaMuscle
  const muscleChamp = [...summaries].sort((a, b) => b.deltaMuscle - a.deltaMuscle)[0];

  // 3. Fat Loss Champion -> Greatest negative deltaBodyFat (lowest number)
  const fatLossChamp = [...summaries].sort((a, b) => a.deltaBodyFat - b.deltaBodyFat)[0];

  // 4. Consistency Champion -> Highest consistency rate + habit score
  const consistencyChamp = [...summaries].sort((a, b) => {
    if (b.consistencyRate !== a.consistencyRate) return b.consistencyRate - a.consistencyRate;
    return b.habitsScore - a.habitsScore;
  })[0];

  // 5. Most Improved -> Highest relative proportional improvement vs starting baseline
  const mostImprovedChamp = [...summaries].sort((a, b) => b.improvementPercentage - a.improvementPercentage)[0];

  return [
    {
      award: 'body_transformation_champion',
      title: 'Body Transformation Champion',
      subtitle: 'Best Overall Body Composition & Holistic Health Score',
      iconName: 'Trophy',
      badgeColor: 'from-amber-500 to-yellow-600',
      participantId: overallChamp.participantId,
      participantName: overallChamp.participantName,
      highlightMetric: `${overallChamp.transformationScore} pts Transformation Score`,
      description: `Excellence across all 4 pillars with ${overallChamp.deltaBodyFat}% body fat delta and ${overallChamp.deltaMuscle > 0 ? '+' : ''}${overallChamp.deltaMuscle}kg muscle mass!`,
    },
    {
      award: 'muscle_champion',
      title: 'Muscle Champion',
      subtitle: 'Greatest Skeletal Muscle Mass Improvement & Preservation',
      iconName: 'Dumbbell',
      badgeColor: 'from-emerald-500 to-teal-600',
      participantId: muscleChamp.participantId,
      participantName: muscleChamp.participantName,
      highlightMetric: `${muscleChamp.deltaMuscle > 0 ? '+' : ''}${muscleChamp.deltaMuscle} kg Skeletal Muscle`,
      description: `Maintained high protein intake and consistent resistance workouts to stimulate peak lean tissue growth.`,
    },
    {
      award: 'fat_loss_champion',
      title: 'Fat Loss Champion',
      subtitle: 'Greatest Reduction in Body Fat % & Visceral Fat Level',
      iconName: 'Flame',
      badgeColor: 'from-rose-500 to-orange-600',
      participantId: fatLossChamp.participantId,
      participantName: fatLossChamp.participantName,
      highlightMetric: `${fatLossChamp.deltaBodyFat}% Body Fat (${fatLossChamp.deltaFatMass} kg fat mass)`,
      description: `Exceptional reduction in total adiposity while protecting lean metabolic rate.`,
    },
    {
      award: 'consistency_champion',
      title: 'Consistency Champion',
      subtitle: 'Flawless Daily Habit Tracking & 100% InBody Check-Ins',
      iconName: 'CalendarCheck',
      badgeColor: 'from-indigo-500 to-blue-600',
      participantId: consistencyChamp.participantId,
      participantName: consistencyChamp.participantName,
      highlightMetric: `${consistencyChamp.consistencyRate}% Check-In Rate | ${consistencyChamp.habitsScore}/100 Habits`,
      description: `Never missed a Sunday morning InBody measurement or daily water & nutrition check-off.`,
    },
    {
      award: 'most_improved',
      title: 'Most Improved Participant',
      subtitle: 'Greatest Proportional Progress Relative to Starting Baseline',
      iconName: 'Rocket',
      badgeColor: 'from-purple-500 to-violet-600',
      participantId: mostImprovedChamp.participantId,
      participantName: mostImprovedChamp.participantName,
      highlightMetric: `+${mostImprovedChamp.improvementPercentage}% Proportional Baseline Jump`,
      description: `Proved that true transformation is about personal progress and breaking previous barriers.`,
    },
  ];
}

export const calculateAwardWinners = determineAwardWinners;
