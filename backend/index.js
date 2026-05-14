const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const authRoutes = require('./routes/authRoutes.js');
const userRoutes = require('./routes/userRoutes.js');
const packageRoutes = require('./routes/packageRoutes.js');
const paymentRoutes = require('./routes/paymentRoutes.js');
const chatRoutes = require('./routes/chatRoutes.js');
const bookingRoutes = require('./routes/bookingRoutes.js');
const settingsRoutes = require('./routes/settingsRoutes.js');
const dashboardRoutes = require('./routes/dashboardRoutes.js');
const inquiryRoutes = require('./routes/inquiryRoutes.js');
const recommendationRoutes = require('./routes/recommendationRoutes.js');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Ceylon TravelMate Backend API Running');
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Global error handler — catches any unhandled async errors in routes
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
