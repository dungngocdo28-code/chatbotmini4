// /api/tts.js — FPT.AI TTS Giọng nữ Ban Mai (Node 18+ — tốc độ cao)
const FPT_TTS_ENDPOINT = "https://api.fpt.ai/hmi/tts/v5";

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Method Not Allowed");

  const { text } = req.body || {};
  if (!text || text.trim().length < 2)
    return res.status(400).json({ error: "No text provided" });

  const API_KEY = process.env.FPT_API_KEY;
  if (!API_KEY)
    return res.status(500).json({ error: "FPT_API_KEY not configured" });

  try {
    const headers = {
      "api_key": API_KEY,
      "voice": "banmai", // 👩 Giọng nữ miền Bắc
      "speed": "0",
      "format": "mp3",
    };

    const ttsResp = await fetch(FPT_TTS_ENDPOINT, {
      method: "POST",
      headers,
      body: text,
    });

    if (!ttsResp.ok) {
      const txt = await ttsResp.text().catch(() => "");
      console.error("❌ Lỗi FPT:", txt);
      return res.status(502).json({ error: "FPT request failed", detail: txt });
    }

    const data = await ttsResp.json().catch(() => null);
    const asyncUrl = data?.async || data?.message;
    if (!asyncUrl)
      return res.status(500).json({ error: "No async URL from FPT", data });

    // ⚡ Trả URL ngay — client sẽ tự phát âm thanh
    return res.status(202).json({ asyncUrl });
  } catch (err) {
    console.error("💥 FPT TTS Error:", err);
    res.status(500).json({ error: err.message });
  }
};
