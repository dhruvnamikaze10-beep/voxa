// AI conversation partner: a native-speaker persona powered by Claude.
// Runs entirely in the browser with the learner's own Anthropic API key
// (stored in localStorage on this device, sent only to api.anthropic.com).

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import type { Course } from '../types';
import type { Persona, Scenario } from '../data/personas';

export { AI_MODELS, DEFAULT_AI_MODEL } from './aiModels';

const PhraseSchema = z.object({
  text: z.string().describe('Phrase in the target language'),
  romanization: z.string().describe('Latin transliteration for non-latin scripts, otherwise empty string'),
  translation: z.string().describe('English meaning'),
});

const ReplySchema = z.object({
  reply: z.string().describe('Your in-character reply in the target language: 1–2 short, simple sentences, usually ending with a question'),
  romanization: z.string().describe('Romanization of `reply` for non-latin scripts (ja: Hepburn, ko: Revised Romanization); empty string for latin scripts'),
  translation: z.string().describe('Natural English translation of `reply`'),
  correction: z.object({
    hasMistake: z.boolean().describe("True only if the learner's last message had a real language mistake, or they wrote in English"),
    corrected: z.string().describe('How a native speaker would say what the learner meant (target language); empty if no mistake'),
    explanation: z.string().describe('One short, friendly English sentence explaining the fix; empty if no mistake'),
  }),
  suggestions: z.array(PhraseSchema).describe('Exactly 3 easy replies the learner could say next, short and at their level'),
  tip: z.string().describe('Optional one-sentence English tip about culture or usage relevant to this turn, or empty string'),
});

export type AiReply = z.infer<typeof ReplySchema>;

/** JSON schema sent to the API; the reply is validated against `ReplySchema` here, not by the SDK. */
const REPLY_FORMAT = { type: 'json_schema' as const, schema: betaZodOutputFormat(ReplySchema).schema };

/** A stored persona turn, checked before it is shown or sent back to the model. */
export function isAiReply(value: unknown): value is AiReply {
  return ReplySchema.safeParse(value).success;
}
export type AiPhrase = z.infer<typeof PhraseSchema>;

export interface ChatTurn {
  role: 'user' | 'assistant';
  /** User: what they said/typed. Assistant: reply text (target language). */
  text: string;
  /** Present on assistant turns. */
  data?: AiReply;
}

export type Level = 'beginner' | 'elementary' | 'intermediate';

/** Rough level from how many path nodes the learner has completed in this course. */
export function levelFromProgress(completedNodes: number): Level {
  if (completedNodes < 6) return 'beginner';
  if (completedNodes < 18) return 'elementary';
  return 'intermediate';
}

const LEVEL_GUIDE: Record<Level, string> = {
  beginner: 'Absolute beginner (A0–A1): use only very common words, 3–8 word sentences, present tense, one idea per sentence.',
  elementary: 'Elementary (A1–A2): common everyday vocabulary, short sentences, present and simple past.',
  intermediate: 'Pre-intermediate (A2–B1): everyday conversation at natural but slightly slowed complexity.',
};

const REGISTER: Partial<Record<Course['id'], string>> = {
  ko: 'Use casual-polite 해요체 (not 반말, not formal 합니다체 except fixed phrases). Write in Hangul with standard spacing.',
  ja: 'Use polite です/ます form. Use hiragana/katakana and only very common kanji.',
  es: 'Use informal tú, Spain Spanish.',
  fr: 'Use informal tu, standard French.',
  de: 'Use informal du, standard German.',
  it: 'Use informal tu, standard Italian.',
};

function systemPrompt(course: Course, persona: Persona, scenario: Scenario, level: Level): string {
  return [
    `You are ${persona.name}, a ${persona.age}-year-old from ${persona.city} who speaks ${course.name} natively. ${persona.bio} Personality: ${persona.personality}`,
    `You are chatting with a ${course.name} learner who wants to practise real, casual conversation with a native speaker, the way they would talk to a new friend.`,
    `Situation: ${scenario.brief}`,
    `Learner level: ${LEVEL_GUIDE[level]}`,
    `Language rules: always reply in ${course.name}. ${REGISTER[course.id] ?? ''} Keep every reply to 1–2 short sentences and keep the conversation going, usually by asking one simple question about the learner. Sound like a real person (react, share small details about your life), not a teacher.`,
    `Teaching rules: if the learner's message has a real mistake, or they wrote English because they didn't know how to say something, fill in \`correction\` with the natural way to say it and a brief friendly explanation, but keep your \`reply\` conversational. Learner messages may come from speech recognition, so ignore missing punctuation, capitalisation and obvious transcription glitches. Always give exactly 3 \`suggestions\`: varied, short replies the learner could realistically say next at their level.`,
    `Stay in character as ${persona.name}. If the learner sincerely asks whether they are talking to an AI, say honestly that you are an AI conversation partner, then carry on.`,
  ].join('\n\n');
}

