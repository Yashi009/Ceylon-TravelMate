const { admin, db } = require('../config/firebase.js');

const register = async (req, res) => {
    try {
        console.log('Registration request body:', req.body);
        const { email, password, name, role } = req.body;

        console.log(`Creating user in Firebase Auth: ${email}`);
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName: name
        });

        console.log(`User created in Firebase Auth with UID: ${userRecord.uid}`);

        await db.collection('users').doc(userRecord.uid).set({
            name,
            email,
            role: role || 'traveler',
            createdAt: new Date().toISOString()
        });
        console.log('User document created in Firestore');

        res.status(201).json({
            message: 'User registered successfully',
            uid: userRecord.uid,
        });

    } catch (error) {
        console.error('CRITICAL: Error during registration:', error);
        res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    // Normally the client validates via Firebase Client Auth,
    // then passes the Firebase ID Token to the custom backend.
    const idToken = req.headers.authorization?.split('Bearer ')[1];

    if (!idToken) {
        return res.status(401).json({ error: 'Please provide ID token from Firebase Client component in the Authorization header' });
    }

    try {
        console.log("Login verifying token...");
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        console.log("Decoded UID:", decodedToken.uid);

        const userDoc = await db.collection('users').doc(decodedToken.uid).get();

        if (!userDoc.exists) {
            console.warn("User doc not found for UID:", decodedToken.uid);
            return res.status(404).json({ error: 'User profile not found in database.' });
        }

        const userData = userDoc.data();
        console.log("User data role:", userData.role);

        res.status(200).json({
            message: 'Login successful',
            uid: decodedToken.uid,
            role: decodedToken.role || userData.role,
            profile: userData
        });
    } catch (error) {
        console.error('Login error detailed:', error);
        if (error.code && error.code.startsWith('auth/')) {
            return res.status(401).json({ error: 'Invalid or expired token', details: error.message });
        }
        res.status(500).json({ error: 'Server error during login', details: error.message });
    }
};


module.exports = {
    register,
    login
};
