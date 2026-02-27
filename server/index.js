const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const textToSpeech = require('@google-cloud/text-to-speech');

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// 初始化 Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// 初始化 Google Cloud TTS
const ttsClient = new textToSpeech.TextToSpeechClient({
  apiKey: process.env.GEMINI_API_KEY
});

app.use(cors());
app.use(express.json());

function getSystemPrompt(personality) {
  const filePath = path.join(__dirname, 'prompts', `${personality}.txt`);
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (err) {
    return "你是一个友好的动漫人物。";
  }
}

app.post('/api/chat', async (req, res) => {
  const { message, character } = req.body;
  
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return res.status(500).json({ error: '后端未配置 GEMINI_API_KEY' });
  }

  try {
    // 1. 生成文字回复
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", 
      systemInstruction: getSystemPrompt(character.personality)
    });

    const result = await model.generateContent(message);
    const replyText = result.response.text();

    let audioBase64 = null;

    // 2. 尝试调用官方 Gemini-powered TTS
    try {
      let voiceConfig = { languageCode: 'zh-CN', name: 'zh-CN-Neural2-A' };
      if (character.personality === 'kuudere') {
        voiceConfig = { languageCode: 'ja-JP', name: 'ja-JP-Standard-A' };
      }

      const [ttsResponse] = await ttsClient.synthesizeSpeech({
        input: { text: replyText.slice(0, 200) },
        voice: voiceConfig,
        audioConfig: { audioEncoding: 'MP3' },
      });
      
      audioBase64 = `data:audio/mp3;base64,${ttsResponse.audioContent.toString('base64')}`;
      console.log('Using: Official Google Cloud TTS');

    } catch (ttsErr) {
      // 3. 容错逻辑：后端代理请求 Google TTS 镜像并转为 Base64
      console.warn('Official TTS failed, proxying via mirror...');
      try {
        const lang = character.personality === 'kuudere' ? 'ja' : 'zh-CN';
        const textToSpeak = encodeURIComponent(replyText.slice(0, 200));
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${textToSpeak}&tl=${lang}&client=tw-ob`;
        
        // 使用 Node.js fetch 获取音频数据
        const response = await fetch(ttsUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });

        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          audioBase64 = `data:audio/mp3;base64,${buffer.toString('base64')}`;
          console.log('Using: Proxied Google Mirror TTS');
        }
      } catch (proxyErr) {
        console.error('TTS Proxy failed:', proxyErr.message);
      }
    }

    res.json({ 
      reply: replyText,
      audioBase64: audioBase64
    });

  } catch (error) {
    console.error('Core Error:', error.message);
    res.status(500).json({ error: '服务暂时不可用', details: error.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Hybrid Proxy Server running at http://0.0.0.0:${port}`);
});
