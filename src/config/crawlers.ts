// Which bots may read the store (app/robots.ts) and which get every page's
// metadata in the first HTML response (htmlLimitedBots in next.config.ts).
// Imported by next.config.ts: keep this file free of `@/` imports.

// AI assistants that fetch pages to answer a question and cite the source:
// allowed, so the shop can be found and linked from ChatGPT, Claude,
// Perplexity and DuckDuckGo answers. (Gemini, Google AI Overviews and Copilot
// use the Googlebot and Bingbot indexes, which `*` already allows.)
export const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
];

// Bots that collect pages to train AI models: blocked (store decision,
// December 2026). None of these affects search: Google-Extended and
// Applebot-Extended only opt out of training, not of Google or Apple search.
export const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
  'Bytespider',
  'cohere-training-data-crawler',
];
