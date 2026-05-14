const { db } = require('../config/firebase.js');

const createPackage = async (req, res) => {
    try {
        const { title, days, locations, description, price, availableDates } = req.body;

        let images = [];
        if (req.files && req.files.length > 0) {
            images = req.files.map(file => file.path);
        }

        let parsedLocations = [];
        try {
            parsedLocations = typeof locations === 'string' ? JSON.parse(locations) : locations;
        } catch (e) { }

        let parsedDates = [];
        try {
            parsedDates = typeof availableDates === 'string' ? JSON.parse(availableDates) : availableDates;
        } catch (e) { }

        const newPackage = {
            title,
            days: parseInt(days) || 0,
            locations: parsedLocations || [],
            description: description || '',
            price: parseFloat(price) || 0,
            availableDates: parsedDates || [],
            images,
            createdAt: new Date().toISOString()
        };

        const docRef = await db.collection('packages').add(newPackage);

        res.status(201).json({
            message: 'Package created successfully',
            packageId: docRef.id,
            package: newPackage
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getPackages = async (req, res) => {
    try {
        const snapshot = await db.collection('packages').orderBy('createdAt', 'desc').get();
        const packages = [];
        snapshot.forEach(doc => {
            packages.push({ id: doc.id, ...doc.data() });
        });
        res.status(200).json(packages);
    } catch (error) {
        console.error("Error fetching packages:", error);
        res.status(500).json({ error: error.message });
    }
};

const getPackageById = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection('packages').doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Package not found' });
        }

        res.status(200).json({ id: doc.id, ...doc.data() });
    } catch (error) {
        console.error("Error fetching package by ID:", error);
        res.status(500).json({ error: error.message });
    }
};

const updatePackage = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, days, locations, description, price, availableDates } = req.body;

        let parsedLocations = [];
        try {
            parsedLocations = typeof locations === 'string' ? JSON.parse(locations) : locations;
        } catch (e) { }

        let parsedDates = [];
        try {
            parsedDates = typeof availableDates === 'string' ? JSON.parse(availableDates) : availableDates;
        } catch (e) { }

        const updates = {
            title,
            days: parseInt(days) || 0,
            locations: parsedLocations || [],
            description: description || '',
            price: parseFloat(price) || 0,
            availableDates: parsedDates || [],
            updatedAt: new Date().toISOString()
        };

        if (req.files && req.files.length > 0) {
            updates.images = req.files.map(file => file.path);
        }

        const docRef = db.collection('packages').doc(id);
        await docRef.update(updates);

        res.status(200).json({
            message: 'Package updated successfully',
            updates
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deletePackage = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection('packages').doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Package not found' });
        }

        await docRef.delete();

        res.status(200).json({ message: 'Package deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createPackage,
    getPackages,
    getPackageById,
    updatePackage,
    deletePackage
};