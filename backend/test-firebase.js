const { db } = require('./config/firebase');
async function testFirebase() {
    try {
        const snapshot = await db.collection('recommendations').limit(1).get();
        console.log('Firebase connection successful');
        process.exit(0);
    } catch (error) {
        console.error('Firebase connection failed:', error);
        process.exit(1);
    }
}
testFirebase();
