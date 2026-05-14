const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Load service account key
const serviceAccountPath = path.resolve(__dirname, 'serviceAccountKey.json');
if (!fs.existsSync(serviceAccountPath)) {
    console.error("❌ serviceAccountKey.json not found. Please add the NEW project's key here.");
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

// Initialize Firebase
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

// Helper to convert raw timestamp objects back to proper Firestore Timestamps
function restoreTimestamps(obj) {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    
    // If it's an array, recurse through it
    if (Array.isArray(obj)) {
        return obj.map(item => restoreTimestamps(item));
    }
    
    // If it's a raw timestamp object exported previously
    if (Object.keys(obj).length === 2 && '_seconds' in obj && '_nanoseconds' in obj) {
        return new admin.firestore.Timestamp(obj._seconds, obj._nanoseconds);
    }
    
    // Otherwise recurse through the object's properties
    const restoredObj = {};
    for (const [key, value] of Object.entries(obj)) {
        restoredObj[key] = restoreTimestamps(value);
    }
    return restoredObj;
}

async function importDatabase() {
    console.log("Starting Import to New Database 🚀");
    
    const backupPath = path.resolve(__dirname, 'my-database-backup.json');
    if (!fs.existsSync(backupPath)) {
        console.error("❌ Backup file not found at " + backupPath);
        process.exit(1);
    }

    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));

    for (const [collectionName, documents] of Object.entries(backupData)) {
        console.log(`Importing collection: ${collectionName}...`);
        
        // We use batching because writing many documents one-by-one is slow
        let batch = db.batch();
        let count = 0;
        let totalCount = 0;

        for (const [docId, rawData] of Object.entries(documents)) {
            const data = restoreTimestamps(rawData);
            const docRef = db.collection(collectionName).doc(docId);
            batch.set(docRef, data);
            count++;
            totalCount++;

            // Firestore batches have a limit of 500 operations
            if (count === 490) {
                await batch.commit();
                batch = db.batch();
                count = 0;
            }
        }
        
        // Commit any remaining operations in the batch
        if (count > 0) {
            await batch.commit();
        }
        console.log(`✅ Finished importing ${totalCount} documents into ${collectionName}.`);
    }

    console.log("🎉 All data imported successfully!");
}

importDatabase().catch(console.error);
