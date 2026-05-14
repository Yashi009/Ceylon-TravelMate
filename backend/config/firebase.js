const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.resolve(__dirname, '../serviceAccountKey.json'));

// Ensure you have added your serviceAccountKey.json to the project and configured it
// Example: admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
// For now, it initializes from the environment variable GOOGLE_APPLICATION_CREDENTIALS
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

module.exports = { admin, db };
