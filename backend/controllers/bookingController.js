const { db } = require('../config/firebase');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Create a new booking
const createBooking = async (req, res) => {
    try {
        const {
            packageId,
            packageName,
            totalCalculated,
            passengers,
            startDate,
            days,
            accommodation,
            vehicle,
            food,
            language,
            guideId,
            userId,
            userEmail,
            userName,
            inquiryId,
            locations
        } = req.body;

        if (!userId || !packageId) {
            return res.status(400).json({ error: 'User ID and Package ID are required' });
        }

        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(start.getDate() + (parseInt(days) || 7));

        const newBooking = {
            packageId,
            packageName,
            totalAmount: totalCalculated,
            passengers: parseInt(passengers),
            startDate,
            endDate: end.toISOString(),
            days: parseInt(days) || 7,
            accommodation,
            vehicle,
            food,
            language,
            guideId,
            userId,
            userEmail,
            userName,
            inquiryId: inquiryId || null,
            locations: locations || [],
            status: 'confirmed',
            createdAt: new Date().toISOString()
        };

        const docRef = await db.collection('bookings').add(newBooking);

        // Send confirmation email to traveler
        try {
            const mailOptions = {
                from: `"Ceylon TravelMate" <${process.env.EMAIL_USER}>`,
                to: userEmail,
                subject: `Expedition Confirmed: ${packageName}`,
                html: `
                    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1f2937;">
                        <h2 style="color: #10b981; font-size: 24px; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">Expedition Secured!</h2>
                        <p style="font-size: 16px; line-height: 1.6;">Ayubowan, ${userName}! Your bespoke journey, <strong>${packageName}</strong>, has been successfully verified and secured.</p>
                        
                        <div style="background-color: #f9fafb; border-radius: 12px; padding: 24px; margin: 20px 0;">
                            <h3 style="margin-top: 0; font-size: 18px; color: #111827;">Reservation Details</h3>
                            <p style="margin: 8px 0;"><strong>Timeline:</strong> ${new Date(startDate).toLocaleDateString()} for ${days} Days</p>
                            <p style="margin: 8px 0;"><strong>Travel Party:</strong> ${passengers} Guests</p>
                            <p style="margin: 8px 0;"><strong>Total Amount:</strong> $${totalCalculated}</p>
                            <p style="margin: 8px 0;"><strong>Language:</strong> ${language}</p>
                        </div>

                        <p style="font-size: 16px; line-height: 1.6;">Our team is now finalizing your logistics. You can track your real-time itinerary and chat with your assigned curator via your personal sanctuary dashboard.</p>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="http://localhost:5173/user-dashboard" style="background-color: #111827; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Enter Traveler Dashboard</a>
                        </div>

                        <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 40px; border-top: 1px solid #f3f4f6; pt-20">
                            Thank you for trusting Ceylon TravelMate with your footprint on our island. <br/>
                            <em>Curating footprints, one journey at a time.</em>
                        </p>
                    </div>
                `
            };
            await transporter.sendMail(mailOptions);
            console.log("Confirmation email sent successfully to:", userEmail);
        } catch (mailError) {
            console.error("Error sending confirmation email:", mailError);
        }

        res.status(201).json({ id: docRef.id, ...newBooking });
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
};

// Get bookings for a specific user (traveler)
const getUserBookings = async (req, res) => {
    try {
        const { userId } = req.params;
        const snapshot = await db.collection('bookings')
            .where('userId', '==', userId)
            .get();

        const bookings = [];
        snapshot.forEach(doc => {
            bookings.push({ id: doc.id, ...doc.data() });
        });

        bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get bookings for a specific guide
const getGuideBookings = async (req, res) => {
    try {
        const { guideId } = req.params;
        const snapshot = await db.collection('bookings')
            .where('guideId', '==', guideId)
            .get();

        const bookings = [];
        snapshot.forEach(doc => {
            bookings.push({ id: doc.id, ...doc.data() });
        });

        bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching guide bookings:', error);
        res.status(500).json({ error: error.message });
    }
};

const extendBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { additionalDays, additionalCost, notes } = req.body;

        const bookingRef = db.collection('bookings').doc(bookingId);
        const doc = await bookingRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        const data = doc.data();
        const currentEnd = new Date(data.endDate || data.startDate);
        if (!data.endDate) {
            currentEnd.setDate(currentEnd.getDate() + (data.days || 7));
        }
        currentEnd.setDate(currentEnd.getDate() + parseInt(additionalDays));

        await bookingRef.update({
            days: (data.days || 7) + parseInt(additionalDays),
            endDate: currentEnd.toISOString(),
            totalAmount: (data.totalAmount || 0) + parseFloat(additionalCost),
            extensionNotes: notes ? (data.extensionNotes ? `${data.extensionNotes} | ${notes}` : notes) : (data.extensionNotes || ''),
            extended: true
        });

        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error extending booking:', error);
        res.status(500).json({ error: 'Extension failed' });
    }
};


const getAllBookings = async (req, res) => {
    try {
        const snapshot = await db.collection('bookings').get();
        const bookings = [];
        snapshot.forEach(doc => {
            bookings.push({ id: doc.id, ...doc.data() });
        });
        bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching all bookings:', error);
        res.status(500).json({ error: error.message });
    }
};

const assignGuideToBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { guideId } = req.body; // Can be null to unassign

        const bookingRef = db.collection('bookings').doc(bookingId);
        const doc = await bookingRef.get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        const data = doc.data();
        
        // Authorization check: User must be admin OR the owner of the booking
        const userDoc = await db.collection('users').doc(req.user.uid).get();
        const isAdmin = userDoc.exists && userDoc.data().role === 'admin';
        
        if (!isAdmin && data.userId !== req.user.uid) {
            return res.status(403).json({ error: 'Forbidden: You do not own this booking' });
        }

        await bookingRef.update({ guideId: guideId || null });
        res.status(200).json({ success: true, message: guideId ? 'Guide assigned successfully' : 'Guide removed successfully' });
    } catch (error) {
        console.error('Error updating guide:', error);
        res.status(500).json({ error: 'Failed to update guide assignment' });
    }
};

const deleteBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const bookingRef = db.collection('bookings').doc(bookingId);
        const doc = await bookingRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Booking not found" });
        }

        const data = doc.data();

        // Admin or Owner Check
        const userDoc = await db.collection("users").doc(req.user.uid).get();
        const isAdmin = userDoc.exists && userDoc.data().role === "admin";
        
        if (!isAdmin && data.userId !== req.user.uid) {
            return res.status(403).json({ error: "Forbidden: Not your dossier" });
        }

        await bookingRef.delete();
        res.status(200).json({ success: true, message: 'Booking deleted successfully' });
    } catch (error) {
        console.error('Error deleting booking:', error);
        res.status(500).json({ error: 'Failed to delete booking' });
    }
};

module.exports = {
    createBooking,
    getUserBookings,
    getGuideBookings,
    extendBooking,
    getAllBookings,
    assignGuideToBooking,
    deleteBooking
};
