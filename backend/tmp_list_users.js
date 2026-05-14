const { db } = require('./config/firebase');

async function listUsers() {
  const users = await db.collection('users').limit(5).get();
  console.log('--- RECENT USERS ---');
  users.forEach(doc => {
    console.log(`${doc.id}: ${doc.data().email} (${doc.data().name})`);
  });
  process.exit();
}

listUsers();
