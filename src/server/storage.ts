import { redis } from '@devvit/web/server';
import type {
  CommunityVerdict,
  LeaderboardEntry,
  PlayerStats,
  PublicCase,
  SubmissionResult,
} from '../shared/api';
import {
  buildSubmissionResult,
  createEmptyPlayerStats,
  createEmptyVerdict,
  evaluateAccusation,
  getDailyCaseRecord,
  getDetectiveRank,
  getPreviousUtcDateKey,
  getUtcDateKey,
  type CaseRecord,
} from './cases.ts';

export type KeyValueStore = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
};

export const devvitRedisStore: KeyValueStore = {
  async get(key: string) {
    const val = await redis.get(key);
    return val ?? undefined;
  },
  async set(key: string, value: string) {
    await redis.set(key, value);
  },
};

export const createMemoryStore = (): KeyValueStore => {
  const data = new Map<string, string>();
  return {
    async get(key: string) {
      return data.get(key);
    },
    async set(key: string, value: string) {
      data.set(key, value);
    },
  };
};

type StoredVerdict = {
  totalSubmissions: number;
  solvedCount: number;
  suspectCounts: Record<string, number>;
};

const safeParseJson = <T>(raw: string | undefined, fallback: T): T => {
  if (!raw) return fallback;
  try {
    const parsed: T = JSON.parse(raw);
    return parsed;
  } catch {
    return fallback;
  }
};

const playerStatsKey = (username: string) => `casefiles:player:${username}`;
const submissionKey = (scopeId: string, caseId: string, username: string) =>
  `casefiles:sub:${scopeId}:${caseId}:${username}`;
const verdictKey = (scopeId: string, caseId: string) =>
  `casefiles:verdict:${scopeId}:${caseId}`;
const leaderboardKey = (scopeId: string) => `casefiles:leaderboard:${scopeId}`;

const toCommunityVerdict = (
  stored: StoredVerdict,
  publicCase: PublicCase
): CommunityVerdict => {
  const total = stored.totalSubmissions;
  const solveRate =
    total > 0 ? Math.round((stored.solvedCount / total) * 100) : 0;

  return {
    totalSubmissions: total,
    solvedCount: stored.solvedCount,
    solveRate,
    suspectBreakdown: publicCase.suspects.map((suspect) => {
      const count = stored.suspectCounts[suspect.id] ?? 0;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        suspectId: suspect.id,
        name: suspect.name,
        count,
        percentage,
      };
    }),
  };
};

export const loadPlayerStats = async (
  store: KeyValueStore,
  username: string
): Promise<PlayerStats> => {
  const raw = await store.get(playerStatsKey(username));
  const empty = createEmptyPlayerStats(username);
  const parsed = safeParseJson<PlayerStats>(raw, empty);
  return {
    ...empty,
    ...parsed,
    username,
    rank: getDetectiveRank(parsed.totalScore ?? 0),
  };
};

export const loadCommunityVerdict = async (
  store: KeyValueStore,
  scopeId: string,
  publicCase: PublicCase
): Promise<CommunityVerdict> => {
  const raw = await store.get(verdictKey(scopeId, publicCase.id));
  const empty: StoredVerdict = {
    totalSubmissions: 0,
    solvedCount: 0,
    suspectCounts: {},
  };
  const stored = safeParseJson<StoredVerdict>(raw, empty);
  return toCommunityVerdict(stored, publicCase);
};

export const loadLeaderboard = async (
  store: KeyValueStore,
  scopeId: string
): Promise<LeaderboardEntry[]> => {
  const raw = await store.get(leaderboardKey(scopeId));
  const entries = safeParseJson<LeaderboardEntry[]>(raw, []);
  return [...entries]
    .sort((a, b) => b.totalScore - a.totalScore || b.streak - a.streak)
    .slice(0, 10);
};

export const loadPreviousSubmission = async (
  store: KeyValueStore,
  scopeId: string,
  caseId: string,
  username: string
): Promise<SubmissionResult | null> => {
  const raw = await store.get(submissionKey(scopeId, caseId, username));
  return safeParseJson<SubmissionResult | null>(raw, null);
};

