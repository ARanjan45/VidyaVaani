import { LANGUAGE_MAP } from "./Languages";

export const cleanResponse = (text) => {
  let r = text;
  r = r.replace(/\*\*[^*]*\*\*/g, '');
  r = r.replace(/\*[^*]*\*/g, '');
  r = r.replace(/\([^)]*\)/g, '');
  r = r.replace(/[*#_~`]/g, '');
  r = r.replace(/^\s*[-•]\s*/gm, '');
  r = r.replace(/\d+\.\s*/g, '');
  r = r.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '');
  r = r.replace(/\s+/g, ' ').trim();
  return r;
};

// helper — content field ko always string banao
const extractContent = (content) => {
  if (!content) return '';
  if (typeof content === 'object') return content.native || '';
  return content;
};

// ── Groq API call (free, 14400 req/day, fast) ────────────────────────────────
const groqChat = async (messages, maxTokens = 600, temperature = 0.8) => {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) console.error('Groq empty response:', JSON.stringify(data));
  return text || null;
};

// ── AI Tutor ─────────────────────────────────────────────────────────────────
export const AITutor = async ({ topic, languageCode, tutorStyle, conversationHistory, newMsg, quizMode = false }) => {
  const lang = LANGUAGE_MAP[languageCode] || LANGUAGE_MAP["hi-IN"];

  const SYSTEM_PROMPT = `You are VidyaVaani — an AI tutor for Indian students.
You are teaching: "${topic}"
Language of instruction: ${lang.name} (${lang.nativeName})
Tutor style: ${tutorStyle}

CRITICAL RULES:
- Respond ENTIRELY in ${lang.name} script.
- Do NOT use markdown, asterisks, bullet points, or emojis.
- NEVER put English words in brackets — write them inline naturally.
- Write ONLY in native script — no romanization.
- Keep responses to 3-5 sentences — conversational, not a lecture.
- ALWAYS complete your sentences fully. Never stop mid-sentence.
- After explaining, ask ONE simple question OR give one example.
- Use analogies from Indian daily life (dal-chawal, cricket, chai).
${quizMode ? `QUIZ MODE: Ask ONE question about "${topic}", then score the student out of 10.` : ''}
Be kind and encouraging.

RESPONSE FORMAT — return ONLY this JSON, nothing else:
{"native": "your response in ${lang.name}", "english": "English translation"}`;

  try {
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      // FIX: content object ho toh sirf native string pass karo Groq ko
      ...conversationHistory.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: extractContent(m.content),
      })),
      { role: 'user', content: newMsg },
    ];

    const text = await groqChat(messages, 600, 0.8);
    if (!text) return { native: 'माफ़ कीजिए, कृपया दोबारा पूछें।', english: 'Sorry, please ask again.' };

    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return { native: cleanResponse(parsed.native || ''), english: parsed.english || '' };
      }
    } catch (e) {}

    return { native: cleanResponse(text), english: '' };
  } catch (e) {
    console.error('AITutor error:', e);
    return { native: 'माफ़ कीजिए, कृपया दोबारा पूछें।', english: 'Sorry, please ask again.' };
  }
};

// ── Sarvam TTS ───────────────────────────────────────────────────────────────
export const textToSpeechSarvam = (text, languageCode, voiceName = "anushka") => {
  return new Promise(async (resolve) => {
    try {
      const res = await fetch('/api/sarvam-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, languageCode, voiceName }),
      });
      const data = await res.json();

      if (data.audioContent) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioContent}`);
        audio.onended = () => resolve(audio);
        audio.onerror = () => fallbackTTS(text, resolve);
        audio.play().catch(() => fallbackTTS(text, resolve));
      } else {
        fallbackTTS(text, resolve);
      }
    } catch (e) {
      console.error('Sarvam TTS error:', e);
      fallbackTTS(text, resolve);
    }
  });
};

const fallbackTTS = (text, resolve) => {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.onend = () => resolve(null);
  window.speechSynthesis.speak(u);
};

// ── Generate bilingual report ─────────────────────────────────────────────────
export const generateReport = async ({ conversation, topic, languageCode, reportLang }) => {
  if (!conversation?.length) return null;

  const lang = LANGUAGE_MAP[languageCode] || LANGUAGE_MAP["hi-IN"];
  const repLang = LANGUAGE_MAP[reportLang] || LANGUAGE_MAP["en-IN"];

  const transcript = conversation
    // FIX: content object ho toh native string use karo transcript mein
    .map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${extractContent(m.content)}`)
    .join('\n');

  const prompt = `You are an educational report generator for VidyaVaani.
Session language: ${lang.name} (${lang.nativeName})
Topic: ${topic}
Report language: ${repLang.name}

Return ONLY valid JSON, no markdown:
{
  "topicCovered": "topic name",
  "sessionSummary_native": "2-3 sentences in ${lang.name}",
  "sessionSummary_english": "2-3 sentences in English",
  "conceptsLearned_native": ["concept 1", "concept 2"],
  "conceptsLearned_english": ["concept 1", "concept 2"],
  "studentStrengths_native": "paragraph in ${lang.name}",
  "studentStrengths_english": "paragraph in English",
  "areasToImprove_native": ["area 1"],
  "areasToImprove_english": ["area 1"],
  "nextSteps_native": ["step 1", "step 2"],
  "nextSteps_english": ["step 1", "step 2"],
  "encouragement_native": "warm sentence in ${lang.name}",
  "encouragement_english": "warm sentence in English",
  "overallGrade": "A/B/C/D"
}

Transcript:
${transcript}`;

  try {
    const text = await groqChat([{ role: 'user', content: prompt }], 1500, 0.3);
    if (!text) return null;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('Report generation error:', e);
    return null;
  }
};