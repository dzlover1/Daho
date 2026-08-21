import { collection, doc, setDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { 
  Participant, 
  InBodyRecord, 
  DailyHabitRecord, 
  ExerciseRecord, 
  NutritionRecord 
} from './types';
import { 
  INITIAL_PARTICIPANTS, 
  INITIAL_INBODY_RECORDS, 
  INITIAL_HABITS, 
  INITIAL_EXERCISE_RECORDS, 
  INITIAL_NUTRITION_RECORDS 
} from './data/initialData';

export const collections = {
  participants: collection(db, 'participants'),
  inBodyRecords: collection(db, 'inBodyRecords'),
  habitRecords: collection(db, 'habitRecords'),
  exerciseRecords: collection(db, 'exerciseRecords'),
  nutritionRecords: collection(db, 'nutritionRecords'),
};

// Seed database if empty
export const seedDatabaseIfEmpty = async () => {
  const pSnap = await getDocs(collections.participants);
  if (pSnap.empty) {
    const batch = writeBatch(db);
    
    INITIAL_PARTICIPANTS.forEach(p => {
      batch.set(doc(collections.participants, p.id), p);
    });
    
    INITIAL_INBODY_RECORDS.forEach(r => {
      batch.set(doc(collections.inBodyRecords, r.id), r);
    });
    
    INITIAL_HABITS.forEach(r => {
      batch.set(doc(collections.habitRecords, r.id), r);
    });
    
    INITIAL_EXERCISE_RECORDS.forEach(r => {
      batch.set(doc(collections.exerciseRecords, r.id), r);
    });
    
    INITIAL_NUTRITION_RECORDS.forEach(r => {
      batch.set(doc(collections.nutritionRecords, r.id), r);
    });
    
    await batch.commit();
  }
};

// Generic save
export const saveToDb = async (collectionName: keyof typeof collections, item: any) => {
  if (!item.id) return;
  const docRef = doc(collections[collectionName], item.id);
  await setDoc(docRef, item);
};

// Generic delete
export const deleteFromDb = async (collectionName: keyof typeof collections, id: string) => {
  const docRef = doc(collections[collectionName], id);
  await deleteDoc(docRef);
};

// Bulk delete all
export const emptyCollection = async (collectionName: keyof typeof collections) => {
  const snap = await getDocs(collections[collectionName]);
  const batch = writeBatch(db);
  snap.docs.forEach(d => {
    batch.delete(d.ref);
  });
  await batch.commit();
};
