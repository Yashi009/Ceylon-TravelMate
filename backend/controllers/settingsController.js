const { db } = require('../config/firebase.js');

const getPricing = async (req, res) => {
    try {
        const doc = await db.collection('settings').doc('pricing').get();
        if (!doc.exists) {
            // Default pricing
            const defaultPricing = {
                accommodations: { standard: 0, luxury: 150, premium: 300 },
                vehicles: { car: 30, tuktuk: 15, bus: 80 },
                foods: { none: 0, local: 20, international: 50 }
            };
            return res.json(defaultPricing);
        }
        res.json(doc.data());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updatePricing = async (req, res) => {
    try {
        const { accommodations, vehicles, foods } = req.body;
        await db.collection('settings').doc('pricing').set({
            accommodations,
            vehicles,
            foods,
            updatedAt: new Date().toISOString()
        });
        res.json({ message: 'Pricing updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getPricing, updatePricing };
