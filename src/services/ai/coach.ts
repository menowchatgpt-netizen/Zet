/**
 * Coach service — top-level entry for the AI Chat screen.
 *
 * Wraps Gemini chat with grounded exercise context based on the
 * user's onboarding answers. The retriever is run on every turn
 * so the model always has up-to-date, safe exercise candidates.
 */
import { exerciseRetriever } from '@/services/exercises/retriever';
import { injuriesToContraindications } from '@/services/exercises/contraindications';

import type { ChatMessage } from '@/types/chat';
import type { OnboardingAnswers } from '@/types/user';

import { gemini } from './gemini';
import {
  COACH_SYSTEM_PROMPT,
  renderExerciseContext,
  renderUserProfile,
} from './prompts';

export interface AskCoachOptions {
  history: ChatMessage[];
  userMessage: string;
  answers: OnboardingAnswers | null;
  onToken?: (chunk: string) => void;
}

export const coach = {
  async ask({ history, userMessage, answers, onToken }: AskCoachOptions): Promise<string> {
    let systemPrompt = COACH_SYSTEM_PROMPT;

    if (answers) {
      const pool = await exerciseRetriever
        .query({
          equipment: answers.equipment,
          excludeContraindications: injuriesToContraindications(answers.injuries),
          excludeIds: answers.disliked_exercises,
          limit: 40,
        })
        .catch(() => []);

      systemPrompt += [
        '',
        '---',
        'USER PROFILE:',
        renderUserProfile(answers),
        '',
        pool.length > 0 ? 'EXERCISE CONTEXT (only mention these by name):' : '',
        pool.length > 0 ? renderExerciseContext(pool) : '',
      ].join('\n');
    }

    return gemini.chat({
      systemPrompt,
      history,
      userMessage,
      onToken,
    });
  },
};
