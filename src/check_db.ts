import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';

async function run() {
  const snap = await getDocs(collection(db, 'inBodyRecords'));
  console.log('InBody Records count:', snap.size);
  snap.forEach(doc => console.log(doc.id, doc.data()));
}
run().catch(console.error);
