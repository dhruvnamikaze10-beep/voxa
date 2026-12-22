// Kept apart from ai.ts so screens that only list models don't load the Anthropic SDK.
export const AI_MODELS: { id: string; label: string }[] = [
  { id: 'claude-opus-5-6', label: 'Claude Opus 5.6 (newest, best quality)' },
  { id: 'claude-sonnet-5-6', label: 'Claude Sonnet 5.6 (newest, faster)' },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (high quality)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (fast)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (fastest, cheapest)' },
];

export const DEFAULT_AI_MODEL = 'claude-opus-5-5';
