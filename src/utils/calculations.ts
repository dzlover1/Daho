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

export function distanceFromHealthyBMI(bmi: number): number {
  if (!bmi || bmi <= 0) return 0;
  if (bmi < 18.5) return Number((18.5 - bmi).toFixed(2));
  if (bmi > 24.9) return Number((bmi - 24.9).toFixed(2));
  return 0; // Healthy BMI range: 18.5 - 24.9
}

export function compareInBodyRank(a: ParticipantScoreSummary, b: ParticipantScoreSummary): number {
  // Primary Deciding Factor: Highest Body Fat Loss (%)
  if (b.bodyFatLossPercent !== a.bodyFatLossPercent) {
    return b.bodyFatLossPercent - a.bodyFatLossPercent;
  }
  // Tie-breaker 1: Supporting Criteria InBody Score (Muscle, Visceral, Weight context, BMI)
  if (b.supportingCriteriaScore !== a.supportingCriteriaScore) {
    return b.supportingCriteriaScore - a.supportingCriteriaScore;
  }
  // Tie-breaker 2: Skeletal Muscle Mass Gain / Maintenance
  if (b.deltaMuscle !== a.deltaMuscle) {
    return b.deltaMuscle - a.deltaMuscle;
  }
  // Tie-breaker 3: Visceral Fat Reduction
  if (a.deltaVisceralFat !== b.deltaVisceralFat) {
    return a.deltaVisceralFat - b.deltaVisceralFat;
  }
  // Tie-breaker 4: BMI Normalization toward healthy range
  return b.bmiNormalizationGain - a.bmiNormalizationGain;
}

/**
 * Calculates participant summary scores and official rankings strictly using
 * InBody Dial measurements (no habit, nutrition, exercise, water, or check-in points).
 *
 * Main Criterion: Highest Body Fat Loss (%)
 * Supporting Criteria: Muscle Mass, Visceral Fat, Body Weight context, BMI normalization
 */
