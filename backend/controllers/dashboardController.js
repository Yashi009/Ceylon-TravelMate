const { db } = require('../config/firebase.js');

const getDashboardStats = async (req, res) => {
    try {
        // Run lookups in parallel for maximum efficiency
        const [usersSnap, packagesSnap, bookingsSnap] = await Promise.all([
            db.collection('users').get(),
            db.collection('packages').get(),
            db.collection('bookings').get()
        ]);

        let totalRevenue = 0;
        let totalUsers = 0;
        let totalGuides = 0;
        let recentUsers = [];

        // Aggregate User Data
        usersSnap.forEach(doc => {
            const data = doc.data();
            totalUsers++;
            if (data.role === 'guide') {
                totalGuides++;
            }
            
            // Collect for recency sorting
            recentUsers.push({
                id: doc.id,
                name: data.name || data.displayName || 'Guest',
                email: data.email || 'N/A',
                role: data.role ? (data.role.charAt(0).toUpperCase() + data.role.slice(1)) : 'Passenger',
                status: (data.role === 'guide' ? (data.verificationStatus === 'approved' ? 'Active' : 'Pending') : 'Active'),
                createdAt: data.createdAt || new Date(0).toISOString()
            });
        });

        // Calculate Platform-wide Revenue
        bookingsSnap.forEach(doc => {
            const data = doc.data();
            totalRevenue += parseFloat(data.totalAmount || data.totalCalculated) || 0;
        });

        // Sort by timestamp and take the top 5 most recent registrations
        recentUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const finalRecentUsers = recentUsers.slice(0, 5);

        res.json({
            stats: {
                totalRevenue: Math.round(totalRevenue * 100) / 100, // Round to 2 decimals
                totalUsers,
                totalGuides,
                totalPackages: packagesSnap.size
            },
            recentUsers: finalRecentUsers
        });
    } catch (error) {
        console.error('Critical Failure in Dashboard State Acquisition:', error);
        res.status(500).json({ error: 'Failed to retrieve administrative overview metrics.' });
    }
};

module.exports = { getDashboardStats };
