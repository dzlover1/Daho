import * as XLSX from 'xlsx';
import {
  Participant,
  InBodyRecord,
  DailyHabitRecord,
  ExerciseRecord,
  NutritionRecord,
  ParticipantScoreSummary,
  AwardWinner,
} from '../types';

export function exportChallengeToExcel(
  summaries: ParticipantScoreSummary[],
  participants: Participant[],
  inBodyRecords: InBodyRecord[],
  habitRecords: DailyHabitRecord[],
  exerciseRecords: ExerciseRecord[],
  nutritionRecords: NutritionRecord[],
  awards: AwardWinner[],
  currentWeek: number
) {
  const wb = XLSX.utils.book_new();

  // Tab 1: 🏠 DASHBOARD
  const dashboardData = summaries.map(s => ({
    'Rank': s.rank === 1 ? '🥇 1' : s.rank === 2 ? '🥈 2' : s.rank === 3 ? '🥉 3' : s.rank,
    'Participant ID': s.participantId,
    'Name': s.participantName,
    'Gender': s.gender,
    'Goal': s.goal,
    'Start Weight (kg)': s.startWeight,
    'Current Weight (kg)': s.currentWeight,
    'Δ Weight (kg)': s.deltaWeight > 0 ? `+${s.deltaWeight}` : `${s.deltaWeight}`,
    'Start BF%': `${s.startBodyFat}%`,
    'Current BF%': `${s.currentBodyFat}%`,
    'Δ BF%': s.deltaBodyFat > 0 ? `+${s.deltaBodyFat}%` : `${s.deltaBodyFat}%`,
    'Start Muscle (kg)': s.startMuscle,
    'Current Muscle (kg)': s.currentMuscle,
    'Δ Muscle (kg)': s.deltaMuscle > 0 ? `+${s.deltaMuscle}` : `${s.deltaMuscle}`,
    'Start Visceral': s.startVisceralFat,
    'Current Visceral': s.currentVisceralFat,
    'Δ Visceral': s.deltaVisceralFat > 0 ? `+${s.deltaVisceralFat}` : `${s.deltaVisceralFat}`,
    'Start BMI': s.startBMI,
    'Current BMI': s.currentBMI,
    'Δ BMI': s.deltaBMI > 0 ? `+${s.deltaBMI}` : `${s.deltaBMI}`,
    'BMI Status': s.bmiHealthyStatus,
    'BF% Loss (Main Criterion)': `${s.bodyFatLossPercent}%`,
    'Supporting Score (/40)': s.supportingCriteriaScore,
    'InBody Score (/100)': s.inBodyTotalScore,
    '8-Wk Qualified': s.hasCompleted8Weeks ? 'YES' : 'NO',
  }));
  const wsDashboard = XLSX.utils.json_to_sheet(dashboardData);
  XLSX.utils.book_append_sheet(wb, wsDashboard, '1-DASHBOARD');

  // Tab 2: 📋 PARTICIPANT REGISTRATION
  const regData = participants.map(p => ({
    'Participant ID': p.id,
    'Full Name': p.name,
    'Gender': p.gender,
    'Age': p.age,
    'Height (cm)': p.height,
    'Starting Weight (kg)': p.startingWeight,
    'Starting Body Fat %': `${p.startingBodyFat}%`,
    'Starting Skeletal Muscle (kg)': p.startingMuscle,
    'Starting Visceral Fat': p.startingVisceralFat,
    'Primary Goal': p.goal,
    'Upline Platinum': p.uplinePlatinum || '',
    'Status': p.active !== false ? 'Active' : 'Inactive',
    'Notes': p.notes || '',
  }));
  const wsReg = XLSX.utils.json_to_sheet(regData);
  XLSX.utils.book_append_sheet(wb, wsReg, '2-REGISTRATION');

  // Tab 3: ⚖️ INBODY TRACKING
  const inBodyData = inBodyRecords
    .sort((a, b) => a.participantId.localeCompare(b.participantId) || a.week - b.week)
    .map(r => {
      const p = participants.find(part => part.id === r.participantId);
      return {
        'Date': r.date,
        'Week': `Week ${r.week}`,
        'Participant ID': r.participantId,
        'Name': p?.name || '',
        'Weight (kg)': r.weight,
        'Body Fat %': `${r.bodyFatPercent}%`,
        'Body Fat Mass (kg)': r.bodyFatMass || Number(((r.weight * r.bodyFatPercent) / 100).toFixed(1)),
        'Skeletal Muscle (kg)': r.muscleMass,
        'Visceral Fat Level': r.visceralFat,
        'BMI': r.bmi || '',
        'BMR (kcal)': r.bmr || '',
        'InBody Health Score': r.inBodyScore || '',
        'Condition Verified': r.measuredConditionsVerified ? 'YES (Sunday AM Fasted)' : 'Standard',
        'Notes': r.notes || '',
      };
    });
  const wsInBody = XLSX.utils.json_to_sheet(inBodyData);
  XLSX.utils.book_append_sheet(wb, wsInBody, '3-INBODY_TRACKING');

  // Tab 4: 🥗 DAILY HABIT TRACKER
  const habitData = habitRecords.map(h => {
    const p = participants.find(part => part.id === h.participantId);
    return {
      'Date': h.date,
      'Day': h.dayOfWeek,
      'Week': `Week ${h.weekNumber}`,
      'Participant ID': h.participantId,
      'Name': p?.name || '',
      'Water 2.5L+': h.waterGoalMet ? '✅' : '❌',
      'Protein Target': h.proteinGoalMet ? '✅' : '❌',
      'Veg & Fruit': h.vegetablesFruitMet ? '✅' : '❌',
      'No Sugar Drink': h.noSugaryDrinkMet ? '✅' : '❌',
      'Exercise (30m+)': h.exerciseMet ? '✅' : '❌',
      'Steps': h.steps,
      'Sleep (7h+)': `${h.sleepHours} hrs`,
      'No Late Snack': h.noLateSnackMet ? '✅' : '❌',
      'Daily Score (/10)': (
        (h.waterGoalMet ? 1.5 : 0) +
        (h.proteinGoalMet ? 2 : 0) +
        (h.vegetablesFruitMet ? 1.5 : 0) +
        (h.noSugaryDrinkMet ? 1.5 : 0) +
        (h.exerciseMet || h.steps >= 8000 ? 2 : 0) +
        (h.sleepHours >= 7 ? 1 : 0) +
        (h.noLateSnackMet ? 0.5 : 0)
      ).toFixed(1),
    };
  });
  const wsHabits = XLSX.utils.json_to_sheet(habitData);
  XLSX.utils.book_append_sheet(wb, wsHabits, '4-HABIT_TRACKER');

  // Tab 5: 🏃 EXERCISE TRACKER
  const exData = exerciseRecords.map(e => {
    const p = participants.find(part => part.id === e.participantId);
    const stepPts = e.steps >= 10000 ? 2 : e.steps >= 7000 ? 1 : 0;
    const durPts = e.minutes >= 30 ? 2 : 1;
    const strPts = e.strength ? 1 : 0;
    return {
      'Date': e.date,
      'Week': `Week ${e.weekNumber}`,
      'Participant ID': e.participantId,
      'Name': p?.name || '',
      'Steps': e.steps,
      'Walking': e.walking ? '✅' : '❌',
      'Cardio': e.cardio ? '✅' : '❌',
      'Strength Training': e.strength ? '✅ (+1 pt)' : '❌',
      'Other Activity': e.otherExercise ? '✅' : '❌',
      'Minutes': e.minutes,
      'Points Earned': stepPts + durPts + strPts,
      'Workout Details': e.exerciseTypeDetails || '',
    };
  });
  const wsExercise = XLSX.utils.json_to_sheet(exData);
  XLSX.utils.book_append_sheet(wb, wsExercise, '5-EXERCISE_TRACKER');

  // Tab 6: 🍎 NUTRITION TRACKER
  const nutData = nutritionRecords.map(n => {
    const p = participants.find(part => part.id === n.participantId);
    return {
      'Date': n.date,
      'Week': `Week ${n.weekNumber}`,
      'Participant ID': n.participantId,
      'Name': p?.name || '',
      'Protein Goal Met': n.proteinGoal ? '✅' : '❌',
      'Veg & Fruit Goal Met': n.vegetablesFruit ? '✅' : '❌',
      'Hydration 2.5L+': n.waterGoal ? '✅' : '❌',
      'Zero Sugary Drinks': n.noSugaryDrinks ? '✅' : '❌',
      'No Late Night Snack': n.noLateSnack ? '✅' : '❌',
      'Nutrilite/BodyKey Logged': n.nutriliteBodyKeyLogged ? '✅' : '❌',
      'Notes': n.notes || '',
    };
  });
  const wsNut = XLSX.utils.json_to_sheet(nutData);
  XLSX.utils.book_append_sheet(wb, wsNut, '6-NUTRITION_TRACKER');

  // Tab 7: 🏆 INBODY OFFICIAL RANKING & LEADERBOARD
  const leadData = summaries.map(s => ({
    'Rank': s.rank,
    'Participant': s.participantName,
    'ID': s.participantId,
    '8-Wk Qualified': s.hasCompleted8Weeks ? 'YES' : 'NO',
    'Body Fat Loss % (Main)': `${s.bodyFatLossPercent}%`,
    'BF Loss Score (Max 60)': s.bodyFatLossScore,
    'Δ Muscle (kg)': s.deltaMuscle > 0 ? `+${s.deltaMuscle}` : `${s.deltaMuscle}`,
    'Muscle Score (Max 15)': s.muscleMassScore,
    'Δ Visceral Fat': s.deltaVisceralFat > 0 ? `+${s.deltaVisceralFat}` : `${s.deltaVisceralFat}`,
    'Visceral Score (Max 10)': s.visceralFatScore,
    'Δ Weight (kg)': s.deltaWeight > 0 ? `+${s.deltaWeight}` : `${s.deltaWeight}`,
    'Weight Context Score (Max 7.5)': s.weightContextScore,
    'BMI (Start → Curr)': `${s.startBMI} → ${s.currentBMI}`,
    'BMI Score (Max 7.5)': s.bmiNormalizationScore,
    'Supporting Total (/40)': s.supportingCriteriaScore,
    'InBody Score (/100)': s.inBodyTotalScore,
  }));
  const wsLeader = XLSX.utils.json_to_sheet(leadData);
  XLSX.utils.book_append_sheet(wb, wsLeader, '7-INBODY_LEADERBOARD');

  // Tab 8: 📈 AWARDS & METRICS SUMMARY
  const awardData = awards.map(a => ({
    'Award Category': a.title,
    'Criterion': a.subtitle,
    'Winner ID': a.participantId,
    'Winner Name': a.participantName,
    'Winning Highlight': a.highlightMetric,
    'Summary Description': a.description,
  }));
  const wsAwards = XLSX.utils.json_to_sheet(awardData);
  XLSX.utils.book_append_sheet(wb, wsAwards, '8-CHALLENGE_AWARDS');

  // Trigger download
  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Amway_Body_Transformation_Challenge_Week${currentWeek}_${dateStr}.xlsx`);
}

export const exportFullChallengeWorkbook = exportChallengeToExcel;

export function downloadSheetAsCSV(data: any[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

