const { db } = require('../config/firebase.js');
const nodemailer = require('nodemailer');

// Configure Nodemailer transporter (Placeholder - needs real credentials in .env)
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS
    }
});

const createInquiry = async (req, res) => {
    try {
        const { firstName, lastName, email, subject, message, type, details } = req.body;

        if (!email || !subject || !message) {
            return res.status(400).json({ error: 'Please provide all required fields (email, subject, message)' });
        }

        const newInquiry = {
            firstName: firstName || '',
            lastName: lastName || '',
            email,
            subject,
            message,
            type: type || 'general',
            details: details || {},
            status: 'new',
            createdAt: new Date().toISOString()
        };

        const docRef = await db.collection('inquiries').add(newInquiry);

        res.status(201).json({
            message: 'Your inquiry has been received. Our curators will be in touch shortly.',
            inquiryId: docRef.id
        });
    } catch (error) {
        console.error('Error recording inquiry:', error);
        res.status(500).json({ error: 'An unexpected error occurred while processing your request.' });
    }
};

const getInquiries = async (req, res) => {
    try {
        const snapshot = await db.collection('inquiries').orderBy('createdAt', 'desc').get();
        const inquiries = [];
        snapshot.forEach(doc => {
            inquiries.push({ id: doc.id, ...doc.data() });
        });
        res.json(inquiries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getUserInquiries = async (req, res) => {
    try {
        const email = req.user.email;
        const snapshot = await db.collection('inquiries')
            .where('email', '==', email)
            .get();
        
        const inquiries = [];
        snapshot.forEach(doc => {
            inquiries.push({ id: doc.id, ...doc.data() });
        });

        // Sort in memory to avoid needing a Firestore composite index
        inquiries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(inquiries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateInquiry = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, quotedPrice, adminMessage, suggestedDetails } = req.body;
        
        const inqRef = db.collection('inquiries').doc(id);
        const doc = await inqRef.get();
        if (!doc.exists) return res.status(404).json({ error: 'Inquiry not found' });

        const inqData = doc.data();
        const user = req.user;

        // Security check: if not admin, must be the owner (matched by email)
        if (user.role !== 'admin' && (inqData.email?.toLowerCase() !== user.email?.toLowerCase())) {
            return res.status(403).json({ error: 'Unauthorized update attempt' });
        }

        const updates = {};
        if (status) updates.status = status;
        if (quotedPrice) updates.quotedPrice = quotedPrice;
        if (adminMessage !== undefined) updates.adminMessage = adminMessage;
        if (suggestedDetails) updates.suggestedDetails = suggestedDetails;
        if (req.body.guideId) updates.guideId = req.body.guideId;
        
        await inqRef.update(updates);

        // Send Email if status is 'quoted' and it's being updated to 'quoted'
        if (status === 'quoted') {
            try {
                const mailOptions = {
                    from: `"Ceylon TravelMate" <${process.env.EMAIL_USER}>`,
                    to: inqData.email,
                    subject: `Your Bespoke Journey Quote: ${inqData.subject}`,
                    html: `
                        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1f2937;">
                            <h2 style="color: #10b981; font-size: 24px; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">Ayubowan, ${inqData.firstName || 'Traveler'}!</h2>
                            <p style="font-size: 16px; line-height: 1.6;">Our curators have finalized your bespoke journey proposal. We are excited to present you with a tailored itinerary that captures the true essence of Sri Lanka.</p>
                            
                            <div style="background-color: #f9fafb; border-radius: 12px; padding: 24px; margin: 20px 0;">
                                <h3 style="margin-top: 0; font-size: 18px; color: #111827;">Quote Summary</h3>
                                <p style="margin: 8px 0;"><strong>Bespoke Price:</strong> <span style="font-size: 20px; color: #10b981;">$${quotedPrice}</span></p>
                                <p style="margin: 8px 0;"><strong>Proposed Duration:</strong> ${suggestedDetails?.duration || inqData.details?.duration || 'TBD'} Days</p>
                                <p style="margin: 8px 0;"><strong>Destinations:</strong> ${inqData.details?.locations?.join(' → ') || 'Custom Selection'}</p>
                                <div style="margin-top: 15px; pt-15; border-top: 1px dashed #e5e7eb;">
                                    <p style="margin: 8px 0; font-size: 13px;"><strong>Accommodation:</strong> ${inqData.details?.accommodation || 'Not specified'}</p>
                                    <p style="margin: 8px 0; font-size: 13px;"><strong>Transport:</strong> ${inqData.details?.vehicle || 'Not specified'}</p>
                                    <p style="margin: 8px 0; font-size: 13px;"><strong>Culinary:</strong> ${inqData.details?.culinary || 'Not specified'}</p>
                                </div>
                            </div>

                            ${adminMessage ? `
                            <div style="border-left: 4px solid #10b981; padding-left: 16px; margin: 20px 0; font-style: italic; color: #4b5563;">
                                <p>"${adminMessage}"</p>
                            </div>
                            ` : ''}

                            <p style="font-size: 16px; line-height: 1.6;">You can now visit your dashboard to review the full dossier, select your preferred curator, and secure your expedition.</p>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="http://localhost:5173/user-dashboard" style="background-color: #111827; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Access Traveler Dashboard</a>
                            </div>

                            <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 40px; border-top: 1px solid #f3f4f6; pt-20">
                                This is an automated message from Ceylon TravelMate. <br/>
                                <em>Curating footprints, one journey at a time.</em>
                            </p>
                        </div>
                    `
                };

                await transporter.sendMail(mailOptions);
                console.log('Quote email sent successfully to:', inqData.email);
            } catch (mailError) {
                console.error('Error sending quote email:', mailError);
                // We still returned success for the update, but logged the email failure
            }
        }

        res.json({ message: 'Inquiry updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createInquiry,    getInquiries,
    getUserInquiries,
    updateInquiry
};
