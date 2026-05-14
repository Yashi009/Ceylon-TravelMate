require('dotenv').config();
const axios = require('axios');

async function listModels() {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    console.error("GEMINI_API_KEY is not set in .env file");
    return;
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiApiKey}`;

  try {
    const response = await axios.get(url);
    console.log('Available Models:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error listing models:', error.response ? error.response.data : error.message);
  }
}

listModels();
