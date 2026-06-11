// app/page.js
"use client";
import { useRouter } from "next/navigation";
import { Suspense } from "react";

function LandingContent() {
  const router = useRouter();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #0D1B2A 0%, #111827 50%, #0a1520 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-body)',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background motif — Ashoka Chakra style faint ring */}
      <div style={{
        position: 'absolute',
        width: 600,
        height: 600,
        borderRadius: '50%',
        border: '1px solid rgba(255,107,43,0.06)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%,-50%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: '50%',
        border: '1px solid rgba(255,107,43,0.08)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%,-50%)',
        pointerEvents: 'none',
      }} />

      {/* Saffron accent dot */}
      <div style={{
        width: 8, height: 8,
        borderRadius: '50%',
        background: 'var(--saffron)',
        marginBottom: 24,
        boxShadow: '0 0 20px rgba(255,107,43,0.5)',
      }} />

      <p style={{
        fontSize: '0.7rem',
        letterSpacing: '0.25em',
        textTransform: 'uppercase',
        color: 'var(--saffron)',
        marginBottom: 16,
        fontWeight: 500,
      }}>
        VIDYA TRACK — BUILD FOR GOOD: BHARAT
      </p>

      <h1 style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 'clamp(2.8rem, 6vw, 5rem)',
        fontWeight: 600,
        color: 'var(--chalk)',
        textAlign: 'center',
        lineHeight: 1.15,
        marginBottom: 12,
        letterSpacing: '-0.02em',
      }}>
        VidyaVaani
      </h1>

      <p style={{
        fontFamily: 'var(--font-devanagari)',
        fontSize: 'clamp(1rem, 2vw, 1.3rem)',
        color: 'var(--chalk-dim)',
        textAlign: 'center',
        marginBottom: 8,
        letterSpacing: '0.02em',
      }}>
        विद्या — ज्ञान · वाणी — आवाज़
      </p>

      <p style={{
        fontSize: '1rem',
        color: 'rgba(200,196,188,0.7)',
        textAlign: 'center',
        marginBottom: 48,
        maxWidth: 480,
        lineHeight: 1.7,
      }}>
        Your AI tutor that speaks to you in your own language —<br />
        Hindi, Bengali, Tamil, Telugu, and 18 more Indian languages.
      </p>

      {/* Language scroll strip */}
      <div style={{
        display: 'flex',
        gap: 12,
        marginBottom: 48,
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: 600,
      }}>
        {['हिन्दी', 'বাংলা', 'తెలుగు', 'मराठी', 'தமிழ்', 'ગુજરાતી', 'ಕನ್ನಡ', 'മലയാളം', 'ਪੰਜਾਬੀ', 'اردو', 'অসমীয়া', 'ओड़िया'].map(l => (
          <span key={l} style={{
            padding: '4px 12px',
            borderRadius: 100,
            border: '1px solid rgba(255,107,43,0.2)',
            fontSize: '0.82rem',
            color: 'rgba(200,196,188,0.7)',
            fontFamily: 'var(--font-devanagari)',
          }}>{l}</span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            background: 'var(--saffron)',
            color: '#fff',
            border: 'none',
            padding: '14px 32px',
            borderRadius: 100,
            fontSize: '0.95rem',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            boxShadow: '0 4px 24px rgba(255,107,43,0.35)',
            transition: 'all 0.2s',
          }}
        >
          अभी शुरू करें — Start Learning
        </button>
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            background: 'transparent',
            color: 'var(--chalk-dim)',
            border: '1px solid rgba(255,255,255,0.12)',
            padding: '14px 28px',
            borderRadius: 100,
            fontSize: '0.9rem',
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}
        >
          Browse as Guest
        </button>
      </div>

      {/* Feature strip */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 16,
        maxWidth: 760,
        width: '100%',
        marginTop: 80,
      }}>
        {[
          { icon: '🗣️', title: 'Voice in Your Language', desc: '22 Indian languages, real AI voice' },
          { icon: '📖', title: 'Any Subject', desc: 'Maths to history to coding' },
          { icon: '🎯', title: 'Quiz Mode', desc: 'Test yourself after learning' },
          { icon: '📄', title: 'Bilingual Reports', desc: 'Get reports in your language + English' },
        ].map(f => (
          <div key={f.title} style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 16,
            padding: '20px',
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--chalk)', marginBottom: 4 }}>{f.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--chalk-dim)', lineHeight: 1.5 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Suspense fallback={<div style={{ background: '#0D1B2A', minHeight: '100vh' }} />}>
      <LandingContent />
    </Suspense>
  );
}