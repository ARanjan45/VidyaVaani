// app/(main)/_components/AppHeader.jsx
"use client";
import { useRouter } from "next/navigation";
import { UserButton } from "@stackframe/stack";

export default function AppHeader() {
  const router = useRouter();
  return (
    <header style={{
      height: 64,
      background: 'rgba(13, 27, 42, 0.85)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <button
        onClick={() => router.push('/dashboard')}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{
          width: 32, height: 32,
          borderRadius: '50%',
          background: 'var(--saffron)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.9rem',
          fontWeight: 700,
          color: '#fff',
        }}>व</div>
        <span style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.15rem',
          fontWeight: 600,
          color: 'var(--chalk)',
          letterSpacing: '-0.01em',
        }}>VidyaVaani</span>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          onClick={() => router.push('/history')}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--chalk-dim)',
            padding: '6px 16px',
            borderRadius: 100,
            fontSize: '0.8rem',
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}
        >
          My Sessions
        </button>
        <UserButton />
      </div>
    </header>
  );
}
