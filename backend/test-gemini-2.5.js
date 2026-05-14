require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function test() {
    try {
        console.log('Sending "hello" to gemini-2.5-flash...');
        const result = await model.generateContent("hello");
        console.log('Gemini API Response:');
        console.log(JSON.stringify(result.response, null, 2));
        console.log('Bot Message:', result.response.text());
    } catch (e) {
        console.error('Error calling Gemini API:');
        console.error(e);
    }
}
test();
