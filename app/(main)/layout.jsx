// app/(main)/layout.jsx
"use client";
import ConvexClientProvider from "@/app/provider";
import AppHeader from "./_components/AppHeader";

export default function MainLayout({ children }) {
  return (
    <ConvexClientProvider>
      <AppHeader />
      <main style={{ minHeight: 'calc(100vh - 64px)', background: 'var(--ink)' }}>
        {children}
      </main>
    </ConvexClientProvider>
  );
}
