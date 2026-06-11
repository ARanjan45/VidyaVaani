// app/api/sarvam-tts/route.js
export async function POST(req) {
  try {
    const { text, languageCode, voiceName = "anushka" } = await req.json();

    if (!text || !languageCode) {
      return Response.json({ error: 'text and languageCode required' }, { status: 400 });
    }

    // Map old voice names to valid Sarvam voices
    const resolvedVoice = 
      voiceName === "meera" ? "anushka" : 
      voiceName === "arjun" ? "abhilash" : 
      voiceName;

    // Clean text — remove any leftover English transliterations in brackets
    // and ensure it's purely in the target language
    const cleanText = text
      .replace(/\[.*?\]/g, '')   // remove [english] brackets
      .replace(/\(.*?\)/g, '')   // remove (parenthetical) 
      .trim()
      .substring(0, 500);        // bulbul:v2 limit

    const body = {
      inputs: [cleanText],
      target_language_code: languageCode,
      speaker: resolvedVoice,
      pitch: 0,
      pace: 0.95,          // slightly slower = more natural
      loudness: 1.5,
      speech_sample_rate: 22050,
      enable_preprocessing: true,  // critical: handles numbers/English words in Indian text
      model: "bulbul:v2",          // v1 deprecated April 2025
    };

    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': process.env.SARVAM_API_KEY,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('Sarvam TTS error:', err);
      return Response.json({ error: 'TTS failed', details: err }, { status: 500 });
    }

    const data = await res.json();
    return Response.json({ audioContent: data.audios?.[0] });
  } catch (e) {
    console.error('Sarvam TTS route error:', e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}