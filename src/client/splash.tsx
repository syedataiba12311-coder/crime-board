import './index.css';

import { context, navigateTo, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { CaseInitResponse, PublicCase } from '../shared/api';
import { CASE_001_PUBLIC } from './caseData';

export const Splash = () => {
  const [dailyCase, setDailyCase] = useState<PublicCase>(CASE_001_PUBLIC);
  const [solveRate, setSolveRate] = useState<number | null>(null);
  const [totalSubmissions, setTotalSubmissions] = useState<number>(0);
  const [alreadySubmitted, setAlreadySubmitted] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadDailySummary = async () => {
      try {
        const res = await fetch('/api/case/init');
        if (!res.ok) return;
        const data: CaseInitResponse = await res.json();
        if (!active) return;
        setDailyCase(data.activeCase);
        setSolveRate(data.verdict.solveRate);
        setTotalSubmissions(data.verdict.totalSubmissions);
        setAlreadySubmitted(Boolean(data.previousSubmission));
      } catch {
        // Fallback to CASE_001_PUBLIC when rendered outside Devvit server
      }
    };
    void loadDailySummary();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#0b1120] px-6 py-7 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl text-orange-400">⌕</span>
            <span className="text-base font-black tracking-[0.18em]">
              CASEFILES
            </span>
          </div>
          <p className="text-[10px] tracking-[0.24em] text-slate-500">
            THE DAILY REDDIT INVESTIGATION
          </p>
        </div>

        <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-orange-400">
          {dailyCase.caseNumber}
        </span>
      </div>

      <section className="my-auto py-6">
        <p className="text-xs font-bold tracking-[0.2em] text-orange-400">
          WELCOME, u/{context.username ?? 'detective'} ·{' '}
          {dailyCase.genre.toUpperCase()}
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
          {dailyCase.title}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          {dailyCase.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-300">
          <span className="rounded-md border border-slate-800 bg-[#111b2e] px-3 py-1.5">
            0{dailyCase.suspects.length} Suspects
          </span>
          <span className="rounded-md border border-slate-800 bg-[#111b2e] px-3 py-1.5">
            0{dailyCase.evidence.length} Evidence Files
          </span>
          <span className="rounded-md border border-slate-800 bg-[#111b2e] px-3 py-1.5 text-orange-400">
            {dailyCase.maxScore.toLocaleString()} Max Score
          </span>
          {totalSubmissions > 0 && solveRate !== null && (
            <span className="rounded-md border border-slate-800 bg-[#111b2e] px-3 py-1.5 text-emerald-400">
              {solveRate}% Solve Rate ({totalSubmissions})
            </span>
          )}
        </div>

        <button
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
          className="mt-6 rounded-lg bg-orange-600 px-6 py-3.5 text-xs font-black tracking-widest text-white transition hover:bg-orange-500"
        >
          {alreadySubmitted
            ? 'VIEW YOUR VERDICT →'
            : 'OPEN CASE FILE & INVESTIGATE →'}
        </button>
      </section>

      <footer className="flex items-center justify-between border-t border-slate-800 pt-4 text-[11px] text-slate-500">
        <span>ONE CASE. ONE COMMUNITY. ONE TRUTH.</span>
        <button
          className="cursor-pointer text-slate-400 transition hover:text-orange-400"
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Devvit Docs
        </button>
      </footer>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
