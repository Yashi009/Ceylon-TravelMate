const { admin } = require('./config/firebase');

async function searchAuth() {
  const email = 'denethkavindu3007@gmail.com';
  try {
    const user = await admin.auth().getUserByEmail(email);
    console.log(`[AUTH] UID: ${user.uid}, Email: ${user.email}, Created: ${user.metadata.creationTime}`);
    console.log(`[AUTH] Provider Data: ${JSON.stringify(user.providerData)}`);
  } catch (err) {
    console.log(err.message);
  }
  process.exit();
}

searchAuth();