export function calculateChallengeSummaries(
  participants: Participant[],
  inBodyRecords: InBodyRecord[],
  _habitRecords: DailyHabitRecord[] = [],
  _exerciseRecords: ExerciseRecord[] = [],
  _nutritionRecords: NutritionRecord[] = [],
  currentWeek: number = 8,
  _checkIns: WeeklyCheckInSubmission[] = []
): ParticipantScoreSummary[] {
  const summaries: ParticipantScoreSummary[] = participants
    .filter(p => p.active !== false)
    .map(p => {
      const pInBody = inBodyRecords
        .filter(r => r.participantId === p.id)
        .sort((a, b) => a.week - b.week);

      const baselineRecord = pInBody.find(r => r.week === 0);
      const baseline = baselineRecord || {
        weight: p.startingWeight,
        bodyFatPercent: p.startingBodyFat,
        muscleMass: p.startingMuscle,
        visceralFat: p.startingVisceralFat,
        bmi: calculateBMI(p.startingWeight, p.height),
      };

      // Latest InBody record up to current week
      const latestRecord = [...pInBody]
        .reverse()
        .find(r => r.week <= currentWeek) || baseline;

      const startWeight = baseline.weight || p.startingWeight;
      const currentWeight = latestRecord.weight || p.startingWeight;
      const deltaWeight = Number((currentWeight - startWeight).toFixed(1));

      const startBodyFat = baseline.bodyFatPercent || p.startingBodyFat;
      const currentBodyFat = latestRecord.bodyFatPercent || p.startingBodyFat;
      const deltaBodyFat = Number((currentBodyFat - startBodyFat).toFixed(1));
      const bodyFatLossPercent = Number((startBodyFat - currentBodyFat).toFixed(1));
      const bodyFatRelativeLossPercent = startBodyFat > 0
        ? Number(((bodyFatLossPercent / startBodyFat) * 100).toFixed(1))
        : 0;

      const startMuscle = baseline.muscleMass || p.startingMuscle;
      const currentMuscle = latestRecord.muscleMass || p.startingMuscle;
      const deltaMuscle = Number((currentMuscle - startMuscle).toFixed(1));

      const startVisceralFat = baseline.visceralFat || p.startingVisceralFat;
      const currentVisceralFat = latestRecord.visceralFat || p.startingVisceralFat;
      const deltaVisceralFat = Number((currentVisceralFat - startVisceralFat).toFixed(1));

      const startFatMass = calculateBodyFatMass(startWeight, startBodyFat);
      const currentFatMass = calculateBodyFatMass(currentWeight, currentBodyFat);
      const deltaFatMass = Number((currentFatMass - startFatMass).toFixed(1));

      // BMI calculation & healthy range normalization (18.5 - 24.9)
      const startBMI = p.height > 0 ? calculateBMI(startWeight, p.height) : ((baseline as InBodyRecord).bmi || 0);
      const currentBMI = p.height > 0 ? calculateBMI(currentWeight, p.height) : ((latestRecord as InBodyRecord).bmi || 0);
      const deltaBMI = Number((currentBMI - startBMI).toFixed(1));
      const startBmiDist = distanceFromHealthyBMI(startBMI);
      const currBmiDist = distanceFromHealthyBMI(currentBMI);
      const bmiNormalizationGain = Number((startBmiDist - currBmiDist).toFixed(1));

      let bmiHealthyStatus: ParticipantScoreSummary['bmiHealthyStatus'] = 'Maintained';
      if (startBmiDist > 0 && currBmiDist === 0) {
        bmiHealthyStatus = 'Normalized';
      } else if (currBmiDist === 0) {
        bmiHealthyStatus = 'Healthy Range';
      } else if (bmiNormalizationGain > 0) {
        bmiHealthyStatus = 'Improved';
      } else if (bmiNormalizationGain < 0) {
        bmiHealthyStatus = 'Away from Range';
      }

      // --- Strictly InBody Dial Scoring Criteria (Max 100, Zero non-InBody points) ---
      // 1. Main Criterion: Highest Body Fat Loss (%) (Max 60 pts)
      const rawBfScore = bodyFatLossPercent > 0
        ? 15 + bodyFatLossPercent * 4.5
        : 15 + bodyFatLossPercent * 2.5;
      const bodyFatLossScore = Number(Math.min(60, Math.max(0, rawBfScore)).toFixed(1));

      // 2. Supporting Criterion 1: Muscle Mass — increases or maintenance rewarded (Max 15 pts)
      let rawMuscleScore = 10;
      if (deltaMuscle > 0) {
        rawMuscleScore = Math.min(15, 10 + deltaMuscle * 2.5);
      } else if (deltaMuscle >= -0.3) {
        rawMuscleScore = 10; // muscle preserved while losing fat
      } else {
        rawMuscleScore = Math.max(0, 10 + deltaMuscle * 2);
      }
      const muscleMassScore = Number(rawMuscleScore.toFixed(1));

      // 3. Supporting Criterion 2: Visceral Fat — reductions ideal (Max 10 pts)
      let rawVisceralScore = 5;
      if (deltaVisceralFat < 0) {
        rawVisceralScore = Math.min(10, 5 + Math.abs(deltaVisceralFat) * 2.5);
      } else if (deltaVisceralFat === 0) {
        rawVisceralScore = currentVisceralFat <= 9 ? 5 : 3;
      } else {
        rawVisceralScore = Math.max(0, 4 - deltaVisceralFat * 2);
      }
      const visceralFatScore = Number(rawVisceralScore.toFixed(1));

      // 4. Supporting Criterion 3: Body Weight in context with Body Fat & Muscle Mass (Max 7.5 pts)
      let rawWeightContext = 2.5;
      if (bodyFatLossPercent > 0 && deltaMuscle >= -0.3) {
        // Ideal fat loss with muscle preservation or lean gain
        rawWeightContext = deltaWeight <= 0 ? 7.5 : 6.0;
      } else if (bodyFatLossPercent > 0 && deltaWeight < 0) {
        // Fat loss & weight loss with partial muscle drop
        rawWeightContext = 4.5;
      } else if (deltaWeight < 0 && bodyFatLossPercent <= 0) {
        // Weight dropped without fat % reduction
        rawWeightContext = 1.5;
      } else if (bodyFatLossPercent < 0 && deltaMuscle < 0) {
        rawWeightContext = 0;
      }
      const weightContextScore = Number(rawWeightContext.toFixed(1));

      // 5. Supporting Criterion 4: BMI normalization or improvement toward healthy range (Max 7.5 pts)
      let rawBmiScore = 2.5;
      if (currBmiDist === 0) {
        rawBmiScore = 7.5; // Healthy range (18.5-24.9) achieved or maintained
      } else if (bmiNormalizationGain > 0) {
        rawBmiScore = Math.min(7.5, 3 + bmiNormalizationGain * 2);
      } else if (bmiNormalizationGain < 0) {
        rawBmiScore = Math.max(0, 2 + bmiNormalizationGain * 2);
      }
      const bmiNormalizationScore = Number(rawBmiScore.toFixed(1));

      const supportingCriteriaScore = Number(
        (muscleMassScore + visceralFatScore + weightContextScore + bmiNormalizationScore).toFixed(1)
      );
      const inBodyTotalScore = Number((bodyFatLossScore + supportingCriteriaScore).toFixed(1));

      // Overall improvement percentage vs baseline (strictly InBody fat loss + muscle gain)
      const fatLossPercentBonus = bodyFatLossPercent > 0 ? (bodyFatLossPercent / Math.max(1, startBodyFat) * 60) : 0;
      const muscleGainPercentBonus = deltaMuscle > 0 ? (deltaMuscle / Math.max(1, startMuscle) * 40) : 0;
      const improvementPercentage = Number((fatLossPercentBonus + muscleGainPercentBonus).toFixed(1));

      // Check all InBody records logged for this participant (must fill up all 8 weeks: Wk 1 to Wk 8)
      const uniqueWeeksLogged = Array.from(new Set(pInBody.map(r => r.week)));
      const completedChallengeWeeks = [1, 2, 3, 4, 5, 6, 7, 8].filter(w => uniqueWeeksLogged.includes(w));
      const maxWeeksCompleted = completedChallengeWeeks.length;
      const hasCompleted8Weeks = completedChallengeWeeks.length === 8;
      const hasBaselineAndFinal = (uniqueWeeksLogged.includes(0) || p.startingBodyFat > 0) && hasCompleted8Weeks;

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
        startBMI,
        currentBMI,
        deltaBMI,
        bmiNormalizationGain,
        bmiHealthyStatus,
        bodyFatLossPercent,
        bodyFatRelativeLossPercent,
        bodyFatLossScore,
        muscleMassScore,
        visceralFatScore,
        weightContextScore,
        bmiNormalizationScore,
        supportingCriteriaScore,
        inBodyTotalScore,
        rank: 1,
        improvementPercentage,
        inBodyScansCompleted: pInBody.length,
        hasBaselineAndFinal,
        maxWeeksCompleted,
        hasCompleted8Weeks,
      };
    });

  // Official Ranking: Strictly decided by Highest Body Fat Loss (%) as Main Criterion,
  // with Supporting InBody Criteria as tie-breakers
  summaries.sort(compareInBodyRank);
  summaries.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  return summaries;
}

