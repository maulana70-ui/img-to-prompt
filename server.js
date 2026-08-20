import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '20mb' }));
app.use(express.static('./'));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/describe', async (req, res) => {
  console.log("--- Memulai Analisis Visual Presisi ---");
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'Gambar tidak ditemukan' });

    const promptDetail = `
Bertindaklah sebagai Senior AI Prompt Engineer dan Visual Director. Analisis gambar ini secara sangat detail dan buatkan breakdown elemen visual lengkap dalam Bahasa Indonesia dengan format berikut:

📌 1. SUBJECT
- Jelaskan objek atau tokoh utama secara spesifik (gender, usia perkiraan, ekspresi wajah, atribut fisik, atau benda utama).

📌 2. CAMERA ANGLE & FRAMING
- Tentukan sudut pengambilan gambar (misal: Eye-level, High angle, Low angle, Worm's eye view, Close-up, Medium shot, Full body shot, Macro, dsb.).

📌 3. OUTFIT & STYLING
- Rincikan pakaian, aksesori, warna busana, bahan/tekstur, serta gaya fashion yang digunakan (misal: Streetwear, Minimalist, Vintage, Sporty, Y2K, dsb.).

📌 4. POSE & ACTION
- Jabarkan posisi tubuh, gesture tangan, arah pandangan mata, dan gerakan subjek.

📌 5. ENVIRONMENT & BACKGROUND
- Gambarkan lokasi/setting tempat, latar belakang, elemen dekorasi, arsitektur, dan suasana sekitar secara mendetail.

📌 6. LIGHTING & COLOR PALETTE
- Analisis jenis pencahayaan (misal: Golden hour, Softbox lighting, Dramatic shadows, Neon light, Direct sunlight, Moody) dan palet warna dominan.

📌 7. QUALITY & RENDER STYLE
- Sebutkan estetika visual, resolusi, jenis kamera/lensa jika relevan (misal: 35mm film grain, 8k resolution, Photorealistic, Hyperrealistic, Soft focus, Cinematic Bokeh).

📌 8. NEGATIVE PROMPT (Rekomendasi Hal yang Harus Dihindari)
- Buatkan daftar tag negative prompt (dalam Bahasa Inggris) untuk re-generate gambar serupa agar tidak cacat (misal: blur, extra limbs, bad anatomy, low quality, distorted face, overexposed, dsb.).
`;

    let attempts = 0;
    let response;
    
    while (attempts < 3) {
      try {
        attempts++;
        response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: [
            promptDetail,
            { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
          ],
        });
        break;
      } catch (err) {
        console.log(`⚠️ Percobaan ke-${attempts} gagal. Mencoba lagi...`);
        if (attempts >= 3) throw err;
      }
    }

    console.log("--- Berhasil Menganalisis Gambar! ---");
    res.json({ description: response.text });

  } catch (error) {
    console.error("--- ERROR TERJADI ---", error.message);
    res.status(500).json({ error: 'Gagal memproses gambar: ' + error.message });
  }
});

app.listen(3000, () => console.log('Server berjalan di http://localhost:3000'));
