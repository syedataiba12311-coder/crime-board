import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CASE_001_PUBLIC,
  CASE_CATALOG,
  evaluateAccusation,
  getCaseById,
  getDailyCaseRecord,
  getDetectiveRank,
} from './cases.ts';
import {
  createMemoryStore,
  loadCommunityVerdict,
  loadLeaderboard,
  loadPlayerStats,
  recordAccusationSubmission,
} from './storage.ts';
import { createApiRouter } from './routes/api.ts';

void describe('Case #001 Mystery Engine & Key-Access Clue', () => {
  void it('sets the strengthened Display Cabinet key-access detail as the first evidence item', () => {
    const firstEvidence = CASE_001_PUBLIC.evidence[0];
    assert.ok(firstEvidence);
    assert.equal(firstEvidence.id, 'e1');
    assert.equal(firstEvidence.title, 'The Display Cabinet');
    assert.equal(
      firstEvidence.detail,
      'The cabinet lock showed no signs of forced entry. The key register reveals that Liam signed out the display-cabinet key at 1:50 PM as a ceremony volunteer. No return was recorded.'
    );
  });

  void it('does not leak solution fields in the public case payload', () => {
    const serialized = JSON.stringify(CASE_001_PUBLIC);
    assert.equal(serialized.includes('requiredEvidenceIds'), false);
    assert.equal(serialized.includes('culpritId'), false);
    assert.equal(serialized.includes('evidenceConnections'), false);
  });

  void it('scores 1,750 for Liam Carter with e5, e6, and e7', () => {
    const record = getCaseById('case-001');
    assert.ok(record);
    const result = evaluateAccusation(record, 'liam-carter', ['e5', 'e6', 'e7']);
    assert.equal(result.isSuspectCorrect, true);
    assert.deepEqual(result.matchedEvidenceIds, ['e5', 'e6', 'e7']);
    assert.deepEqual(result.wrongEvidenceIds, []);
    assert.equal(result.culpritScore, 1000);
    assert.equal(result.evidenceScore, 750);
    assert.equal(result.totalScore, 1750);
    assert.equal(result.solved, true);
  });

  void it('scores partial evidence combinations accurately when accusing Liam Carter', () => {
    const record = getCaseById('case-001');
    assert.ok(record);

    const twoMatched = evaluateAccusation(record, 'liam-carter', [
      'e5',
      'e6',
      'e1',
    ]);
    assert.equal(twoMatched.totalScore, 1500);
    assert.equal(twoMatched.solved, false);
    assert.deepEqual(twoMatched.matchedEvidenceIds, ['e5', 'e6']);
    assert.deepEqual(twoMatched.wrongEvidenceIds, ['e1']);

    const oneMatched = evaluateAccusation(record, 'liam-carter', [
      'e7',
      'e2',
      'e3',
    ]);
    assert.equal(oneMatched.totalScore, 1250);
    assert.equal(oneMatched.solved, false);

    const zeroMatched = evaluateAccusation(record, 'liam-carter', [
      'e1',
      'e2',
      'e4',
    ]);
    assert.equal(zeroMatched.totalScore, 1000);
    assert.equal(zeroMatched.solved, false);
  });

  void it('scores an incorrect accusation accurately with matching or non-matching evidence', () => {
    const record = getCaseById('case-001');
    assert.ok(record);

    const wrongSuspectRightEvidence = evaluateAccusation(
      record,
      'sarah-mitchell',
      ['e5', 'e6', 'e7']
    );
    assert.equal(wrongSuspectRightEvidence.isSuspectCorrect, false);
    assert.equal(wrongSuspectRightEvidence.culpritScore, 0);
    assert.equal(wrongSuspectRightEvidence.evidenceScore, 750);
    assert.equal(wrongSuspectRightEvidence.totalScore, 750);
    assert.equal(wrongSuspectRightEvidence.solved, false);

    const allWrong = evaluateAccusation(record, 'mark-wilson', [
      'e1',
      'e2',
      'e3',
    ]);
    assert.equal(allWrong.totalScore, 0);
    assert.equal(allWrong.solved, false);
  });

  void it('verifies every catalog case has 4 suspects, 7 evidence files, and 3 valid required evidence IDs', () => {
    for (const entry of CASE_CATALOG) {
      assert.equal(entry.publicCase.suspects.length, 4);
      assert.equal(entry.publicCase.evidence.length, 7);
      assert.equal(entry.solution.requiredEvidenceIds.length, 3);
      const evidenceIds = new Set(entry.publicCase.evidence.map((e) => e.id));
      for (const reqId of entry.solution.requiredEvidenceIds) {
        assert.equal(evidenceIds.has(reqId), true);
      }
      const culpritExists = entry.publicCase.suspects.some(
        (s) => s.id === entry.solution.culpritId
      );
      assert.equal(culpritExists, true);
    }
  });
});

