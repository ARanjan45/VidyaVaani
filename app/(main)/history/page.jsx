// app/(main)/history/page.jsx
"use client";
import { Suspense } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@stackframe/stack";
import { useRouter } from "next/navigation";
import { LANGUAGE_MAP } from "@/services/Languages";
import { LoaderPinwheel } from "lucide-react";

function HistoryContent() {
  const user = useUser();
  const router = useRouter();
  const sessions = useQuery(api.TutorRoom.GetUserHistory, {
    userId: user?.id || undefined,
  });

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px', fontFamily: 'var(--font-body)' }}>
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--saffron)', marginBottom: 8 }}>
          मेरी पाठशाला
        </p>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--chalk)', fontWeight: 600 }}>
          My Learning Sessions
        </h1>
      </div>

      {!sessions ? (
        <p style={{ color: 'var(--chalk-dim)' }}>Loading sessions...</p>
      ) : sessions.length === 0 ? (
        <div style={{
          background: 'var(--surface-raised)',
          border: '1px solid var(--surface-border)',
          borderRadius: 20,
          padding: '40px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📚</div>
          <p style={{ color: 'var(--chalk-dim)' }}>No sessions yet. Start your first lesson!</p>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              marginTop: 16,
              background: 'var(--saffron)',
              color: '#fff',
              border: 'none',
              padding: '10px 24px',
              borderRadius: 100,
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
              fontWeight: 500,
            }}
          >
            Start Learning
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sessions.map((s) => {
            const lang = LANGUAGE_MAP[s.languageCode] || LANGUAGE_MAP['hi-IN'];
            const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric'
            }) : '';
            return (
              <div
                key={s._id}
                onClick={() => router.push(`/tutor-room/${s._id}`)}
                style={{
                  background: 'var(--surface-raised)',
                  border: '1px solid var(--surface-border)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  transition: 'border-color 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 40, height: 40,
                    borderRadius: '50%',
                    background: 'var(--saffron-pale)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.2rem',
                  }}>📖</div>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--chalk)' }}>{s.topic}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--chalk-dim)', marginTop: 2 }}>
                      {lang.nativeName} · {s.tutorName} · {date}
                      {s.quizMode && ' · 🎯 Quiz'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {s.feedback?.overallGrade && (
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: 'var(--saffron-pale)',
                      color: 'var(--saffron)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}>{s.feedback.overallGrade}</span>
                  )}
                  <span style={{ fontSize: '0.75rem', color: 'var(--chalk-dim)' }}>
                    {s.conversation?.length || 0} msgs →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <LoaderPinwheel size={28} style={{ color: 'var(--saffron)', animation: 'spin 1s linear infinite' }} />
      </div>
    }>
      <HistoryContent />
    </Suspense>
  );
}