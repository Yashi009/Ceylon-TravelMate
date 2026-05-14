
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { db } = require('../config/firebase');

const systemPrompt = `You are a professional travel assistant for Ceylon TravelMate. 

CORE DIRECTIVE: Provide very short, simple, and concise answers. 
- Do NOT use long paragraphs. 
- Use bullet points only if absolutely necessary. 
- Focus on high-impact, brief guidance.
- Keep your tone friendly but extremely efficient.

Your expertise includes:
- Travel recommendations, Tour packages, Destination suggestions, Budget planning, Itineraries, Hotels, Flights, Visas, and local Sri Lankan culture.

Example style:
"For 5 days, visit Kandy and Ella. It's the perfect mix of culture and mountains. Want to see specific packages?"`;

const handleChat = async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'No messages provided.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Gemini API key is not configured.' });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel(
      {
        model: 'gemini-2.5-flash',
        systemInstruction: systemPrompt,
      }
    );

    // Build chat history (all messages except the last one)
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    // The latest user message
    const lastMessage = messages[messages.length - 1].text;

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage);
    const botMessage = result.response.text();

    res.json({ reply: botMessage });
  } catch (error) {
    console.error('Error calling Gemini API:', error);

    const status = error.status || error.response?.status;

    if (status === 429) {
      return res.status(429).json({
        error: 'The assistant is currently busy. Please wait a moment and try again.',
      });
    }

    if (status === 400) {
      return res.status(400).json({
        error: 'Invalid request to AI service.',
        details: error.message,
      });
    }

    res.status(500).json({ error: 'Failed to get a response from the AI assistant.' });
  }
};

// --- Person-to-Person Chat Functions ---

const sendMessage = async (req, res) => {
  try {
    const { bookingId, senderId, senderName, text } = req.body;

    if (!bookingId || !senderId || !text) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const timestamp = new Date().toISOString();
    const message = {
      senderId,
      senderName,
      text,
      timestamp
    };

    // Add message to sub-collection
    await db.collection('bookings').doc(bookingId).collection('messages').add(message);

    // Update parent booking with notification data
    await db.collection('bookings').doc(bookingId).update({
      lastMessageAt: timestamp,
      lastSenderId: senderId,
      lastMessageText: text.substring(0, 100) // snippet for preview
    });

    res.status(201).json({ success: true, message });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

const getMessages = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!bookingId) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    const snapshot = await db.collection('bookings').doc(bookingId).collection('messages')
      .orderBy('timestamp', 'asc')
      .get();

    const messages = [];
    snapshot.forEach(doc => {
      messages.push({ id: doc.id, ...doc.data() });
    });

    res.status(200).json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { role } = req.body; // 'traveler' or 'guide'

    if (!bookingId || !role) {
      return res.status(400).json({ error: 'Booking ID and role are required' });
    }

    const fieldToUpdate = role === 'traveler' ? 'lastReadTravelerAt' : 'lastReadGuideAt';

    await db.collection('bookings').doc(bookingId).update({
      [fieldToUpdate]: new Date().toISOString()
    });

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({ error: 'Failed to mark as read' });
  }
};

module.exports = { handleChat, sendMessage, getMessages, markAsRead };