/**
 * Computes the 5 Challenge Award Winners strictly from InBody Dial measurements:
 * 1. 🥇 InBody Challenge Champion (Main Criterion: Highest Body Fat Loss %)
 * 2. 🔥 Fat Loss Champion (Greatest Pure Fat Mass & Relative Body Fat Reduction)
 * 3. 💪 Muscle Mass Champion (Greatest Skeletal Muscle Mass Gain & Preservation)
 * 4. 📉 Visceral Fat & BMI Champion (Greatest Visceral Fat Reduction & BMI Normalization)
 * 5. ⚖️ Body Recomposition Champion (Best Balanced Supporting InBody Criteria Score)
 */
export function determineAwardWinners(summaries: ParticipantScoreSummary[]): AwardWinner[] {
  if (summaries.length === 0) return [];

  // 1. InBody Overall Champion -> Main Criterion: Highest Body Fat Loss (%)
  const overallChamp = [...summaries].sort(compareInBodyRank)[0];

  // 2. Fat Loss Champion -> Greatest Relative Body Fat % Drop (with pure fat mass loss tie-break)
  const fatLossChamp = [...summaries].sort((a, b) => {
    if (b.bodyFatRelativeLossPercent !== a.bodyFatRelativeLossPercent) {
      return b.bodyFatRelativeLossPercent - a.bodyFatRelativeLossPercent;
    }
    return a.deltaFatMass - b.deltaFatMass;
  })[0];

  // 3. Muscle Mass Champion -> Highest deltaMuscle (increases & preservation rewarded)
  const muscleChamp = [...summaries].sort((a, b) => {
    if (b.deltaMuscle !== a.deltaMuscle) return b.deltaMuscle - a.deltaMuscle;
    return b.bodyFatLossPercent - a.bodyFatLossPercent;
  })[0];

  // 4. Visceral Fat & BMI Champion -> Greatest Visceral Drop + BMI Normalization score
  const visceralBmiChamp = [...summaries].sort((a, b) => {
    const aScore = a.visceralFatScore + a.bmiNormalizationScore;
    const bScore = b.visceralFatScore + b.bmiNormalizationScore;
    if (bScore !== aScore) return bScore - aScore;
    if (a.deltaVisceralFat !== b.deltaVisceralFat) return a.deltaVisceralFat - b.deltaVisceralFat;
    return b.bmiNormalizationGain - a.bmiNormalizationGain;
  })[0];

  // 5. Body Recomposition Champion -> Highest Supporting Criteria Score (Muscle + Visceral + Weight Context + BMI)
  const recompChamp = [...summaries].sort((a, b) => {
    if (b.supportingCriteriaScore !== a.supportingCriteriaScore) {
      return b.supportingCriteriaScore - a.supportingCriteriaScore;
    }
    return b.bodyFatLossPercent - a.bodyFatLossPercent;
  })[0];

  return [
    {
      award: 'body_transformation_champion',
      title: 'InBody Overall Champion',
      subtitle: 'Main Criterion: Highest Body Fat Loss (%)',
      iconName: 'Trophy',
      badgeColor: 'from-amber-500 to-yellow-600',
      participantId: overallChamp.participantId,
      participantName: overallChamp.participantName,
      highlightMetric: `-${overallChamp.bodyFatLossPercent}% Body Fat (${overallChamp.startBodyFat}% → ${overallChamp.currentBodyFat}%)`,
      description: `Decided strictly by InBody Dial measurements: led the challenge in Body Fat % reduction with ${overallChamp.deltaMuscle >= 0 ? '+' : ''}${overallChamp.deltaMuscle} kg muscle & BMI ${overallChamp.currentBMI}.`,
    },
    {
      award: 'fat_loss_champion',
      title: 'Fat Loss Champion',
      subtitle: 'Greatest Relative Body Fat % & Fat Mass Reduction',
      iconName: 'Flame',
      badgeColor: 'from-rose-500 to-orange-600',
      participantId: fatLossChamp.participantId,
      participantName: fatLossChamp.participantName,
      highlightMetric: `${fatLossChamp.bodyFatRelativeLossPercent}% Rel. BF Drop (${fatLossChamp.deltaFatMass} kg fat)`,
      description: `Achieved ${fatLossChamp.startBodyFat}% → ${fatLossChamp.currentBodyFat}% body fat while transforming overall body composition.`,
    },
    {
      award: 'muscle_champion',
      title: 'Muscle Mass Champion',
      subtitle: 'Supporting Criterion: Skeletal Muscle Increase & Maintenance',
      iconName: 'Dumbbell',
      badgeColor: 'from-emerald-500 to-teal-600',
      participantId: muscleChamp.participantId,
      participantName: muscleChamp.participantName,
      highlightMetric: `${muscleChamp.deltaMuscle > 0 ? '+' : ''}${muscleChamp.deltaMuscle} kg Skeletal Muscle`,
      description: `Top InBody Dial skeletal muscle mass gain (${muscleChamp.startMuscle} → ${muscleChamp.currentMuscle} kg) while driving healthy recomposition.`,
    },
    {
      award: 'visceral_bmi_champion',
      title: 'Visceral Fat & BMI Champion',
      subtitle: 'Supporting Criteria: Visceral Drop & Healthy BMI Progress',
      iconName: 'Activity',
      badgeColor: 'from-indigo-500 to-blue-600',
      participantId: visceralBmiChamp.participantId,
      participantName: visceralBmiChamp.participantName,
      highlightMetric: `Visc ${visceralBmiChamp.deltaVisceralFat > 0 ? `+${visceralBmiChamp.deltaVisceralFat}` : visceralBmiChamp.deltaVisceralFat} lvl | BMI ${visceralBmiChamp.startBMI} → ${visceralBmiChamp.currentBMI}`,
      description: `Outstanding internal visceral fat reduction and BMI progress (${visceralBmiChamp.bmiHealthyStatus}) measured on the InBody Dial.`,
    },
    {
      award: 'most_improved',
      title: 'Balanced Recomposition Champion',
      subtitle: 'Supporting Criteria: Muscle, Visceral, Weight & BMI Balance',
      iconName: 'Rocket',
      badgeColor: 'from-purple-500 to-violet-600',
      participantId: recompChamp.participantId,
      participantName: recompChamp.participantName,
      highlightMetric: `${recompChamp.supportingCriteriaScore}/40 Supporting InBody Score`,
      description: `Top balanced InBody progression across muscle (${recompChamp.deltaMuscle >= 0 ? '+' : ''}${recompChamp.deltaMuscle} kg), visceral (${recompChamp.deltaVisceralFat}), weight (${recompChamp.deltaWeight} kg), and BMI (${recompChamp.currentBMI}).`,
    },
  ];
}

export const calculateAwardWinners = determineAwardWinners;
