import { reddit } from '@devvit/web/server';
import { getDailyCaseRecord } from '../cases';

export const createPost = async () => {
  const daily = getDailyCaseRecord();
  return await reddit.submitCustomPost({
    title: `r/CaseFiles — ${daily.publicCase.caseNumber}: ${daily.publicCase.title} (${daily.publicCase.genre})`,
  });
};
