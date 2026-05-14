const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_51PXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');

const createCheckoutSession = async (req, res) => {
    try {
        const { packageName, totalCalculated, passengers, packageId, days, inquiryId } = req.body;

        const successUrl = inquiryId 
            ? `http://localhost:5173/payment-success/?session_id={CHECKOUT_SESSION_ID}&inquiryId=${inquiryId}`
            : `http://localhost:5173/payment-success/?session_id={CHECKOUT_SESSION_ID}`;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `${packageName} Tour (${passengers} Passengers)`,
                            description: `${days}-day complete package booking including your chosen accommodation, transport, and meals.`,
                        },
                        unit_amount: Math.round(totalCalculated * 100),
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: successUrl,
            cancel_url: `http://localhost:5173/packages/${packageId}`,
        });

        res.status(200).json({ id: session.id, url: session.url });
    } catch (error) {
        console.error("Stripe Error:", error);
        res.status(500).json({ error: error.message });
    }
};

const createExtensionSession = async (req, res) => {
    try {
        const { bookingId, packageName, additionalDays, additionalCost, notes } = req.body;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `Expedition Extension: ${packageName}`,
                            description: `Extend your bespoke journey by ${additionalDays} additional days.`,
                        },
                        unit_amount: Math.round(additionalCost * 100),
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `http://localhost:5173/payment-success/?extension=true&bookingId=${bookingId}&days=${additionalDays}&cost=${additionalCost}&notes=${encodeURIComponent(notes || '')}`,
            cancel_url: `http://localhost:5173/user-dashboard`,
        });


        res.status(200).json({ id: session.id, url: session.url });
    } catch (error) {
        console.error("Extension Strike Error:", error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createCheckoutSession,
    createExtensionSession
};