void describe('Daily Case Scheduler & Community Persistence', () => {
  void it('selects Case #001 on 2026-11-27 and rotates deterministically across days', () => {
    const day1 = getDailyCaseRecord(new Date('2026-11-27T12:00:00Z'));
    const day2 = getDailyCaseRecord(new Date('2026-11-28T12:00:00Z'));
    const day6 = getDailyCaseRecord(new Date('2026-12-02T12:00:00Z'));

    assert.equal(day1.publicCase.id, 'case-001');
    assert.equal(day2.publicCase.id, 'case-002');
    assert.equal(day6.publicCase.id, 'case-001');
  });

  void it('computes detective rank thresholds accurately', () => {
    assert.equal(getDetectiveRank(0), 'Junior Detective');
    assert.equal(getDetectiveRank(1500), 'Crime Analyst');
    assert.equal(getDetectiveRank(3000), 'Master Investigator');
    assert.equal(getDetectiveRank(5000), 'Legendary Detective');
  });

  void it('advances streak only on consecutive daily solves and ignores archive cases for streaks', async () => {
    const store = createMemoryStore();
    const case1 = getCaseById('case-001');
    const case2 = getCaseById('case-002');
    const case3 = getCaseById('case-003');
    assert.ok(case1 && case2 && case3);

    // Day 1 daily solve -> streak 1
    const day1Result = await recordAccusationSubmission({
      store,
      scopeId: 'post-1',
      leaderboardScopeId: 'global-casefiles',
      username: 'alice',
      record: case1,
      suspectId: 'liam-carter',
      evidenceIds: ['e5', 'e6', 'e7'],
      dailyCaseId: 'case-001',
      todayDateKey: '2026-11-27',
    });
    assert.equal(day1Result.isDailyCase, true);
    assert.equal(day1Result.totalScore, 1750);
    assert.equal(day1Result.playerStats.rank, 'Crime Analyst');
    assert.equal(day1Result.playerStats.currentStreak, 1);

    // Day 2 daily solve -> consecutive day, streak 2
    const day2Result = await recordAccusationSubmission({
      store,
      scopeId: 'post-2',
      leaderboardScopeId: 'global-casefiles',
      username: 'alice',
      record: case2,
      suspectId: 'victor-sloan',
      evidenceIds: ['e5', 'e6', 'e7'],
      dailyCaseId: 'case-002',
      todayDateKey: '2026-11-28',
    });
    assert.equal(day2Result.playerStats.currentStreak, 2);
    assert.equal(day2Result.playerStats.totalScore, 3500);
    assert.equal(day2Result.playerStats.rank, 'Master Investigator');

    // Archive practice case -> earns points once, streak stays 2
    const archiveResult = await recordAccusationSubmission({
      store,
      scopeId: 'post-2',
      leaderboardScopeId: 'global-casefiles',
      username: 'alice',
      record: case3,
      suspectId: 'owen-mercer',
      evidenceIds: ['e5', 'e6', 'e7'],
      dailyCaseId: 'case-002',
      todayDateKey: '2026-11-28',
    });
    assert.equal(archiveResult.isDailyCase, false);
    assert.equal(archiveResult.playerStats.currentStreak, 2);
    assert.equal(archiveResult.playerStats.totalScore, 5250);
    assert.equal(archiveResult.playerStats.rank, 'Legendary Detective');

    // Duplicate submission for same post+case returns cached result without double-scoring
    const duplicate = await recordAccusationSubmission({
      store,
      scopeId: 'post-1',
      leaderboardScopeId: 'global-casefiles',
      username: 'alice',
      record: case1,
      suspectId: 'sarah-mitchell',
      evidenceIds: ['e1', 'e2', 'e3'],
      dailyCaseId: 'case-001',
      todayDateKey: '2026-11-27',
    });
    assert.equal(duplicate.totalScore, 1750);
    const aliceAfterDup = await loadPlayerStats(store, 'alice');
    assert.equal(aliceAfterDup.totalScore, 5250);
  });

  void it('persists community verdict percentages and global leaderboard', async () => {
    const store = createMemoryStore();
    const record = getCaseById('case-001');
    assert.ok(record);

    await recordAccusationSubmission({
      store,
      scopeId: 'post-1',
      leaderboardScopeId: 'global-casefiles',
      username: 'alice',
      record,
      suspectId: 'liam-carter',
      evidenceIds: ['e5', 'e6', 'e7'],
      dailyCaseId: 'case-001',
      todayDateKey: '2026-11-27',
    });

    await recordAccusationSubmission({
      store,
      scopeId: 'post-1',
      leaderboardScopeId: 'global-casefiles',
      username: 'bob',
      record,
      suspectId: 'sarah-mitchell',
      evidenceIds: ['e1', 'e2', 'e3'],
      dailyCaseId: 'case-001',
      todayDateKey: '2026-11-27',
    });

    const verdict = await loadCommunityVerdict(
      store,
      'post-1',
      record.publicCase
    );
    assert.equal(verdict.totalSubmissions, 2);
    assert.equal(verdict.solvedCount, 1);
    assert.equal(verdict.solveRate, 50);

    const leaderboard = await loadLeaderboard(store, 'global-casefiles');
    assert.equal(leaderboard.length, 2);
    assert.equal(leaderboard[0]?.username, 'alice');
    assert.equal(leaderboard[0]?.totalScore, 1750);

    const aliceStats = await loadPlayerStats(store, 'alice');
    assert.equal(aliceStats.casesSolved, 1);
  });
});

