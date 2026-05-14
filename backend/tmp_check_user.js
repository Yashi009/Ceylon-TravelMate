const { admin, db } = require('./config/firebase');

async function checkUser() {
  const email = 'denethkavindu3007@gmail.com';
  try {
    const user = await admin.auth().getUserByEmail(email);
    console.log(`[AUTH] UID: ${user.uid}`);
    console.log(`[AUTH] Created: ${user.metadata.creationTime}`);

    const udoc = await db.collection('users').doc(user.uid).get();
    if (udoc.exists) {
      const data = udoc.data();
      console.log(`[FIRESTORE] Name: ${data.name || 'N/A'}`);
      console.log(`[FIRESTORE] Email: ${data.email || 'N/A'}`);
      console.log(`[FIRESTORE] Role: ${data.role || 'N/A'}`);
    } else {
      console.log(`[FIRESTORE] No document found.`);
    }
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      console.log(`[AUTH] No user found for ${email}`);
    } else {
      console.error(err);
    }
  }
  process.exit();
}

checkUser();
