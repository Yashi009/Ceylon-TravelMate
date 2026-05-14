const { db } = require('../config/firebase.js');

const updateProfilePic = async (req, res) => {
    try {
        const uid = req.user.uid;

        if (!req.file) {
            return res.status(400).json({ error: 'No image file uploaded or invalid format' });
        }

        const imageUrl = req.file.path;

        await db.collection('users').doc(uid).update({
            profilePicture: imageUrl
        });

        res.status(200).json({
            message: 'Profile picture updated successfully',
            imageUrl
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        const updates = req.body;

        // Prevent changing immutable fields 
        delete updates.email;
        delete updates.role;
        delete updates.createdAt;

        await db.collection('users').doc(uid).update(updates);

        res.status(200).json({
            message: 'Profile updated successfully',
            updatedProfile: updates
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getGuides = async (req, res) => {
    try {
        const { language } = req.query;
        let query = db.collection('users').where('role', '==', 'guide');

        const snapshot = await query.get();
        let guides = [];
        snapshot.forEach(doc => {
            const data = doc.data() || {};
            const languagesSpoken = Array.isArray(data.languagesSpoken) ? data.languagesSpoken : [];
            const safeName = data.name || data.displayName || 'Guide';

            const isApproved = data.verificationStatus === 'approved';

            if (isApproved) {
                if (language) {
                    const langs = languagesSpoken.map(l => {
                        if (typeof l === 'string') return l.toLowerCase();
                        if (typeof l === 'object' && l !== null && l.language) return l.language.toLowerCase();
                        return '';
                    });
                    if (langs.includes(language.toLowerCase())) {
                        guides.push({ id: doc.id, name: safeName, languages: languagesSpoken, profilePicture: data.profilePicture || null, rating: "4.8", verificationStatus: data.verificationStatus || 'pending', experienceLevel: data.experienceLevel || 'Not set', email: data.email || '' });
                    }
                } else {
                    guides.push({ id: doc.id, name: safeName, languages: languagesSpoken, profilePicture: data.profilePicture || null, rating: "4.8", verificationStatus: data.verificationStatus || 'pending', experienceLevel: data.experienceLevel || 'Not set', email: data.email || '' });
                }
            }
        });

        res.status(200).json(guides);
    } catch (error) {
        console.error("Error in getGuides API:", error);
        res.status(500).json({ error: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const { role } = req.query;
        let query = db.collection('users');

        if (role) {
            query = query.where('role', '==', role);
        }

        const snapshot = await query.get();
        let users = [];
        snapshot.forEach(doc => {
            users.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: error.message });
    }
};

const approveGuide = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // Expecting 'approved' or 'rejected'

        const userRef = db.collection('users').doc(id);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (userDoc.data().role !== 'guide') {
            return res.status(400).json({ error: 'User is not a guide' });
        }

        await userRef.update({
            verificationStatus: status || 'approved'
        });

        res.status(200).json({
            message: `Guide status updated to ${status || 'approved'}`
        });
    } catch (error) {
        console.error("Error approving guide:", error);
        res.status(500).json({ error: error.message });
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const doc = await db.collection('users').doc(id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({ id: doc.id, ...doc.data() });
    } catch (error) {
        console.error("Error fetching user by ID:", error);
        res.status(500).json({ error: error.message });
    }
};

const getUserByEmail = async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ error: 'Email is required' });

        const snapshot = await db.collection('users').where('email', '==', email.toLowerCase()).limit(1).get();
        if (snapshot.empty) {
            return res.status(404).json({ error: 'User not found' });
        }

        const userDoc = snapshot.docs[0];
        res.status(200).json({ id: userDoc.id, ...userDoc.data() });
    } catch (error) {
        console.error("Error fetching user by email:", error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    updateProfilePic,
    updateProfile,
    getGuides,
    getUsers,
    approveGuide,
    getUserById,
    getUserByEmail
};