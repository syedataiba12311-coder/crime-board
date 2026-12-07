import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  CaseInitResponse,
  DecrementResponse,
  IncrementResponse,
  InitResponse,
  SubmissionRequest,
} from '../../shared/api';
import {
  getCaseById,
  getCaseSchedule,
  getDailyCaseRecord,
  getUtcDateKey,
} from '../cases.ts';
import {
  devvitRedisStore,
  loadCommunityVerdict,
  loadLeaderboard,
  loadPlayerStats,
  loadPreviousSubmission,
  recordAccusationSubmission,
  type KeyValueStore,
} from '../storage.ts';

type ErrorResponse = {
  status: 'error';
  message: string;
};

type ApiDependencies = {
  store: KeyValueStore;
  getScopeId: () => string;
  getLeaderboardScopeId?: () => string;
  getUsername: () => Promise<string>;
  getNow?: () => Date;
};

export const createApiRouter = (deps: ApiDependencies) => {
  const router = new Hono();

  router.get('/case/init', async (c) => {
    const requestedCaseId = c.req.query('caseId');
    const now = deps.getNow ? deps.getNow() : new Date();
    const dailyRecord = getDailyCaseRecord(now);
    const record = requestedCaseId
      ? getCaseById(requestedCaseId)
      : dailyRecord;

    if (!record) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Unknown case ID' },
        404
      );
    }

    const scopeId = deps.getScopeId();
    const leaderboardScopeId = deps.getLeaderboardScopeId
      ? deps.getLeaderboardScopeId()
      : 'global-casefiles';
    const username = await deps.getUsername();

    const [playerStats, verdict, leaderboard, previousSubmission] =
      await Promise.all([
        loadPlayerStats(deps.store, username),
        loadCommunityVerdict(deps.store, scopeId, record.publicCase),
        loadLeaderboard(deps.store, leaderboardScopeId),
        loadPreviousSubmission(
          deps.store,
          scopeId,
          record.publicCase.id,
          username
        ),
      ]);

    return c.json<CaseInitResponse>({
      type: 'case-init',
      activeCase: record.publicCase,
      dailyCaseId: dailyRecord.publicCase.id,
      schedule: getCaseSchedule(),
      playerStats,
      verdict,
      leaderboard,
      previousSubmission,
    });
  });

  router.post('/case/submit', async (c) => {
    let body: SubmissionRequest;
    try {
      body = await c.req.json<SubmissionRequest>();
    } catch {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Invalid JSON request body' },
        400
      );
    }

    if (!body || typeof body.caseId !== 'string') {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'caseId is required' },
        400
      );
    }

    const record = getCaseById(body.caseId);
    if (!record) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Unknown case ID' },
        404
      );
    }

    const validSuspect = record.publicCase.suspects.some(
      (s) => s.id === body.suspectId
    );
    if (!validSuspect) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Invalid suspect selection' },
        400
      );
    }

    if (!Array.isArray(body.evidenceIds)) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'evidenceIds must be an array' },
        400
      );
    }

    const validEvidenceSet = new Set(
      record.publicCase.evidence.map((e) => e.id)
    );
    const uniqueEvidenceIds = Array.from(new Set(body.evidenceIds));
    const allEvidenceValid = uniqueEvidenceIds.every((id) =>
      validEvidenceSet.has(id)
    );

    if (
      !allEvidenceValid ||
      uniqueEvidenceIds.length !== record.publicCase.requiredEvidenceCount
    ) {
      return c.json<ErrorResponse>(
        {
          status: 'error',
          message: `Select exactly ${record.publicCase.requiredEvidenceCount} distinct valid evidence files`,
        },
        400
      );
    }

    const scopeId = deps.getScopeId();
    const leaderboardScopeId = deps.getLeaderboardScopeId
      ? deps.getLeaderboardScopeId()
      : 'global-casefiles';
    const username = await deps.getUsername();
    const now = deps.getNow ? deps.getNow() : new Date();
    const dailyRecord = getDailyCaseRecord(now);

    const result = await recordAccusationSubmission({
      store: deps.store,
      scopeId,
      leaderboardScopeId,
      username,
      record,
      suspectId: body.suspectId,
      evidenceIds: uniqueEvidenceIds,
      dailyCaseId: dailyRecord.publicCase.id,
      todayDateKey: getUtcDateKey(now),
    });

    return c.json(result);
  });

  return router;
};

export const api = createApiRouter({
  store: devvitRedisStore,
  getScopeId: () => context.postId ?? 'global-casefiles',
  getLeaderboardScopeId: () => 'global-casefiles',
  getUsername: async () => {
    try {
      const username = await reddit.getCurrentUsername();
      return username ?? 'detective';
    } catch {
      return 'detective';
    }
  },
});

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});
