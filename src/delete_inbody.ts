import { collection, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

async function run() {
  const snap = await getDocs(collection(db, 'inBodyRecords'));
  for (const doc of snap.docs) {
    await deleteDoc(doc.ref);
  }
  console.log('InBody Records emptied');
}
run().catch(console.error);