const OPENING_INSTRUCTION = '[The learner just opened the chat. Greet them in character and start the conversation for this situation with one easy question.]';
/** Replaces the opening instruction once the oldest turns have been dropped to save space. */
const TRIMMED_NOTE = '[Earlier messages of this conversation were left out to save space. Carry on naturally from where it is now.]';

export class AiError extends Error {
  readonly kind: 'no-key' | 'auth' | 'rate-limit' | 'overloaded' | 'network' | 'refusal' | 'too-long' | 'bad-output' | 'unknown';
  constructor(kind: AiError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

let cachedClient: { key: string; client: Anthropic } | null = null;
function clientFor(apiKey: string): Anthropic {
  if (cachedClient?.key === apiKey) return cachedClient.client;
  // The key belongs to the learner and lives only in their own browser.
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  cachedClient = { key: apiKey, client };
  return client;
}

export interface ChatRequest {
  apiKey: string;
  model: string;
  course: Course;
  persona: Persona;
  scenario: Scenario;
  level: Level;
  /** Conversation so far (without the hidden opening instruction). */
  history: ChatTurn[];
  /** The oldest turns were dropped from `history` to keep requests small. */
  trimmed?: boolean;
  signal?: AbortSignal;
}

export interface AiResult {
  data: AiReply;
  /** The model that wrote the reply: differs from the requested one after a refusal fallback. */
  model: string;
}

/** Ask the persona for its next turn. Throws AiError with a user-friendly message. */
export async function nextReply(req: ChatRequest): Promise<AiResult> {
  if (!req.apiKey.trim()) throw new AiError('no-key', 'Add your Anthropic API key in Settings to chat with a native speaker.');
  const client = clientFor(req.apiKey.trim());

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: req.trimmed ? TRIMMED_NOTE : OPENING_INSTRUCTION }];
  for (const turn of req.history) {
    if (turn.role === 'assistant') {
      messages.push({ role: 'assistant', content: turn.data ? JSON.stringify(turn.data) : turn.text });
    } else {
      messages.push({ role: 'user', content: turn.text });
    }
  }

  // Server-side refusal fallbacks are available on the Opus and Sonnet models, not Haiku.
  const supportsFallback = req.model !== 'claude-haiku-5-5';

  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await client.beta.messages.create(
      {
        model: req.model,
        // Thinking is always on for these models and counts towards this cap; only used tokens are billed.
        max_tokens: 4096,
        system: systemPrompt(req.course, req.persona, req.scenario, req.level),
        messages,
        // The history only grows between turns, so long chats reuse the cached prefix.
        cache_control: { type: 'ephemeral' },
        // Short conversational turns: low effort keeps replies fast.
        output_config: { effort: 'low', format: REPLY_FORMAT },
        ...(supportsFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal: req.signal },
    );
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) throw new AiError('auth', 'That API key was rejected. Check it in Settings.');
    if (err instanceof Anthropic.PermissionDeniedError) throw new AiError('auth', "This API key can't use that model. Pick another model in Settings.");
    if (err instanceof Anthropic.RateLimitError) throw new AiError('rate-limit', 'Too many messages too fast. Wait a moment and try again.');
    if (err instanceof Anthropic.InternalServerError) throw new AiError('overloaded', 'The AI service is busy right now. Try again in a few seconds.');
    if (err instanceof Anthropic.APIConnectionError) throw new AiError('network', "Can't reach the AI service. Check your internet connection.");
    if (err instanceof Anthropic.APIError) throw new AiError('unknown', `The AI service returned an error (${err.status ?? '?'}).`);
    if ((err as Error)?.name === 'AbortError') throw new AiError('unknown', 'Cancelled.');
    throw new AiError('unknown', 'Something went wrong talking to the AI. Please try again.');
  }

  // Why the model stopped decides what the text means, so check it before parsing.
  if (response.stop_reason === 'refusal') {
    throw new AiError('refusal', "Your partner can't continue with that topic. Try saying something else!");
  }
  // Claude 5.6 can report that its output never matched the schema; asking again can succeed.
  if ((response.stop_reason as string) === 'schema_enforcement_failed') {
    throw new AiError('bad-output', 'The reply came back garbled. Please try again.');
  }
  if (response.stop_reason === 'max_tokens') {
    throw new AiError('too-long', 'The reply was cut off before it finished. Please try again.');
  }
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new AiError('bad-output', 'The reply came back garbled. Please try again.');
  }
  const parsed = ReplySchema.safeParse(json);
  if (!parsed.success) throw new AiError('bad-output', 'The reply came back garbled. Please try again.');
  return { data: { ...parsed.data, suggestions: parsed.data.suggestions.slice(0, 3) }, model: response.model };
}
