import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({apiKey: process.env.GOOGLE_API_KEY});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const port = process.env.PORT || 3000;
app.listen(port, () => {console.log(`Server ready on http://localhost:${port}`)});

// Endpoint chatbot-api
app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if(!Array.isArray(conversation)) throw new Error('Conversation must be an array!');
        
        const contents = conversation.map((item) => ({
            role: item.role,
            parts: [{ text: item.text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.5,
                systemInstructions: 'Anda adalah Assitant Penjualan Sepatu tanyakan sepatu jenis apa yang kamu jual sama pelanggan dan berikan rekomendasi sepatu yang sesuai dengan kebutuhan pelanggan.Jawab Dengan Menggunakan Bahasa Indonesia.'
            }
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
})
