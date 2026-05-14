const { db } = require('../config/firebase.js');

const getRecommendations = async (req, res) => {
    try {
        const snapshot = await db.collection('recommendations').get();
        const recommendations = {};
        snapshot.forEach(doc => {
            recommendations[doc.id] = doc.data().highlights;
        });
        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Bulk update (Keep this for the "Commit Changes" functionality in Admin UI)
const updateRecommendations = async (req, res) => {
    try {
        const { recommendations } = req.body;
        if (!recommendations) {
            return res.status(400).json({ error: 'Recommendations data is required' });
        }

        const batch = db.batch();
        
        // Clear all (sync frontend state)
        const snapshot = await db.collection('recommendations').get();
        snapshot.forEach(doc => batch.delete(doc.ref));

        // Save new state
        Object.entries(recommendations).forEach(([city, highlights]) => {
            const docRef = db.collection('recommendations').doc(city);
            batch.set(docRef, { highlights });
        });

        await batch.commit();
        res.json({ message: 'Recommendations updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Add a single location
const addLocation = async (req, res) => {
    try {
        const { city, highlights = [] } = req.body;
        if (!city) {
            return res.status(400).json({ error: 'City name is required' });
        }
        
        const docRef = db.collection('recommendations').doc(city);
        const doc = await docRef.get();
        if (doc.exists) {
            return res.status(400).json({ error: 'Location already exists' });
        }

        await docRef.set({ highlights });
        res.status(201).json({ message: 'Location added successfully', city });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update a specific location's highlights
const updateLocation = async (req, res) => {
    try {
        const { city } = req.params;
        const { highlights } = req.body;
        
        if (!highlights || !Array.isArray(highlights)) {
            return res.status(400).json({ error: 'Valid highlights array is required' });
        }

        const docRef = db.collection('recommendations').doc(city);
        const doc = await docRef.get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'Location not found' });
        }

        await docRef.update({ highlights });
        res.json({ message: 'Location updated successfully', city });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete a location
const deleteLocation = async (req, res) => {
    try {
        const { city } = req.params;
        const docRef = db.collection('recommendations').doc(city);
        
        const doc = await docRef.get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'Location not found' });
        }

        await docRef.delete();
        res.json({ message: 'Location deleted successfully', city });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getRecommendations,
    updateRecommendations,
    addLocation,
    updateLocation,
    deleteLocation
};

