const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Load service account key
const serviceAccountPath = path.resolve(__dirname, 'serviceAccountKey.json');
if (!fs.existsSync(serviceAccountPath)) {
    console.error("❌ serviceAccountKey.json not found in the current directory.");
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

// Initialize Firebase
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function exportDatabase() {
    console.log("Starting Export 🏋️");
    const collections = await db.listCollections();
    const backupData = {};

    for (const collection of collections) {
        console.log(`Retrieving documents from ${collection.id}...`);
        backupData[collection.id] = {};
        
        const snapshot = await collection.get();
        snapshot.forEach(doc => {
            backupData[collection.id][doc.id] = doc.data();
        });
    }

    const backupPath = path.resolve(__dirname, 'my-database-backup.json');
    fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2));
    console.log(`✅ Export completed successfully! Backup saved to: ${backupPath}`);
}

exportDatabase().catch(console.error);
