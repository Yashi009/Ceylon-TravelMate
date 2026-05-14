const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// Load service account key
const serviceAccountPath = path.resolve(__dirname, 'serviceAccountKey.json');
if (!fs.existsSync(serviceAccountPath)) {
    console.error("❌ serviceAccountKey.json not found. Please make sure your new key is here.");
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

async function createAdminUser() {
    const email = "admin@travelmate.com";
    const password = "adminpassword123"; // Default password, change after login
    const name = "Super Admin";
    const role = "admin";

    try {
        console.log(`Checking if user ${email} exists in Firebase Authentication...`);
        
        let userRecord;
        try {
            // Check if the user already exists in Firebase Auth
            userRecord = await admin.auth().getUserByEmail(email);
            console.log("User already exists in Firebase Auth. Updating password just in case...");
            await admin.auth().updateUser(userRecord.uid, { password: password });
        } catch (error) {
            // If user doesn't exist, create a new one
            if (error.code === 'auth/user-not-found') {
                console.log("Creating new user in Firebase Auth...");
                userRecord = await admin.auth().createUser({
                    email: email,
                    password: password,
                    displayName: name,
                });
            } else {
                throw error;
            }
        }

        const uid = userRecord.uid;
        console.log(`Auth UID is: ${uid}`);
        console.log("Adding admin details to the 'users' collection in Firestore...");

        // Add or overwrite the user details in Firestore using their Auth UID
        await db.collection('users').doc(uid).set({
            name: name,
            email: email,
            role: role,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true }); // Use merge: true so we don't accidentally wipe other fields if they exist

        console.log("🎉 Successfully migrated/created the Super Admin!");
        console.log("\n========================================");
        console.log(` Login Email:    ${email}`);
        console.log(` Login Password: ${password}`);
        console.log("========================================");
        console.log("⚠️ Make sure to change this password after you log in!");

    } catch (error) {
        console.error("❌ Error migrating admin:", error);
    }
}

createAdminUser();