void describe('CaseFiles HTTP API Router', () => {
  void it('serves daily case init without solution and validates submissions end-to-end', async () => {
    const store = createMemoryStore();
    const app = createApiRouter({
      store,
      getScopeId: () => 'post-live',
      getLeaderboardScopeId: () => 'global-casefiles',
      getUsername: async () => 'detective_jane',
      getNow: () => new Date('2026-11-27T15:00:00Z'),
    });

    const initRes = await app.request('/case/init');
    assert.equal(initRes.status, 200);
    const initText = await initRes.text();
    assert.equal(initText.includes('requiredEvidenceIds'), false);
    assert.equal(initText.includes('case-001'), true);

    // Reject duplicate evidence IDs
    const dupRes = await app.request('/case/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caseId: 'case-001',
        suspectId: 'liam-carter',
        evidenceIds: ['e5', 'e5', 'e6'],
      }),
    });
    assert.equal(dupRes.status, 400);

    // Reject invalid suspect
    const badSuspectRes = await app.request('/case/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caseId: 'case-001',
        suspectId: 'unknown-person',
        evidenceIds: ['e5', 'e6', 'e7'],
      }),
    });
    assert.equal(badSuspectRes.status, 400);

    // Accept valid winning submission
    const winRes = await app.request('/case/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caseId: 'case-001',
        suspectId: 'liam-carter',
        evidenceIds: ['e5', 'e6', 'e7'],
      }),
    });
    assert.equal(winRes.status, 200);
    const winJson: {
      totalScore: number;
      solved: boolean;
      playerStats: { currentStreak: number };
    } = await winRes.json();
    assert.equal(winJson.totalScore, 1750);
    assert.equal(winJson.solved, true);
    assert.equal(winJson.playerStats.currentStreak, 1);
  });
});
