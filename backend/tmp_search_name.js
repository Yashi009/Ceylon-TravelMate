const { db } = require('./config/firebase');

async function searchName() {
  const users = await db.collection('users').where('name', '==', 'Denetlakmal').get();
  if (users.empty) {
    console.log('No user found with name: Denetlakmal');
  } else {
    users.forEach(doc => {
      console.log(`FOUND: UID ${doc.id}, Email: ${doc.data().email}`);
    });
  }
  process.exit();
}

searchName();
