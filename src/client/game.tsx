import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type {
  CaseInitResponse,
  CaseScheduleEntry,
  CommunityVerdict,
  LeaderboardEntry,
  PlayerStats,
  PublicCase,
  SubmissionRequest,
  SubmissionResult,
} from '../shared/api';
import { CASE_001_PUBLIC, DEFAULT_SCHEDULE, RANK_LEVELS } from './caseData';
import './index.css';

type Tab = 'evidence' | 'suspects' | 'timeline';
type Screen = 'home' | 'investigate';

const TABS: { id: Tab; label: string }[] = [
  { id: 'evidence', label: 'EVIDENCE' },
  { id: 'suspects', label: 'INTERROGATE' },
  { id: 'timeline', label: 'TIMELINE' },
];

const INITIAL_PLAYER_STATS: PlayerStats = {
  username: 'detective',
  totalScore: 0,
  casesSolved: 0,
  casesAttempted: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastDailySolvedDate: null,
  rank: 'Junior Detective',
  solvedCaseIds: [],
};

const createFallbackVerdict = (caseData: PublicCase): CommunityVerdict => ({
  totalSubmissions: 0,
  solvedCount: 0,
  solveRate: 0,
  suspectBreakdown: caseData.suspects.map((suspect) => ({
    suspectId: suspect.id,
    name: suspect.name,
    count: 0,
    percentage: 0,
  })),
});

