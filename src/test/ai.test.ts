// The AI partner's request/response handling, against a stubbed fetch (no real API calls).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCourse } from '../data/courses';
import { PERSONAS, SCENARIOS } from '../data/personas';
import { AiError, isAiReply, nextReply, type AiReply, type ChatRequest } from '../lib/ai';

const reply: AiReply = {
  reply: '¡Hola! ¿Qué tal?',
  romanization: '',
  translation: 'Hi! How are you?',
  correction: { hasMistake: false, corrected: '', explanation: '' },
  suggestions: [
    { text: 'Bien', romanization: '', translation: 'Good' },
    { text: 'Muy bien', romanization: '', translation: 'Very good' },
    { text: 'Regular', romanization: '', translation: 'So-so' },
  ],
  tip: '',
};

let keyNo = 0;
let lastBody: Record<string, unknown> | null = null;

/** Stub fetch with one API response; returns the request that the SDK will send. */
function respond(message: Record<string, unknown>, status = 200) {
  lastBody = null;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      lastBody = JSON.parse(String(init.body));
      const body = status === 200 ? { id: 'msg_1', type: 'message', role: 'assistant', usage: { input_tokens: 1, output_tokens: 1 }, ...message } : message;
      return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    }),
  );
}

function req(extra: Partial<ChatRequest> = {}): ChatRequest {
  // A fresh key per call, so the cached client picks up the stubbed fetch.
  return {
    apiKey: `sk-test-${++keyNo}`,
    model: 'claude-opus-5-5',
    course: getCourse('es'),
    persona: PERSONAS.es,
    scenario: SCENARIOS[0],
    level: 'beginner',
    history: [],
    ...extra,
  };
}

const textMessage = (text: string, stop_reason = 'end_turn', model = 'claude-opus-5-5') => ({
  model,
  stop_reason,
  content: [{ type: 'text', text }],
});

async function failure(p: Promise<unknown>): Promise<AiError> {
  try {
    await p;
  } catch (e) {
    if (e instanceof AiError) return e;
    throw e;
  }
  throw new Error('expected an AiError');
}

afterEach(() => vi.unstubAllGlobals());

describe('nextReply', () => {
  it('returns the validated reply and the model that wrote it', async () => {
    respond(textMessage(JSON.stringify(reply), 'end_turn', 'claude-opus-5'));
    const result = await nextReply(req());
    expect(result.data).toEqual(reply);
    expect(result.model).toBe('claude-opus-5');
  });

  it('sends a cache marker, a roomy token cap and the JSON format', async () => {
    respond(textMessage(JSON.stringify(reply)));
    await nextReply(req());
    expect(lastBody?.cache_control).toEqual({ type: 'ephemeral' });
    expect(lastBody?.max_tokens).toBe(4096);
    const config = lastBody?.output_config as { format: { type: string; schema: unknown; parse?: unknown } };
    expect(config.format.type).toBe('json_schema');
    expect(config.format.parse).toBeUndefined();
  });

  it('reports a cut-off reply as cut off, not as a generic error', async () => {
    respond(textMessage('{"reply": "¡Hola', 'max_tokens'));
    expect((await failure(nextReply(req()))).kind).toBe('too-long');
  });

  it('reports a refusal even when partial text came back', async () => {
    respond(textMessage('{"reply": "No', 'refusal'));
    expect((await failure(nextReply(req()))).kind).toBe('refusal');
  });

  it('discards a reply that failed schema enforcement, even if it looks valid', async () => {
    respond(textMessage(JSON.stringify(reply), 'schema_enforcement_failed', 'claude-opus-5-6'));
    expect((await failure(nextReply(req({ model: 'claude-opus-5-6' })))).kind).toBe('bad-output');
  });

  it('rejects JSON that does not match the reply shape', async () => {
    respond(textMessage(JSON.stringify({ reply: 'hola' })));
    expect((await failure(nextReply(req()))).kind).toBe('bad-output');
    respond(textMessage('not json'));
    expect((await failure(nextReply(req()))).kind).toBe('bad-output');
  });

  it('maps a rejected key to an auth error', async () => {
    respond({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }, 401);
    expect((await failure(nextReply(req()))).kind).toBe('auth');
  });

  it('opens with the greeting instruction, or a trimming note once old turns were dropped', async () => {
    const history = [{ role: 'assistant' as const, text: reply.reply, data: reply }];
    respond(textMessage(JSON.stringify(reply)));
    await nextReply(req({ history }));
    const first = (b: typeof lastBody) => (b!.messages as { content: string }[])[0].content;
    expect(first(lastBody)).toMatch(/just opened the chat/);
    respond(textMessage(JSON.stringify(reply)));
    await nextReply(req({ history, trimmed: true }));
    expect(first(lastBody)).toMatch(/left out to save space/);
  });

  it('needs a key before calling anything', async () => {
    respond(textMessage(JSON.stringify(reply)));
    expect((await failure(nextReply(req({ apiKey: '  ' })))).kind).toBe('no-key');
    expect(lastBody).toBeNull();
  });
});

describe('isAiReply', () => {
  it('accepts a full reply and rejects saved turns with missing fields', () => {
    expect(isAiReply(reply)).toBe(true);
    const { correction: _c, ...noCorrection } = reply;
    expect(isAiReply(noCorrection)).toBe(false);
    expect(isAiReply({ ...reply, suggestions: 'x' })).toBe(false);
    expect(isAiReply(null)).toBe(false);
  });
});
