/**
 * Vendor Presets for Custom Models
 *
 * Predefined supplier templates so users can pick a vendor, fill in their API key,
 * and start using third-party providers without manually constructing env-var JSON.
 *
 * Each preset targets a specific agent provider (claude / codex / gemini) because
 * different CLI tools read different environment variable names.
 */

export interface VendorPreset {
  id: string;
  name: string;
  provider: 'claude' | 'codex' | 'gemini';
  description: string;
  /** API base URL the preset targets. */
  baseUrl: string;
  /** Name of the environment variable that carries the API key. */
  authEnvKey: string;
  /**
   * Pre-filled environment variables (model mappings, feature flags, etc.).
   * The auth env key (e.g. ANTHROPIC_AUTH_TOKEN) is intentionally NOT included
   * here — the user supplies the key via the UI, never via the preset.
   */
  env: Record<string, string>;
}

/**
 * Model-mapping environment variables shared by most Anthropic-compatible presets.
 * These tell Claude Code which upstream model name to use for each role.
 * Individual presets can override `env` entries when a provider uses different
 * model names for different tiers.
 */
const CLAUDE_MODEL_ENV = {
  ANTHROPIC_DEFAULT_HAIKU_MODEL: '',
  ANTHROPIC_DEFAULT_SONNET_MODEL: '',
  ANTHROPIC_DEFAULT_OPUS_MODEL: '',
  ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: '',
  ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: '',
  ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: '',
  ANTHROPIC_MODEL: '',
  ANTHROPIC_REASONING_MODEL: '',
};

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

export const VENDOR_PRESETS: VendorPreset[] = [
  // ── Anthropic-compatible (Claude Code) ──────────────────────────────

  {
    id: 'deepseek',
    name: 'DeepSeek',
    provider: 'claude',
    description: 'DeepSeek Anthropic-compatible API — supports V4-Pro, V4-Flash with 1M context',
    baseUrl: 'https://api.deepseek.com/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'deepseek-v4-pro',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'deepseek-v4-pro',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'deepseek-v4-pro',
      ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: 'deepseek-v4-pro',
      ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: 'deepseek-v4-pro',
      ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: 'deepseek-v4-pro',
      ANTHROPIC_MODEL: 'deepseek-v4-pro',
      ANTHROPIC_REASONING_MODEL: 'deepseek-v4-pro',
    },
  },

  {
    id: 'openrouter',
    name: 'OpenRouter',
    provider: 'claude',
    description: 'Unified API gateway with 200+ models — Claude, GPT, Gemini, Llama and more',
    baseUrl: 'https://openrouter.ai/api/v1/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
    },
  },

  {
    id: 'siliconflow',
    name: '硅基流动 (SiliconFlow)',
    provider: 'claude',
    description: 'Domestic platform with DeepSeek, GLM, Qwen series — Anthropic-compatible endpoint',
    baseUrl: 'https://api.siliconflow.cn/v1/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
    },
  },

  {
    id: 'glm',
    name: '智谱 GLM',
    provider: 'claude',
    description: 'Zhipu AI GLM-5 series via Anthropic-compatible endpoint',
    baseUrl: 'https://open.bigmodel.cn/api/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'glm-5-flash',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'glm-5',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'glm-5-plus',
      ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: 'glm-5-flash',
      ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: 'glm-5',
      ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: 'glm-5-plus',
      ANTHROPIC_MODEL: 'glm-5',
      ANTHROPIC_REASONING_MODEL: 'glm-5-plus',
    },
  },

  {
    id: 'qwen',
    name: '通义千问 (Qwen)',
    provider: 'claude',
    description: 'Alibaba Qwen3 series via Anthropic-compatible endpoint on DashScope',
    baseUrl: 'https://dashscope.aliyuncs.com/api/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_REASONING_MODEL: 'qwen3-coder-plus',
    },
  },

  {
    id: 'kimi',
    name: 'Kimi For Coding',
    provider: 'claude',
    description: 'Moonshot Kimi K2 coding model via Anthropic-compatible endpoint',
    baseUrl: 'https://api.moonshot.cn/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'kimi-for-coding',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'kimi-for-coding',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'kimi-for-coding',
      ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: 'kimi-for-coding',
      ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: 'kimi-for-coding',
      ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: 'kimi-for-coding',
      ANTHROPIC_MODEL: 'kimi-for-coding',
      ANTHROPIC_REASONING_MODEL: 'kimi-for-coding',
    },
  },

  {
    id: 'minimax',
    name: 'MiniMax',
    provider: 'claude',
    description: 'MiniMax-01 series — 4M ultra-long context via Anthropic-compatible endpoint',
    baseUrl: 'https://api.minimax.chat/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
    },
  },

  {
    id: 'doubao',
    name: '豆包 Seed (DouBao)',
    provider: 'claude',
    description: 'ByteDance DouBao Seed series on Volcengine via Anthropic-compatible endpoint',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
    },
  },

  {
    id: 'together',
    name: 'Together AI',
    provider: 'claude',
    description: 'Fast open-source model inference — Llama, DeepSeek, Qwen via Anthropic endpoint',
    baseUrl: 'https://api.together.xyz/v1/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
    },
  },

  {
    id: 'bailian',
    name: '阿里百炼 (Bailian)',
    provider: 'claude',
    description: 'Alibaba Bailian platform — Qwen series via Anthropic-compatible endpoint',
    baseUrl: 'https://dashscope-intl.aliyuncs.com/api/anthropic',
    authEnvKey: 'ANTHROPIC_AUTH_TOKEN',
    env: {
      ...CLAUDE_MODEL_ENV,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_SONNET_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_DEFAULT_OPUS_MODEL_NAME: 'qwen3-coder-plus',
      ANTHROPIC_MODEL: 'qwen3-coder-plus',
      ANTHROPIC_REASONING_MODEL: 'qwen3-coder-plus',
    },
  },

  // ── OpenAI-compatible (Codex) ───────────────────────────────────────

  {
    id: 'deepseek-codex',
    name: 'DeepSeek (OpenAI Compatible)',
    provider: 'codex',
    description: 'DeepSeek via OpenAI Chat Completions API — V4-Pro with 1M context',
    baseUrl: 'https://api.deepseek.com/v1',
    authEnvKey: 'OPENAI_API_KEY',
    env: {},
  },

  {
    id: 'siliconflow-codex',
    name: '硅基流动 (Codex)',
    provider: 'codex',
    description: 'SiliconFlow OpenAI-compatible endpoint for DeepSeek, GLM, Qwen series',
    baseUrl: 'https://api.siliconflow.cn/v1',
    authEnvKey: 'OPENAI_API_KEY',
    env: {},
  },

  // ── Gemini-compatible ──────────────────────────────────────────────

  {
    id: 'deepseek-gemini',
    name: 'DeepSeek (Gemini Compatible)',
    provider: 'gemini',
    description: 'DeepSeek via Gemini-compatible API endpoint',
    baseUrl: 'https://api.deepseek.com/gemini',
    authEnvKey: 'GEMINI_API_KEY',
    env: {},
  },
];
