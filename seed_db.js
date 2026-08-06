import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { lawyers } from './src/data/lawyers.js';

const firebaseConfig = {
  apiKey: "AIzaSyCxeceCniQAU-OPt5OCjgxaB8-qvIMv5Io",
  authDomain: "nyayasetu-2c98c.firebaseapp.com",
  projectId: "nyayasetu-2c98c",
  storageBucket: "nyayasetu-2c98c.firebasestorage.app",
  messagingSenderId: "985827277699",
  appId: "1:985827277699:web:f0fe53c1179e88a8acd4b6",
  measurementId: "G-8DS4MQ9SDV"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seed() {
  console.log('Starting database seeding...');

  // 1. Seed Lawyers
  console.log(`Seeding ${lawyers.length} lawyers...`);
  for (const lawyer of lawyers) {
    // Write using string ID to match schema
    const lawyerId = String(lawyer.id);
    await setDoc(doc(db, 'lawyers', lawyerId), lawyer);
    console.log(`  Seeded lawyer: ${lawyer.name}`);
  }

  // 2. Seed Global Settings
  console.log('Seeding default global settings...');
  const defaultSettings = {
    enableSmartFIR: true,
    enableEvidenceLocker: true,
    enableLawyerConnect: true,
    enableRTIGenerator: true,
    enableCyberCrime: true,
    enableSituationAnalyzer: true,
    enableDecisionSupport: true,
    enableContractAnalyzer: true,
    maintenanceMode: false,
    globalAnnouncement: 'Welcome to NyayaSetu! The database is now connected and fully functional. ✅'
  };
  await setDoc(doc(db, 'settings', 'features'), defaultSettings);
  console.log('  Seeded settings/features');

  console.log('Database seeding completed successfully! 🎉');
  process.exit(0);
}

seed().catch(err => {
  console.error('Error seeding database:', err);
  process.exit(1);
});
