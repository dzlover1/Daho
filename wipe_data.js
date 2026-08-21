import fs from 'fs';

let content = fs.readFileSync('src/data/initialData.ts', 'utf8');

// Find INITIAL_INBODY_RECORDS
// Since it's exported as a const array, we can use a regex to extract it or just replace the file completely.

const lines = content.split('\n');
let outLines = [];
let inInBody = false;
let inHabits = false;
let inExercise = false;
let inNutrition = false;
let inCheckins = false;

for (let line of lines) {
  if (line.includes('export const INITIAL_INBODY_RECORDS: InBodyRecord[] = [')) {
    inInBody = true;
    outLines.push(line);
    continue;
  }
  if (inInBody && line.trim() === '];') {
    inInBody = false;
    outLines.push(line);
    continue;
  }
  if (inInBody) {
    if (line.includes('week: 0,')) {
      outLines.push(line);
    }
    continue;
  }
  
  if (line.includes('export const INITIAL_HABITS: DailyHabitRecord[] = [')) {
    inHabits = true;
    outLines.push('export const INITIAL_HABITS: DailyHabitRecord[] = [];');
    continue;
  }
  if (inHabits && line.trim() === '];') {
    inHabits = false;
    continue;
  }
  if (inHabits) continue;

  if (line.includes('export const INITIAL_EXERCISE_RECORDS: ExerciseRecord[] = [')) {
    inExercise = true;
    outLines.push('export const INITIAL_EXERCISE_RECORDS: ExerciseRecord[] = [];');
    continue;
  }
  if (inExercise && line.trim() === '];') {
    inExercise = false;
    continue;
  }
  if (inExercise) continue;

  if (line.includes('export const INITIAL_NUTRITION_RECORDS: NutritionRecord[] = [')) {
    inNutrition = true;
    outLines.push('export const INITIAL_NUTRITION_RECORDS: NutritionRecord[] = [];');
    continue;
  }
  if (inNutrition && line.trim() === '];') {
    inNutrition = false;
    continue;
  }
  if (inNutrition) continue;

  if (line.includes('export const INITIAL_CHECKINS: WeeklyCheckInSubmission[] = [')) {
    inCheckins = true;
    outLines.push('export const INITIAL_CHECKINS: WeeklyCheckInSubmission[] = [];');
    continue;
  }
  if (inCheckins && line.trim() === '];') {
    inCheckins = false;
    continue;
  }
  if (inCheckins) continue;

  outLines.push(line);
}

fs.writeFileSync('src/data/initialData.ts', outLines.join('\n'));
