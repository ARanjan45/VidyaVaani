// app/api/sarvam-stt/route.js
// Receives audio blob from browser, sends to Sarvam REST STT
// Sarvam accepts: wav, mp3, ogg, flac, aac, m4a, webm for REST (not WS)

export async function POST(req) {
  try {
    const formData = await req.formData();
    const audioBlob = formData.get('audio');
    const languageCode = formData.get('languageCode') || 'hi-IN';

    if (!audioBlob) {
      return Response.json({ error: 'No audio provided' }, { status: 400 });
    }

    const arrayBuffer = await audioBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Sarvam REST STT accepts webm directly — just send it with correct filename
    const sarvamForm = new FormData();
    const blob = new Blob([buffer], { type: 'audio/webm' });
    sarvamForm.append('file', blob, 'audio.webm');
    sarvamForm.append('model', 'saarika:v2.5');
    sarvamForm.append('language_code', languageCode);
    sarvamForm.append('with_timestamps', 'false');
    sarvamForm.append('with_disfluencies', 'false');

    const res = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: {
        'api-subscription-key': process.env.SARVAM_API_KEY,
      },
      body: sarvamForm,
    });

    const responseText = await res.text();
    console.log('Sarvam STT response:', res.status, responseText);

    if (!res.ok) {
      return Response.json({ error: 'STT failed', details: responseText }, { status: 500 });
    }

    const data = JSON.parse(responseText);
    return Response.json({ transcript: data.transcript || '' });
  } catch (e) {
    console.error('STT route error:', e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}