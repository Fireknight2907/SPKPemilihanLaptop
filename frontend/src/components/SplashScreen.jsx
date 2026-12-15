import React, { useEffect, useRef, useState } from 'react';

export default function SplashScreen({ ready, onReveal, onFinish }) {
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [exiting, setExiting] = useState(false);
  const onRevealRef = useRef(onReveal);
  const onFinishRef = useRef(onFinish);

  onRevealRef.current = onReveal;
  onFinishRef.current = onFinish;

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (minTimeDone && ready) {
      setExiting(true);
    }
  }, [minTimeDone, ready]);

  useEffect(() => {
    if (!exiting) return;
    onRevealRef.current?.();
    const doneTimer = setTimeout(() => {
      onFinishRef.current?.();
    }, 420);
    return () => clearTimeout(doneTimer);
  }, [exiting]);

  function handleSkip() {
    if (ready && !exiting) {
      setExiting(true);
    }
  }

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 transition-all duration-400 ease-out no-print ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="animate-logo-pop relative flex h-24 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2.5 shadow-lg shadow-blue-600/10">
          <img
            src="/logo.jpg"
            alt="Logo SPK Pemilihan Laptop"
            className="h-full w-full object-contain"
          />
        </div>

        <h1
          className="animate-fade-up mt-5 text-xl font-bold tracking-tight text-slate-900"
          style={{ animationDelay: '150ms' }}
        >
          SPK Pemilihan Laptop
        </h1>
        <p
          className="animate-fade-up mt-1 text-xs font-medium text-slate-500"
          style={{ animationDelay: '240ms' }}
        >
          Metode Simple Additive Weighting (SAW) • Teknik Informatika
        </p>

        <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-slate-100">
          <div className="animate-progress-fill h-full w-full rounded-full bg-blue-600" />
        </div>
      </div>
    </div>
  );
}
