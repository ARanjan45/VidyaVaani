// app/(main)/dashboard/page.jsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { INDIAN_LANGUAGES, TutorOptions, SubjectSuggestions } from "@/services/Languages";
import { LoaderPinwheel } from "lucide-react";

export default function Dashboard() {
  const router = useRouter();
  const createRoom = useMutation(api.TutorRoom.CreateNewRoom);

  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [reportLang, setReportLang] = useState("en-IN");
  const [selectedTutor, setSelectedTutor] = useState("Priya");
  const [quizMode, setQuizMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const activeTopic = topic === "Custom topic..." ? customTopic : topic;

  const handleStart = async () => {
    if (!activeTopic.trim() || !selectedTutor) return;
    setLoading(true);
    try {
      const id = await createRoom({
        topic: activeTopic.trim(),
        languageCode,
        reportLanguageCode: reportLang,
        tutorName: selectedTutor,
        quizMode,
      });
      router.push(`/tutor-room/${id}`);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const selectedLang = INDIAN_LANGUAGES.find(l => l.code === languageCode);

  return (
    <div style={{
      maxWidth: 860,
      margin: '0 auto',
      padding: '40px 24px',
      fontFamily: 'var(--font-body)',
    }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <p style={{
          fontSize: '0.7rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--saffron)',
          marginBottom: 8,
        }}>नई पाठशाला — NEW SESSION</p>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
          fontWeight: 600,
          color: 'var(--chalk)',
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
        }}>
          अपना अध्यापक चुनें
        </h1>
        <p style={{ color: 'var(--chalk-dim)', fontSize: '0.9rem', marginTop: 6 }}>
          Choose your tutor, topic, and language — then start learning
        </p>
      </div>

      <div style={{ display: 'grid', gap: 28 }}>

        {/* Step 1 — Topic */}
        <section style={sectionStyle}>
          <label style={labelStyle}>① What do you want to learn?</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {SubjectSuggestions.map(s => (
              <button
                key={s}
                onClick={() => setTopic(s)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 100,
                  border: topic === s ? '1px solid var(--saffron)' : '1px solid rgba(255,255,255,0.1)',
                  background: topic === s ? 'var(--saffron-pale)' : 'transparent',
                  color: topic === s ? 'var(--saffron)' : 'var(--chalk-dim)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  transition: 'all 0.15s',
                }}
              >{s}</button>
            ))}
          </div>
          {topic === "Custom topic..." && (
            <input
              type="text"
              placeholder="Type your topic here..."
              value={customTopic}
              onChange={e => setCustomTopic(e.target.value)}
              style={inputStyle}
            />
          )}
        </section>

        {/* Step 2 — Language */}
        <section style={sectionStyle}>
          <label style={labelStyle}>② Teaching language — अध्ययन की भाषा</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8, marginBottom: 8 }}>
            {INDIAN_LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => setLanguageCode(lang.code)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: languageCode === lang.code ? '1px solid var(--saffron)' : '1px solid rgba(255,255,255,0.07)',
                  background: languageCode === lang.code ? 'var(--saffron-pale)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{
                  fontFamily: 'var(--font-devanagari)',
                  fontSize: '0.9rem',
                  color: languageCode === lang.code ? 'var(--saffron)' : 'var(--chalk)',
                  fontWeight: 500,
                }}>{lang.nativeName}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--chalk-dim)', marginTop: 2 }}>{lang.name}</div>
              </button>
            ))}
          </div>
          {selectedLang && (
            <p style={{ fontSize: '0.8rem', color: 'var(--chalk-dim)', marginTop: 8 }}>
              🗺️ {selectedLang.region} · Script: {selectedLang.script}
            </p>
          )}
        </section>

        {/* Step 3 — Report language */}
        <section style={sectionStyle}>
          <label style={labelStyle}>③ Report language — रिपोर्ट की भाषा</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {INDIAN_LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => setReportLang(lang.code)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 100,
                  border: reportLang === lang.code ? '1px solid var(--leaf-light)' : '1px solid rgba(255,255,255,0.1)',
                  background: reportLang === lang.code ? 'var(--leaf-pale)' : 'transparent',
                  color: reportLang === lang.code ? 'var(--leaf-light)' : 'var(--chalk-dim)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-devanagari)',
                  transition: 'all 0.15s',
                }}
              >{lang.nativeName}</button>
            ))}
          </div>
        </section>

        {/* Step 4 — Choose tutor */}
        <section style={sectionStyle}>
          <label style={labelStyle}>④ Choose your tutor — अध्यापक</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {TutorOptions.map(t => (
              <button
                key={t.name}
                onClick={() => setSelectedTutor(t.name)}
                style={{
                  padding: '20px 16px',
                  borderRadius: 16,
                  border: selectedTutor === t.name ? '1px solid var(--saffron)' : '1px solid rgba(255,255,255,0.07)',
                  background: selectedTutor === t.name ? 'var(--saffron-pale)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>
                  {t.name === 'Priya' ? '👩‍🏫' : t.name === 'Arjun' ? '👨‍🏫' : '👩‍💼'}
                </div>
                <div style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: selectedTutor === t.name ? 'var(--saffron)' : 'var(--chalk)',
                  marginBottom: 4,
                }}>{t.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--chalk-dim)', lineHeight: 1.4 }}>
                  {t.style}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Step 5 — Quiz mode toggle */}
        <section style={{ ...sectionStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--chalk)' }}>
              🎯 Quiz Mode — परीक्षा मोड
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--chalk-dim)', marginTop: 3 }}>
              After teaching, tutor will quiz you and give a score
            </div>
          </div>
          <button
            onClick={() => setQuizMode(!quizMode)}
            style={{
              width: 48, height: 26,
              borderRadius: 13,
              background: quizMode ? 'var(--saffron)' : 'rgba(255,255,255,0.1)',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background 0.2s',
            }}
          >
            <div style={{
              position: 'absolute',
              width: 20, height: 20,
              borderRadius: '50%',
              background: '#fff',
              top: 3,
              left: quizMode ? 25 : 3,
              transition: 'left 0.2s',
            }} />
          </button>
        </section>

        {/* CTA */}
        <button
          disabled={!activeTopic.trim() || !selectedTutor || loading}
          onClick={handleStart}
          style={{
            background: !activeTopic.trim() || !selectedTutor || loading
              ? 'rgba(255,107,43,0.3)' : 'var(--saffron)',
            color: '#fff',
            border: 'none',
            padding: '16px 32px',
            borderRadius: 100,
            fontSize: '1rem',
            fontWeight: 600,
            cursor: !activeTopic.trim() || !selectedTutor || loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            fontFamily: 'var(--font-body)',
            boxShadow: !activeTopic.trim() || !selectedTutor || loading
              ? 'none' : '0 4px 24px rgba(255,107,43,0.35)',
            transition: 'all 0.2s',
            width: '100%',
          }}
        >
          {loading && <LoaderPinwheel size={18} className="animate-spin" />}
          {loading ? 'Setting up your session...' : 'पाठशाला शुरू करें — Begin Session 🎓'}
        </button>
      </div>
    </div>
  );
}

const sectionStyle = {
  background: 'var(--surface-raised)',
  border: '1px solid var(--surface-border)',
  borderRadius: 'var(--radius-card)',
  padding: '24px',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--chalk-dim)',
  marginBottom: 16,
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  color: 'var(--chalk)',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
  padding: '12px 16px',
  outline: 'none',
  boxSizing: 'border-box',
};
