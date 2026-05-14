require('dotenv').config();
const axios = require('axios');

async function testGemini() {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    console.error("GEMINI_API_KEY is not set in .env file");
    return;
  }
  const geminiApiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent';

  const systemPrompt = "You are a helpful assistant.";
  const userMessage = "Hello, what is the capital of France?";

  const contents = [{
    role: 'user',
    parts: [{ text: userMessage }]
  }];

  const payload = {
    contents,
    system_instruction: {
      role: "system",
      parts: [{ text: systemPrompt }]
    }
  };

  console.log('Sending request to Gemini API...');

  try {
    const response = await axios.post(
      `${geminiApiUrl}?key=${geminiApiKey}`,
      payload,
      {
        headers: {
            'Content-Type': 'application/json'
        }
      }
    );

    console.log('Gemini API Response:');
    console.log(JSON.stringify(response.data, null, 2));

    const botMessage = response.data.candidates[0].content.parts[0].text;
    console.log('Bot Message:', botMessage);
  } catch (error) {
    console.error('Error calling Gemini API:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
  }
}

testGemini();
