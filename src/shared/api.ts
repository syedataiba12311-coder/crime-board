export type CaseGenre =
  | 'Theft'
  | 'Suspicious Incident'
  | 'Disappearance'
  | 'Secret Identity'
  | 'Art Mystery';

export type DetectiveRank =
  | 'Junior Detective'
  | 'Crime Analyst'
  | 'Master Investigator'
  | 'Legendary Detective';

export type Suspect = {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  summary: string;
  alibi: string;
  motive: string;
  access: string;
  statement: string;
};

export type EvidenceItem = {
  id: string;
  code: string;
  title: string;
  category: string;
  location: string;
  timestamp: string;
  summary: string;
  detail: string;
};

export type TimelineEvent = {
  id: string;
  time: string;
  title: string;
  detail: string;
  relatedEvidenceIds: string[];
};

export type PublicCase = {
  id: string;
  caseNumber: string;
  dateKey: string;
  title: string;
  subtitle: string;
  genre: CaseGenre;
  location: string;
  incidentWindow: string;
  summary: string;
  suspects: Suspect[];
  evidence: EvidenceItem[];
  timeline: TimelineEvent[];
  requiredEvidenceCount: number;
  maxScore: number;
};

export type CaseScheduleEntry = {
  day: number;
  id: string;
  caseNumber: string;
  title: string;
  genre: CaseGenre;
  dateKey: string;
};

export type PlayerStats = {
  username: string;
  totalScore: number;
  casesSolved: number;
  casesAttempted: number;
  currentStreak: number;
  bestStreak: number;
  lastDailySolvedDate: string | null;
  rank: DetectiveRank;
  solvedCaseIds: string[];
};

export type SuspectVerdictItem = {
  suspectId: string;
  name: string;
  count: number;
  percentage: number;
};

export type CommunityVerdict = {
  totalSubmissions: number;
  solvedCount: number;
  solveRate: number;
  suspectBreakdown: SuspectVerdictItem[];
};

export type LeaderboardEntry = {
  username: string;
  totalScore: number;
  rank: DetectiveRank;
  streak: number;
};

export type RevealedSolution = {
  culpritId: string;
  culpritName: string;
  requiredEvidenceIds: string[];
  motive: string;
  explanation: string;
  evidenceConnections: Record<string, string>;
};

export type SubmissionRequest = {
  caseId: string;
  suspectId: string;
  evidenceIds: string[];
};

export type SubmissionResult = {
  type: 'case-submit';
  caseId: string;
  isDailyCase: boolean;
  submittedSuspectId: string;
  submittedEvidenceIds: string[];
  isSuspectCorrect: boolean;
  matchedEvidenceIds: string[];
  wrongEvidenceIds: string[];
  culpritScore: number;
  evidenceScore: number;
  totalScore: number;
  maxScore: number;
  solved: boolean;
  solution: RevealedSolution;
  playerStats: PlayerStats;
  verdict: CommunityVerdict;
  leaderboard: LeaderboardEntry[];
};

export type CaseInitResponse = {
  type: 'case-init';
  activeCase: PublicCase;
  dailyCaseId: string;
  schedule: CaseScheduleEntry[];
  playerStats: PlayerStats;
  verdict: CommunityVerdict;
  leaderboard: LeaderboardEntry[];
  previousSubmission: SubmissionResult | null;
};

export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};
