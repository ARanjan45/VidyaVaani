// app/(main)/tutor-room/[roomid]/page.jsx
"use client";
import React, { useRef, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { TutorOptions, LANGUAGE_MAP } from '@/services/Languages';
import { AITutor, textToSpeechSarvam, generateReport } from '@/services/GlobalServices';
import { LoaderPinwheel, Mic, MicOff, StopCircle, Download } from 'lucide-react';

export default function TutorRoom() {
  const { roomid } = useParams();
  const router = useRouter();
  const roomData = useQuery(api.TutorRoom.GetRoom, { id: roomid });
  const saveConversation = useMutation(api.TutorRoom.SaveConversation);
  const saveReport = useMutation(api.TutorRoom.SaveReport);

  const [micOn, setMicOn] = useState(false);
  const [transcribe, setTranscribe] = useState('');
  const [conversation, setConversation] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [translationMap, setTranslationMap] = useState({});

  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const conversationRef = useRef([]);
  const currentAudio = useRef(null);
  const chatEndRef = useRef(null);
  const isProcessing = useRef(false);

  const lang = roomData ? (LANGUAGE_MAP[roomData.languageCode] || LANGUAGE_MAP['hi-IN']) : null;
  const tutorInfo = roomData ? TutorOptions.find(t => t.name === roomData.tutorName) : null;

  useEffect(() => { conversationRef.current = conversation; }, [conversation]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [conversation, aiLoading]);

  // Opening greeting
  useEffect(() => {
    if (!roomData || conversation.length > 0) return;
    const greeting = async () => {
      const greetMsg = lang?.greeting || "Hello! Let's start learning.";
      setConversation([{ role: 'assistant', content: greetMsg }]);
      conversationRef.current = [{ role: 'assistant', content: greetMsg }];
      await speakText(greetMsg, roomData.languageCode, tutorInfo?.sarvamVoice || 'anushka');
      fetchTranslation(greetMsg, 0, roomData.languageCode);
    };
    greeting();
  }, [roomData]);

  const stopCurrentAudio = () => {
    window.speechSynthesis?.cancel();
    if (currentAudio.current) {
      currentAudio.current.pause();
      currentAudio.current = null;
    }
  };

  const speakText = async (text, langCode, voice) => {
    stopCurrentAudio();
    const audio = await textToSpeechSarvam(text, langCode, voice);
    if (audio) currentAudio.current = audio;
  };

  const fetchTranslation = async (text, index, fromLang) => {
    if (fromLang === 'en-IN') {
      setTranslationMap(prev => ({ ...prev, [index]: text }));
      return;
    }
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `Translate to natural English. Return ONLY the translation:\n\n${text}` }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 300 }
          })
        }
      );
      const data = await res.json();
      const translation = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (translation) setTranslationMap(prev => ({ ...prev, [index]: translation }));
    } catch (e) { console.error('Translation error:', e); }
  };

  // ── Start recording (press & hold style — click to start, click to stop) ──
  const startListening = async () => {
    if (isProcessing.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks.current = [];
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mr.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.current.push(e.data); };
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        await processAudio();
      };
      mr.start();
      mediaRecorder.current = mr;
      setMicOn(true);
    } catch (e) {
      console.error('Mic error:', e);
      alert('Microphone access denied. Please allow mic access and try again.');
    }
  };

  const stopListening = () => {
    if (mediaRecorder.current?.state === 'recording') {
      mediaRecorder.current.stop();
    }
    setMicOn(false);
  };

  const processAudio = async () => {
    if (!audioChunks.current.length || isProcessing.current) return;
    isProcessing.current = true;
    setAiLoading(true);

    try {
      const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');
      formData.append('languageCode', roomData.languageCode);

      const sttRes = await fetch('/api/sarvam-stt', { method: 'POST', body: formData });
      const sttData = await sttRes.json();
      const userText = sttData.transcript?.trim();

      if (!userText) {
        setAiLoading(false);
        isProcessing.current = false;
        setTranscribe('(Could not hear clearly, please try again)');
        setTimeout(() => setTranscribe(''), 3000);
        return;
      }

      setTranscribe('');
      const newConv = [...conversationRef.current, { role: 'user', content: userText }];
      setConversation(newConv);
      conversationRef.current = newConv;
      fetchTranslation(userText, newConv.length - 1, roomData.languageCode);

      // Get AI response
      const aiResp = await AITutor({
        topic: roomData.topic,
        languageCode: roomData.languageCode,
        tutorStyle: tutorInfo?.style || 'gentle and patient',
        conversationHistory: conversationRef.current,
        newMsg: userText,
        quizMode: roomData.quizMode,
      });

      // FIX: aiResp is {native, english} — extract strings before storing
      const aiNative = aiResp?.native || aiResp || 'माफ़ कीजिए, कृपया दोबारा पूछें।';
      const aiEnglish = aiResp?.english || '';

      const updatedConv = [...conversationRef.current, { role: 'assistant', content: aiNative }];
      setConversation(updatedConv);
      conversationRef.current = updatedConv;

      // Show English translation inline from aiResp instead of re-fetching
      setTranslationMap(prev => ({ ...prev, [updatedConv.length - 1]: aiEnglish }));

      await saveConversation({ id: roomid, conversation: updatedConv });
      await speakText(aiNative, roomData.languageCode, tutorInfo?.sarvamVoice === 'arjun' ? 'abhilash' : 'anushka');
    } catch (e) {
      console.error('Process audio error:', e);
    } finally {
      setAiLoading(false);
      isProcessing.current = false;
    }
  };

  const endSession = async () => {
    stopListening();
    stopCurrentAudio();
    setSessionEnded(true);
    if (conversationRef.current.length > 1) {
      setGeneratingReport(true);
      const report = await generateReport({
        conversation: conversationRef.current,
        topic: roomData.topic,
        languageCode: roomData.languageCode,
        reportLang: roomData.reportLanguageCode,
      });
      setReportData(report);
      if (report) await saveReport({ id: roomid, feedback: report });
      setGeneratingReport(false);
    }
  };

  const downloadReport = async () => {
    if (!reportData) return;
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const lang_ = LANGUAGE_MAP[roomData.languageCode] || LANGUAGE_MAP['hi-IN'];

    doc.setFontSize(20); doc.setTextColor(255, 107, 43);
    doc.text('VidyaVaani — Learning Report', 20, 25);
    doc.setFontSize(11); doc.setTextColor(80, 80, 80);
    doc.text(`Topic: ${roomData.topic}`, 20, 38);
    doc.text(`Language: ${lang_.name} (${lang_.nativeName})`, 20, 46);
    doc.text(`Tutor: ${roomData.tutorName}  |  Grade: ${reportData.overallGrade || 'B'}`, 20, 54);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 20, 62);
    doc.setDrawColor(255, 107, 43); doc.line(20, 68, 190, 68);

    let y = 78;
    const addSection = (title, native, eng) => {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFontSize(12); doc.setTextColor(255, 107, 43);
      doc.text(title, 20, y); y += 8;
      doc.setFontSize(9); doc.setTextColor(50, 50, 50);
      if (native) { const l = doc.splitTextToSize(`[${lang_.name}] ${native}`, 170); doc.text(l, 20, y); y += l.length * 5 + 4; }
      if (eng && eng !== native) { doc.setTextColor(80, 80, 80); const l = doc.splitTextToSize(`[English] ${eng}`, 170); doc.text(l, 20, y); y += l.length * 5 + 10; }
    };

    addSection('Summary', reportData.sessionSummary_native, reportData.sessionSummary_english);
    if (reportData.conceptsLearned_native?.length) addSection('Concepts Learned', reportData.conceptsLearned_native.join(' | '), reportData.conceptsLearned_english?.join(' | '));
    addSection('Strengths', reportData.studentStrengths_native, reportData.studentStrengths_english);
    if (reportData.nextSteps_native?.length) addSection('Next Steps', reportData.nextSteps_native.join(' | '), reportData.nextSteps_english?.join(' | '));
    addSection('Message from Tutor', reportData.encouragement_native, reportData.encouragement_english);
    doc.save(`VidyaVaani_${roomData.topic.replace(/\s+/g, '_')}.pdf`);
  };

  if (!roomData) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
      <LoaderPinwheel size={28} style={{ color: 'var(--saffron)', animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px', fontFamily: 'var(--font-body)', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 20, padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--saffron-pale)', border: '1px solid rgba(255,107,43,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            {tutorInfo?.name === 'Priya' ? '👩‍🏫' : tutorInfo?.name === 'Arjun' ? '👨‍🏫' : '👩‍💼'}
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--chalk)' }}>{tutorInfo?.name} · {lang?.nativeName}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--chalk-dim)', marginTop: 2 }}>📚 {roomData.topic} {roomData.quizMode && '· 🎯 Quiz Mode'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={() => setShowTranslation(!showTranslation)} style={smallBtnStyle}>{showTranslation ? '🔤 Hide EN' : '🔤 Show EN'}</button>
          {!sessionEnded && <button onClick={endSession} style={{ ...smallBtnStyle, borderColor: 'rgba(220,60,60,0.3)', color: '#ff6b6b' }}><StopCircle size={13} /> End Session</button>}
        </div>
      </div>

      {/* Chat panels */}
      <div style={{ display: 'grid', gridTemplateColumns: showTranslation ? '1fr 1fr' : '1fr', gap: 16 }}>
        {/* Native language chat */}
        <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 20, padding: 16, minHeight: 400, maxHeight: 520, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--saffron)', marginBottom: 8 }}>{lang?.nativeName} · {lang?.script}</div>
          {conversation.map((msg, i) => (
            <div key={i} className={`animate-fade-up ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`} style={{ fontFamily: 'var(--font-devanagari)' }}>
              {msg.role === 'assistant' && <span style={{ fontSize: '0.68rem', color: 'var(--chalk-dim)', display: 'block', marginBottom: 4 }}>{tutorInfo?.name}</span>}
              {msg.content}
            </div>
          ))}
          {aiLoading && (
            <div className="chat-bubble-ai" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--saffron)', animation: `wave-bar 0.8s ease-in-out ${i*0.15}s infinite` }} />)}
            </div>
          )}
          {transcribe && <div style={{ padding: '8px 14px', borderRadius: 12, background: 'rgba(255,107,43,0.06)', border: '1px dashed rgba(255,107,43,0.2)', fontSize: '0.82rem', color: 'rgba(200,196,188,0.7)', fontStyle: 'italic' }}>🎤 {transcribe}</div>}
          <div ref={chatEndRef} />
        </div>

        {/* English translation */}
        {showTranslation && (
          <div style={{ background: 'rgba(26,34,52,0.6)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20, padding: 16, minHeight: 400, maxHeight: 520, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--leaf-light)', marginBottom: 8 }}>English Translation</div>
            {conversation.map((msg, i) => (
              <div key={i} style={{ padding: '10px 14px', borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px', background: msg.role === 'user' ? 'rgba(45,122,79,0.08)' : 'rgba(255,255,255,0.03)', border: `1px solid ${msg.role === 'user' ? 'rgba(45,122,79,0.15)' : 'rgba(255,255,255,0.05)'}`, fontSize: '0.85rem', color: translationMap[i] ? 'var(--chalk)' : 'var(--chalk-dim)', lineHeight: 1.6, alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '90%' }}>
                {translationMap[i] || <span style={{ color: 'rgba(200,196,188,0.3)', fontSize: '0.78rem' }}>translating...</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mic controls */}
      {!sessionEnded && (
        <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 20, padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <button
              onClick={micOn ? stopListening : startListening}
              disabled={aiLoading}
              style={{ width: 72, height: 72, borderRadius: '50%', border: 'none', background: micOn ? 'var(--saffron)' : 'rgba(255,107,43,0.15)', cursor: aiLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', transition: 'all 0.2s', boxShadow: micOn ? '0 0 24px rgba(255,107,43,0.4)' : 'none' }}
            >
              {micOn ? <MicOff size={26} color="#fff" /> : <Mic size={26} color="var(--saffron)" />}
              {micOn && <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: '2px solid var(--saffron)', animation: 'pulse-ring 1.2s ease-out infinite', opacity: 0.5 }} />}
            </button>
            {micOn && (
              <div style={{ display: 'flex', gap: 3, alignItems: 'center', height: 32 }}>
                {[0,1,2,3,4].map(i => <div key={i} style={{ width: 4, borderRadius: 2, background: 'var(--saffron)', animation: `wave-bar 0.6s ease-in-out ${i*0.1}s infinite` }} />)}
              </div>
            )}
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--chalk-dim)', textAlign: 'center' }}>
            {aiLoading ? `${tutorInfo?.name} is thinking...` : micOn ? `Recording... tap again to stop & send` : `Tap mic → speak in ${lang?.name} → tap again to send`}
          </p>
          <p style={{ fontSize: '0.7rem', color: 'rgba(200,196,188,0.4)' }}>Powered by Sarvam AI · {lang?.nativeName} speech recognition</p>
        </div>
      )}

      {/* Report */}
      {sessionEnded && (
        <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: 20, padding: '28px' }}>
          {generatingReport ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '24px 0' }}>
              <LoaderPinwheel size={28} style={{ color: 'var(--saffron)', animation: 'spin 1s linear infinite' }} />
              <p style={{ color: 'var(--chalk-dim)', fontSize: '0.9rem' }}>Generating your bilingual report...</p>
            </div>
          ) : reportData ? (
            <div style={{ display: 'grid', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--saffron)', marginBottom: 6 }}>Session Complete</div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--chalk)', fontWeight: 600 }}>{reportData.topicCovered}</h2>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ padding: '12px 20px', borderRadius: 12, background: 'var(--saffron-pale)', border: '1px solid rgba(255,107,43,0.2)', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--saffron)' }}>{reportData.overallGrade}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--chalk-dim)' }}>Grade</div>
                  </div>
                  <button onClick={downloadReport} style={{ padding: '12px 20px', borderRadius: 12, background: 'var(--leaf-pale)', border: '1px solid rgba(76,175,120,0.2)', color: 'var(--leaf-light)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontFamily: 'var(--font-body)' }}>
                    <Download size={16} /><span style={{ fontSize: '0.7rem' }}>PDF</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={reportCardStyle}><div style={reportCardLabel}>{lang?.nativeName}</div><p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--chalk)', fontFamily: 'var(--font-devanagari)' }}>{reportData.sessionSummary_native}</p></div>
                <div style={reportCardStyle}><div style={reportCardLabel}>English</div><p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--chalk)' }}>{reportData.sessionSummary_english}</p></div>
              </div>

              {reportData.encouragement_native && (
                <div style={{ ...reportCardStyle, background: 'var(--saffron-pale)', borderColor: 'rgba(255,107,43,0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.2rem', marginBottom: 8 }}>🌟</div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--chalk)', fontFamily: 'var(--font-devanagari)', lineHeight: 1.7 }}>{reportData.encouragement_native}</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--chalk-dim)', marginTop: 6 }}>{reportData.encouragement_english}</p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => router.push('/dashboard')} style={{ background: 'var(--saffron)', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: 100, fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>नया विषय — New Topic</button>
                <button onClick={downloadReport} style={{ background: 'transparent', color: 'var(--leaf-light)', border: '1px solid rgba(76,175,120,0.3)', padding: '12px 24px', borderRadius: 100, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 8 }}><Download size={14} /> Download Bilingual PDF</button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--chalk-dim)' }}>
              Session saved.
              <button onClick={() => router.push('/dashboard')} style={{ ...smallBtnStyle, marginTop: 16 }}>← Back to Dashboard</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const smallBtnStyle = { padding: '6px 14px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--chalk-dim)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-body)' };
const reportCardStyle = { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px' };
const reportCardLabel = { fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--chalk-dim)', marginBottom: 10 };