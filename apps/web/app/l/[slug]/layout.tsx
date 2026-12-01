import React from 'react';

export default function PublicBioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex justify-center bg-zinc-950/5 selection:bg-blue-500 selection:text-white">
      <main className="w-full max-w-md min-h-screen flex flex-col shadow-2xl relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}
