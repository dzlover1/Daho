import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0013051524",
  appId: "1:1013588315474:web:17a696b28a5f862e79fe8b",
  apiKey: "AIzaSyCkb2EawCtRYbuazaMeLs64fHOLSPo0Yxg",
  authDomain: "gen-lang-client-0013051524.firebaseapp.com",
  storageBucket: "gen-lang-client-0013051524.firebasestorage.app",
  messagingSenderId: "1013588315474"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with the specific databaseId
export const db = getFirestore(app, "ai-studio-amwaybodytransfo-8ebf79be-e193-41fe-b380-45ef5b0ef06f");