const formatElapsed = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const App = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [activeTab, setActiveTab] = useState<Tab>('evidence');
  const [activeCase, setActiveCase] = useState<PublicCase>(CASE_001_PUBLIC);
  const [dailyCaseId, setDailyCaseId] = useState<string>(CASE_001_PUBLIC.id);
  const [schedule, setSchedule] = useState<CaseScheduleEntry[]>(DEFAULT_SCHEDULE);
  const [playerStats, setPlayerStats] =
    useState<PlayerStats>(INITIAL_PLAYER_STATS);
  const [verdict, setVerdict] = useState<CommunityVerdict>(() =>
    createFallbackVerdict(CASE_001_PUBLIC)
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(
    'e1'
  );
  const [reviewedEvidenceIds, setReviewedEvidenceIds] = useState<string[]>([
    'e1',
  ]);
  const [clearedSuspectIds, setClearedSuspectIds] = useState<string[]>([]);
  const [interrogatedSuspectIds, setInterrogatedSuspectIds] = useState<
    string[]
  >([]);
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(
    null
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [showLeadHint, setShowLeadHint] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [submissionResult, setSubmissionResult] =
    useState<SubmissionResult | null>(null);
  const [loadingCase, setLoadingCase] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const applyCaseData = useCallback((data: CaseInitResponse) => {
    setActiveCase(data.activeCase);
    setDailyCaseId(data.dailyCaseId);
    setSchedule(data.schedule);
    setPlayerStats(data.playerStats);
    setVerdict(data.verdict);
    setLeaderboard(data.leaderboard);
    setSubmissionResult(data.previousSubmission);

    const firstEvidence = data.activeCase.evidence[0]?.id ?? null;
    setExpandedEvidenceId(firstEvidence);
    setReviewedEvidenceIds(firstEvidence ? [firstEvidence] : []);
    setClearedSuspectIds([]);
    setInterrogatedSuspectIds([]);
    setShowLeadHint(false);
    setElapsedSeconds(0);

    if (data.previousSubmission) {
      setSelectedSuspectId(data.previousSubmission.submittedSuspectId);
      setSelectedEvidenceIds(data.previousSubmission.submittedEvidenceIds);
    } else {
      setSelectedSuspectId(null);
      setSelectedEvidenceIds([]);
    }
  }, []);

  const loadCase = useCallback(
    async (caseId: string) => {
      setLoadingCase(true);
      setErrorMessage(null);
      try {
        const response = await fetch(
          `/api/case/init?caseId=${encodeURIComponent(caseId)}`
        );
        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
        const data: CaseInitResponse = await response.json();
        applyCaseData(data);
      } catch {
        setErrorMessage('Could not load case from server.');
      } finally {
        setLoadingCase(false);
      }
    },
    [applyCaseData]
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const response = await fetch('/api/case/init');
        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
        const data: CaseInitResponse = await response.json();
        if (active) {
          applyCaseData(data);
        }
      } catch {
        // Keep client bootstrap data when API is unavailable during static preview
      } finally {
        if (active) {
          setLoadingCase(false);
        }
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [applyCaseData]);

  useEffect(() => {
    if (screen !== 'investigate' || submissionResult) return;
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [screen, submissionResult]);

  const inspectEvidence = (evidenceId: string) => {
    setExpandedEvidenceId((prev) => (prev === evidenceId ? null : evidenceId));
    setReviewedEvidenceIds((prev) =>
      prev.includes(evidenceId) ? prev : [...prev, evidenceId]
    );
  };

  const toggleSuspectCleared = (suspectId: string) => {
    if (submissionResult) return;
    setClearedSuspectIds((prev) => {
      if (prev.includes(suspectId)) {
        return prev.filter((id) => id !== suspectId);
      }
      return [...prev, suspectId];
    });
    if (selectedSuspectId === suspectId) {
      setSelectedSuspectId(null);
    }
  };

  const selectPrimeSuspect = (suspectId: string) => {
    if (submissionResult) return;
    setClearedSuspectIds((prev) => prev.filter((id) => id !== suspectId));
    setSelectedSuspectId(suspectId);
    setErrorMessage(null);
  };

  const toggleInterrogate = (suspectId: string) => {
    setInterrogatedSuspectIds((prev) =>
      prev.includes(suspectId)
        ? prev.filter((id) => id !== suspectId)
        : [...prev, suspectId]
    );
  };

  const toggleEvidencePin = (evidenceId: string) => {
    if (submissionResult) return;
    setErrorMessage(null);
    setSelectedEvidenceIds((prev) => {
      if (prev.includes(evidenceId)) {
        return prev.filter((id) => id !== evidenceId);
      }
      if (prev.length >= activeCase.requiredEvidenceCount) {
        setErrorMessage(
          `Max ${activeCase.requiredEvidenceCount} proof files allowed — unpin one to swap.`
        );
        return prev;
      }
      return [...prev, evidenceId];
    });
  };

  const handleJumpToEvidence = (evidenceId: string) => {
    setActiveTab('evidence');
    setExpandedEvidenceId(evidenceId);
    setReviewedEvidenceIds((prev) =>
      prev.includes(evidenceId) ? prev : [...prev, evidenceId]
    );
  };

  const handleSubmitAccusation = async () => {
    if (
      !selectedSuspectId ||
      selectedEvidenceIds.length !== activeCase.requiredEvidenceCount
    ) {
      setErrorMessage(
        `Pick 1 culprit and ${activeCase.requiredEvidenceCount} proof files first.`
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const payload: SubmissionRequest = {
      caseId: activeCase.id,
      suspectId: selectedSuspectId,
      evidenceIds: selectedEvidenceIds,
    };

    try {
      const response = await fetch('/api/case/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `HTTP ${response.status}`);
      }

      const result: SubmissionResult = await response.json();
      setSubmissionResult(result);
      setPlayerStats(result.playerStats);
      setVerdict(result.verdict);
      setLeaderboard(result.leaderboard);
    } catch {
      setErrorMessage(
        'Could not reach the CaseFiles validation server. Start the Devvit server (`npm run dev`) to validate your accusation and record your score.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyShareSummary = async () => {
    if (!submissionResult) return;
    const statusLabel = submissionResult.solved ? 'SOLVED' : 'CLOSED';
    const summaryText = [
      `r/CaseFiles — ${activeCase.caseNumber}: ${activeCase.title} [${statusLabel}]`,
      `Score: ${submissionResult.totalScore.toLocaleString()} / ${submissionResult.maxScore.toLocaleString()} | Time: ${formatElapsed(elapsedSeconds)}`,
      `Culprit: ${submissionResult.isSuspectCorrect ? 'Verified' : 'Missed'} | Key Proof: ${submissionResult.matchedEvidenceIds.length}/${activeCase.requiredEvidenceCount}`,
      `Rank: ${playerStats.rank} | Streak: ${playerStats.currentStreak}d`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      showToast('Case summary copied for Reddit comments!');
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  const selectedSuspectObj = activeCase.suspects.find(
    (s) => s.id === selectedSuspectId
  );

  const canSubmit =
    Boolean(selectedSuspectId) &&
    selectedEvidenceIds.length === activeCase.requiredEvidenceCount &&
    !submitting &&
    !submissionResult;

  return (
    <main className="min-h-screen bg-[#0b1120] pb-16 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <button
            onClick={() => setScreen('home')}
            className="text-left transition hover:opacity-90"
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl text-orange-400">⌕</span>
              <span className="text-xl font-black tracking-[0.18em]">
                CASEFILES
              </span>
            </div>
            <p className="mt-1 text-[10px] tracking-[0.25em] text-slate-500">
              THE DAILY REDDIT INVESTIGATION · ONE CASE · ONE TRUTH
            </p>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {screen === 'investigate' && !submissionResult && (
              <div className="rounded-lg border border-slate-800 bg-[#111b2e] px-3 py-1.5 text-xs font-bold text-slate-300">
                ⏱ {formatElapsed(elapsedSeconds)}
              </div>
            )}

            <div className="rounded-lg border border-slate-800 bg-[#111b2e] px-3 py-1.5 text-right">
              <p className="text-[10px] font-bold tracking-widest text-slate-500">
                {playerStats.rank.toUpperCase()}
              </p>
              <p className="text-xs font-bold text-slate-200">
                {playerStats.totalScore.toLocaleString()} PTS ·{' '}
                <span className="text-orange-400">
                  {playerStats.currentStreak}D STREAK
                </span>
              </p>
            </div>

            <div className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-xs font-bold tracking-wider text-orange-400">
              {activeCase.caseNumber}
            </div>
          </div>
        </header>

        {screen === 'home' ? (
          /* HOME SCREEN */
          <section className="py-8 sm:py-12">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-bold tracking-[0.2em] text-orange-400">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                {activeCase.id === dailyCaseId
                  ? "TODAY'S DAILY CASE (STREAK ELIGIBLE)"
                  : 'ARCHIVE PRACTICE CASE'}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">{activeCase.dateKey}</span>
              <span className="text-slate-600">·</span>
              <span className="rounded border border-slate-700 px-2 py-0.5 text-[10px] text-slate-300">
                {activeCase.genre.toUpperCase()}
              </span>
            </div>

            <div className="grid gap-8 md:grid-cols-[1.35fr_0.65fr] md:items-start">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-widest text-slate-500">
                  {activeCase.location.toUpperCase()} · WINDOW:{' '}
                  {activeCase.incidentWindow}
                </p>

                <h1 className="text-4xl font-black leading-tight sm:text-6xl">
                  {activeCase.title}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
                  {activeCase.summary}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setScreen('investigate')}
                    disabled={loadingCase}
                    className="w-full rounded-lg bg-orange-600 px-6 py-4 text-sm font-black tracking-widest text-white transition hover:bg-orange-500 disabled:opacity-50 sm:w-auto"
                  >
                    {submissionResult
                      ? 'REVIEW CASE & VERDICT →'
                      : 'CRACK THE CASE →'}
                  </button>
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  2-minute deduction: eliminate verified alibis, pin{' '}
                  {activeCase.requiredEvidenceCount} decisive clues, expose the
                  lie.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-6">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-slate-500">
                    CASE BRIEFING
                  </span>
                  <span
                    className={
                      submissionResult
                        ? 'text-xs font-bold text-emerald-400'
                        : 'text-xs font-bold text-orange-400'
                    }
                  >
                    {submissionResult ? '● SUBMITTED' : '● OPEN'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-3xl font-black">
                      0{activeCase.suspects.length}
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-slate-500">
                      Suspects
                    </p>
                  </div>
                  <div>
                    <p className="text-3xl font-black">
                      0{activeCase.evidence.length}
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-slate-500">
                      Evidence files
                    </p>
                  </div>
                  <div>
                    <p className="text-3xl font-black text-orange-400">
                      {activeCase.maxScore.toLocaleString()}
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-slate-500">
                      Max score
                    </p>
                  </div>
                  <div>
                    <p className="text-3xl font-black">
                      {verdict.totalSubmissions > 0
                        ? `${verdict.solveRate}%`
                        : '—'}
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-slate-500">
                      Solve rate
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Suspects Preview */}
            <div className="mt-10 border-t border-slate-800 pt-7">
              <p className="mb-4 text-xs font-bold tracking-widest text-slate-500">
                THE FOUR PERSONS OF INTEREST
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                {activeCase.suspects.map((suspect) => (
                  <div
                    key={suspect.id}
                    className="rounded-lg border border-slate-800 bg-[#111b2e] p-4"
                  >
                    <div
                      className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${suspect.color} text-xs font-black`}
                    >
                      {suspect.initials}
                    </div>
                    <p className="text-sm font-bold">{suspect.name}</p>
                    <p className="mt-0.5 text-xs text-orange-400/80">
                      {suspect.role}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {suspect.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Case Schedule & Community Ranks */}
            <div className="mt-10 grid gap-6 border-t border-slate-800 pt-7 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-bold tracking-widest text-orange-400">
                    DAILY CASE ROTATION
                  </p>
                  <span className="text-[11px] text-slate-500">
                    Same mystery for every detective
                  </span>
                </div>
                <div className="space-y-2">
                  {schedule.map((item) => {
                    const isActive = item.id === activeCase.id;
                    const isSolved = playerStats.solvedCaseIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => void loadCase(item.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition ${
                          isActive
                            ? 'border-orange-500 bg-orange-500/10'
                            : 'border-slate-800 bg-[#0b1120] hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-200">
                            Day {item.day} · {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.caseNumber} · {item.genre} · {item.dateKey}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold tracking-wider text-orange-400">
                          {isSolved
                            ? 'SOLVED ✓'
                            : item.id === dailyCaseId
                              ? 'TODAY'
                              : 'OPEN'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-5">
                <p className="mb-4 text-xs font-bold tracking-widest text-orange-400">
                  DETECTIVE RANKS & LEADERBOARD
                </p>
                <div className="mb-5 grid grid-cols-2 gap-2">
                  {RANK_LEVELS.map((tier) => {
                    const achieved = playerStats.totalScore >= tier.minScore;
                    return (
                      <div
                        key={tier.rank}
                        className={`rounded-lg border px-3 py-2 ${
                          achieved
                            ? 'border-orange-500/40 bg-orange-500/10 text-orange-300'
                            : 'border-slate-800 bg-[#0b1120] text-slate-500'
                        }`}
                      >
                        <p className="text-xs font-bold">{tier.rank}</p>
                        <p className="text-[10px]">
                          {tier.minScore.toLocaleString()}+ pts
                        </p>
                      </div>
                    );
                  })}
                </div>

                <p className="mb-2 text-[11px] font-bold tracking-widest text-slate-500">
                  TOP INVESTIGATORS
                </p>
                {leaderboard.length === 0 ? (
                  <p className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 text-xs text-slate-500">
                    No cases scored yet in this thread. Solve today’s case to
                    claim #1!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.slice(0, 5).map((entry, idx) => (
                      <div
                        key={entry.username}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2 text-xs"
                      >
                        <span className="font-bold text-slate-200">
                          #{idx + 1} u/{entry.username}
                        </span>
                        <span className="text-slate-400">
                          {entry.totalScore.toLocaleString()} pts ·{' '}
                          {entry.streak}d
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          /* INVESTIGATION SCREEN */
          <section className="py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setScreen('home')}
                className="text-xs font-bold tracking-wider text-slate-400 hover:text-orange-400"
              >
                ← BACK TO BRIEFING
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() => setShowLeadHint((prev) => !prev)}
                  className="rounded-md border border-slate-700 bg-[#111b2e] px-2.5 py-1 font-bold text-amber-300 transition hover:border-amber-400"
                >
                  {showLeadHint ? 'Hide Detective Lead' : '💡 Need a Lead?'}
                </button>
                <span className="rounded-md border border-slate-800 bg-[#111b2e] px-2.5 py-1 text-slate-400">
                  Files: {reviewedEvidenceIds.length}/
                  {activeCase.evidence.length}
                </span>
              </div>
            </div>

            {showLeadHint && (
              <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-200">
                <strong className="tracking-wider">DETECTIVE LEAD: </strong>
                Cross off any suspect whose alibi is backed by continuous logs
                or witnesses during{' '}
                <strong className="text-white">
                  {activeCase.incidentWindow}
                </strong>
                . Then pin the 3 files proving{' '}
                <strong>broken alibi + physical link + motive</strong>.
              </div>
            )}

            {/* Live Suspect Elimination Bar */}
            {!submissionResult && (
              <div className="mb-5 rounded-xl border border-slate-800 bg-[#111b2e] p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold tracking-widest text-orange-400">
                    SUSPECT ELIMINATION BOARD
                  </p>
                  <span className="text-[11px] text-slate-500">
                    Tap a suspect to accuse · Tap ✕ to cross out verified alibis
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activeCase.suspects.map((suspect) => {
                    const isCleared = clearedSuspectIds.includes(suspect.id);
                    const isAccused = selectedSuspectId === suspect.id;
                    return (
                      <div
                        key={suspect.id}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-2 transition ${
                          isAccused
                            ? 'border-orange-500 bg-orange-500/15'
                            : isCleared
                              ? 'border-slate-800/70 bg-[#0b1120] opacity-55'
                              : 'border-slate-700 bg-[#0b1120]'
                        }`}
                      >
                        <button
                          onClick={() => selectPrimeSuspect(suspect.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${suspect.color} text-[10px] font-black`}
                          >
                            {suspect.initials}
                          </span>
                          <span
                            className={`truncate text-xs font-bold ${
                              isCleared
                                ? 'text-slate-500 line-through'
                                : isAccused
                                  ? 'text-orange-300'
                                  : 'text-slate-200'
                            }`}
                          >
                            {suspect.name}
                          </span>
                        </button>

                        <button
                          onClick={() => toggleSuspectCleared(suspect.id)}
                          title={
                            isCleared ? 'Restore suspect' : 'Cross out alibi'
                          }
                          className={`ml-1.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isCleared
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {isCleared ? 'CLEARED' : '✕'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Investigation Tabs */}
            <div className="mb-5 grid grid-cols-3 gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg border px-2 py-3 text-xs font-bold tracking-wider transition ${
                    activeTab === tab.id
                      ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                      : 'border-slate-800 bg-[#111b2e] text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'evidence' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {activeCase.evidence.map((item) => {
                  const isOpen = expandedEvidenceId === item.id;
                  const isPinned = selectedEvidenceIds.includes(item.id);
                  const isReviewed = reviewedEvidenceIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between rounded-lg border p-4 transition ${
                        isPinned
                          ? 'border-orange-500 bg-orange-500/10'
                          : isOpen
                            ? 'border-slate-600 bg-[#152238]'
                            : 'border-slate-800 bg-[#111b2e] hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold tracking-widest text-orange-400">
                            {item.id.toUpperCase()} · {item.category}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {item.timestamp}
                            {isReviewed ? ' · ✓' : ''}
                          </span>
                        </div>

                        <button
                          onClick={() => inspectEvidence(item.id)}
                          className="mt-1.5 block w-full text-left"
                        >
                          <h3 className="text-base font-bold text-white">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            {isOpen ? item.detail : item.summary}
                          </p>
                        </button>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-slate-800/80 pt-2.5">
                        <button
                          onClick={() => inspectEvidence(item.id)}
                          className="text-xs font-bold text-slate-400 hover:text-white"
                        >
                          {isOpen ? 'Collapse ↑' : 'Read Clue →'}
                        </button>

                        {!submissionResult && (
                          <button
                            onClick={() => toggleEvidencePin(item.id)}
                            className={`rounded px-2.5 py-1 text-[11px] font-bold tracking-wider transition ${
                              isPinned
                                ? 'bg-orange-500 text-white'
                                : 'border border-slate-700 text-slate-300 hover:border-orange-500 hover:text-orange-400'
                            }`}
                          >
                            {isPinned ? 'PINNED ✓' : '+ PIN PROOF'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'suspects' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {activeCase.suspects.map((suspect) => {
                  const isChosen = selectedSuspectId === suspect.id;
                  const isCleared = clearedSuspectIds.includes(suspect.id);
                  const isPressed = interrogatedSuspectIds.includes(suspect.id);
                  return (
                    <div
                      key={suspect.id}
                      className={`rounded-lg border p-5 transition ${
                        isChosen
                          ? 'border-orange-500 bg-orange-500/10'
                          : isCleared
                            ? 'border-slate-800/60 bg-[#0e1627] opacity-65'
                            : 'border-slate-800 bg-[#111b2e]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-full ${suspect.color} font-bold`}
                          >
                            {suspect.initials}
                          </div>
                          <div>
                            <h3
                              className={`font-bold ${isCleared ? 'line-through' : ''}`}
                            >
                              {suspect.name}
                            </h3>
                            <p className="text-xs text-orange-400/90">
                              {suspect.role}
                            </p>
                          </div>
                        </div>

                        {!submissionResult && (
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => toggleSuspectCleared(suspect.id)}
                              className={`rounded px-2 py-1 text-[10px] font-bold tracking-wider ${
                                isCleared
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'border border-slate-700 text-slate-400 hover:text-white'
                              }`}
                            >
                              {isCleared ? 'CLEARED' : 'CLEAR'}
                            </button>
                            <button
                              onClick={() => selectPrimeSuspect(suspect.id)}
                              className={`rounded px-2.5 py-1 text-[10px] font-bold tracking-wider transition ${
                                isChosen
                                  ? 'bg-orange-500 text-white'
                                  : 'border border-slate-700 text-slate-300 hover:border-orange-500 hover:text-orange-400'
                              }`}
                            >
                              {isChosen ? 'ACCUSED ✓' : 'ACCUSE'}
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="mt-3 text-xs leading-5 text-slate-300">
                        <strong className="text-slate-400">ALIBI CLAIM: </strong>
                        {suspect.alibi}
                      </p>

                      <button
                        onClick={() => toggleInterrogate(suspect.id)}
                        className="mt-3 text-xs font-bold text-orange-400 hover:text-orange-300"
                      >
                        {isPressed
                          ? 'Hide Interrogation ↑'
                          : 'Press Suspect for Statement & Motive →'}
                      </button>

                      {isPressed && (
                        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs leading-5 text-slate-300">
                          <p>
                            <strong className="text-slate-400">ACCESS: </strong>
                            {suspect.access}
                          </p>
                          <p>
                            <strong className="text-slate-400">MOTIVE: </strong>
                            {suspect.motive}
                          </p>
                          <p className="rounded border border-slate-800 bg-[#0b1120] p-2.5 italic text-slate-400">
                            {suspect.statement}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="rounded-lg border border-slate-800 bg-[#111b2e] p-5">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold tracking-widest text-orange-400">
                    INCIDENT TIMELINE
                  </p>
                  <span className="rounded bg-orange-500/10 px-2.5 py-1 text-[11px] font-bold text-orange-300">
                    WINDOW: {activeCase.incidentWindow}
                  </span>
                </div>

                {activeCase.timeline.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-col gap-1.5 border-l border-orange-500/40 pb-5 pl-5 last:pb-0 sm:flex-row sm:gap-5"
                  >
                    <span className="min-w-20 text-xs font-bold text-orange-400">
                      {event.time}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-100">
                        {event.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-400">
                        {event.detail}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {event.relatedEvidenceIds.map((evId) => (
                          <button
                            key={evId}
                            onClick={() => handleJumpToEvidence(evId)}
                            className="rounded border border-slate-700 bg-[#0b1120] px-2 py-0.5 text-[10px] font-bold tracking-wider text-orange-300 hover:border-orange-500"
                          >
                            OPEN {evId.toUpperCase()} →
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Accusation / Verdict Section */}
            {!submissionResult ? (
              <div
                id="accusation-panel"
                className="mt-7 rounded-xl border border-slate-800 bg-[#111b2e] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold tracking-widest text-orange-400">
                    FINAL VERDICT · {activeCase.maxScore.toLocaleString()} MAX
                    PTS
                  </p>
                  <span className="text-xs text-slate-400">
                    Culprit: 1,000 pts + 250 pts / proof file
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                    <p className="text-[10px] font-bold tracking-widest text-slate-500">
                      ACCUSED CULPRIT
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-200">
                      {selectedSuspectObj
                        ? `${selectedSuspectObj.name} (${selectedSuspectObj.role})`
                        : 'Select a suspect above'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5">
                    <p className="text-[10px] font-bold tracking-widest text-slate-500">
                      PINNED PROOF ({selectedEvidenceIds.length}/
                      {activeCase.requiredEvidenceCount})
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {selectedEvidenceIds.length === 0 ? (
                        <span className="text-xs text-slate-500">
                          Pin {activeCase.requiredEvidenceCount} decisive files
                        </span>
                      ) : (
                        selectedEvidenceIds.map((evId) => (
                          <button
                            key={evId}
                            onClick={() => toggleEvidencePin(evId)}
                            className="rounded bg-orange-500/20 px-2 py-0.5 text-xs font-bold text-orange-300 hover:bg-orange-500/30"
                          >
                            {evId.toUpperCase()} ✕
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                    {errorMessage}
                  </p>
                )}

                <button
                  disabled={!canSubmit}
                  onClick={() => void handleSubmitAccusation()}
                  className="mt-5 w-full rounded-lg bg-orange-600 px-5 py-4 text-xs font-black tracking-widest text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting
                    ? 'VALIDATING WITH CASEFILES SERVER...'
                    : 'LOCK IN FINAL ACCUSATION'}
                </button>
              </div>
            ) : (
              /* RESULT & COMMUNITY VERDICT */
              <div className="mt-8 space-y-6">
                <div
                  className={`rounded-xl border p-6 ${
                    submissionResult.solved
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-orange-500/40 bg-orange-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold tracking-widest text-orange-300">
                        {submissionResult.solved
                          ? 'CASE SOLVED · FULL DEDUCTION VERIFIED'
                          : 'INVESTIGATION RESULT'}
                      </p>
                      <h2 className="mt-1 text-2xl font-black sm:text-3xl">
                        Score: {submissionResult.totalScore.toLocaleString()} /{' '}
                        {submissionResult.maxScore.toLocaleString()}
                      </h2>
                    </div>

                    <button
                      onClick={() => void handleCopyShareSummary()}
                      className="rounded-lg border border-slate-600 bg-[#0b1120] px-4 py-2.5 text-xs font-bold tracking-wider text-slate-200 hover:border-orange-400 hover:text-orange-300"
                    >
                      {copiedSummary
                        ? 'COPIED SUMMARY ✓'
                        : 'COPY RESULT FOR REDDIT COMMENTS'}
                    </button>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-800 bg-[#0b1120]/80 p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">
                        Suspect Accused
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        {submissionResult.isSuspectCorrect
                          ? `✓ ${submissionResult.solution.culpritName}`
                          : '✕ Incorrect suspect'}
                      </p>
                      <p className="mt-1 text-xs text-orange-400">
                        +{submissionResult.culpritScore.toLocaleString()} pts
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0b1120]/80 p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">
                        Required Evidence Matched
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        {submissionResult.matchedEvidenceIds.length} /{' '}
                        {activeCase.requiredEvidenceCount} files
                      </p>
                      <p className="mt-1 text-xs text-orange-400">
                        +{submissionResult.evidenceScore.toLocaleString()} pts
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0b1120]/80 p-3.5">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">
                        Updated Rank
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        {playerStats.rank}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Streak: {playerStats.currentStreak}d
                      </p>
                    </div>
                  </div>
                </div>

                {/* Official Solution Breakdown */}
                <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-6">
                  <p className="text-xs font-bold tracking-widest text-orange-400">
                    OFFICIAL CASE SOLUTION
                  </p>
                  <h3 className="mt-2 text-xl font-black">
                    Culprit: {submissionResult.solution.culpritName}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    <strong className="text-slate-100">Motive: </strong>
                    {submissionResult.solution.motive}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {submissionResult.solution.explanation}
                  </p>

                  <div className="mt-5 space-y-2">
                    <p className="text-xs font-bold tracking-widest text-slate-500">
                      HOW EACH EVIDENCE FILE CONNECTS
                    </p>
                    {activeCase.evidence.map((item) => {
                      const isRequired =
                        submissionResult.solution.requiredEvidenceIds.includes(
                          item.id
                        );
                      const playerPicked =
                        submissionResult.submittedEvidenceIds.includes(item.id);
                      const note =
                        submissionResult.solution.evidenceConnections[item.id];
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg border px-4 py-3 text-xs ${
                            isRequired
                              ? 'border-emerald-500/30 bg-emerald-500/5'
                              : 'border-slate-800 bg-[#0b1120]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-slate-200">
                              {item.id.toUpperCase()} · {item.title}
                            </span>
                            <div className="flex gap-2">
                              {playerPicked && (
                                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                                  YOUR PICK
                                </span>
                              )}
                              {isRequired && (
                                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                  KEY PROOF (+250)
                                </span>
                              )}
                            </div>
                          </div>
                          {note && (
                            <p className="mt-1.5 text-slate-400">{note}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Community Detective Verdict */}
                <div className="rounded-xl border border-slate-800 bg-[#111b2e] p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-widest text-orange-400">
                      COMMUNITY DETECTIVE VERDICT
                    </p>
                    <span className="text-xs text-slate-400">
                      {verdict.totalSubmissions} submissions ·{' '}
                      {verdict.solveRate}% solved completely
                    </span>
                  </div>

                  <div className="space-y-3">
                    {verdict.suspectBreakdown.map((item) => (
                      <div key={item.suspectId}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-bold text-slate-200">
                            {item.name}
                          </span>
                          <span className="text-slate-400">
                            {item.percentage}% ({item.count})
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#0b1120]">
                          <div
                            className="h-full rounded-full bg-orange-500 transition-all"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="mt-12 border-t border-slate-800 py-6 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-slate-500">
            r/CASEFILES
          </p>
          <p className="mt-2 text-[10px] text-slate-600">
            ONE CASE. ONE COMMUNITY. ONE TRUTH.
          </p>
        </footer>
      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