export const recordAccusationSubmission = async (params: {
  store: KeyValueStore;
  scopeId: string;
  leaderboardScopeId?: string;
  username: string;
  record: CaseRecord;
  suspectId: string;
  evidenceIds: string[];
  dailyCaseId?: string;
  todayDateKey?: string;
}): Promise<SubmissionResult> => {
  const { store, scopeId, username, record, suspectId, evidenceIds } = params;
  const caseId = record.publicCase.id;
  const leaderboardScopeId = params.leaderboardScopeId ?? scopeId;
  const dailyCaseId = params.dailyCaseId ?? getDailyCaseRecord().publicCase.id;
  const todayDateKey = params.todayDateKey ?? getUtcDateKey();
  const isDailyCase = caseId === dailyCaseId;

  const existing = await loadPreviousSubmission(
    store,
    scopeId,
    caseId,
    username
  );
  if (existing) {
    return existing;
  }

  const evaluation = evaluateAccusation(record, suspectId, evidenceIds);

  // Update player stats (streaks advance only on consecutive daily solves)
  const prevStats = await loadPlayerStats(store, username);
  const alreadySolved = prevStats.solvedCaseIds.includes(caseId);
  const nextTotalScore = prevStats.totalScore + evaluation.totalScore;

  let nextStreak = prevStats.currentStreak;
  let nextLastDailySolvedDate = prevStats.lastDailySolvedDate;
  if (isDailyCase) {
    if (evaluation.solved) {
      const yesterdayKey = getPreviousUtcDateKey(todayDateKey);
      if (prevStats.lastDailySolvedDate === todayDateKey) {
        nextStreak = prevStats.currentStreak;
      } else if (prevStats.lastDailySolvedDate === yesterdayKey) {
        nextStreak = prevStats.currentStreak + 1;
      } else {
        nextStreak = 1;
      }
      nextLastDailySolvedDate = todayDateKey;
    } else {
      nextStreak = 0;
    }
  }

  const nextBestStreak = Math.max(prevStats.bestStreak, nextStreak);
  const nextSolvedCaseIds =
    evaluation.solved && !alreadySolved
      ? [...prevStats.solvedCaseIds, caseId]
      : prevStats.solvedCaseIds;

  const nextStats: PlayerStats = {
    username,
    totalScore: nextTotalScore,
    casesSolved: nextSolvedCaseIds.length,
    casesAttempted: prevStats.casesAttempted + 1,
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    lastDailySolvedDate: nextLastDailySolvedDate,
    rank: getDetectiveRank(nextTotalScore),
    solvedCaseIds: nextSolvedCaseIds,
  };
  await store.set(playerStatsKey(username), JSON.stringify(nextStats));

  // Update community verdict
  const emptyStoredVerdict: StoredVerdict = {
    totalSubmissions: 0,
    solvedCount: 0,
    suspectCounts: {},
  };
  const rawVerdict = await store.get(verdictKey(scopeId, caseId));
  const storedVerdict = safeParseJson<StoredVerdict>(
    rawVerdict,
    emptyStoredVerdict
  );

  const nextStoredVerdict: StoredVerdict = {
    totalSubmissions: storedVerdict.totalSubmissions + 1,
    solvedCount: storedVerdict.solvedCount + (evaluation.solved ? 1 : 0),
    suspectCounts: {
      ...storedVerdict.suspectCounts,
      [suspectId]: (storedVerdict.suspectCounts[suspectId] ?? 0) + 1,
    },
  };
  await store.set(
    verdictKey(scopeId, caseId),
    JSON.stringify(nextStoredVerdict)
  );
  const nextVerdict =
    nextStoredVerdict.totalSubmissions > 0
      ? toCommunityVerdict(nextStoredVerdict, record.publicCase)
      : createEmptyVerdict(record.publicCase);

  // Update leaderboard
  const currentBoard = await loadLeaderboard(store, leaderboardScopeId);
  const filtered = currentBoard.filter((entry) => entry.username !== username);
  const nextBoard: LeaderboardEntry[] = [
    ...filtered,
    {
      username,
      totalScore: nextStats.totalScore,
      rank: nextStats.rank,
      streak: nextStats.currentStreak,
    },
  ]
    .sort((a, b) => b.totalScore - a.totalScore || b.streak - a.streak)
    .slice(0, 10);
  await store.set(leaderboardKey(leaderboardScopeId), JSON.stringify(nextBoard));

  const result = buildSubmissionResult({
    caseId,
    isDailyCase,
    suspectId,
    evidenceIds,
    evaluation,
    playerStats: nextStats,
    verdict: nextVerdict,
    leaderboard: nextBoard,
  });

  await store.set(
    submissionKey(scopeId, caseId, username),
    JSON.stringify(result)
  );

  return result;
};
