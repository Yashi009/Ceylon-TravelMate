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
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

async function exportAuthUsers() {
    console.log("Starting Firebase Authentication Export 🔐");
    let allUsers = [];
    let nextPageToken;

    // Loop through all pages of users
    do {
        const listUsersResult = await admin.auth().listUsers(1000, nextPageToken);
        allUsers = allUsers.concat(listUsersResult.users);
        nextPageToken = listUsersResult.pageToken;
    } while (nextPageToken);

    console.log(`Retrieved ${allUsers.length} users from Firebase Authentication.`);
    
    const backupPath = path.resolve(__dirname, 'my-auth-backup.json');
    fs.writeFileSync(backupPath, JSON.stringify(allUsers, null, 2));
    console.log(`✅ Auth Export completed successfully! Backup saved to: ${backupPath}`);
}

exportAuthUsers().catch(console.error);
