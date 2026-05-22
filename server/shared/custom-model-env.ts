/**
 * Resolves custom environment variables for a custom model.
 *
 * Used by all four agent backends (claude-sdk, cursor-cli, gemini-cli, openai-codex)
 * to merge user-defined env vars before spawning subprocesses or calling SDKs.
 */

import { customModelsDb } from '@/modules/database/index.js';

export function resolveCustomModelEnv(customModelId: number | string | null | undefined): Record<string, string> {
  if (customModelId == null) return {};

  const id = typeof customModelId === 'string' ? parseInt(customModelId, 10) : customModelId;
  if (isNaN(id)) return {};

  const model = customModelsDb.getCustomModelById(id);
  if (!model) return {};

  return model.env;
}

export function resolveCustomModelConfig(customModelId: number | string | null | undefined) {
  if (customModelId == null) return null;

  const id = typeof customModelId === 'string' ? parseInt(customModelId, 10) : customModelId;
  if (isNaN(id)) return null;

  return customModelsDb.getCustomModelById(id);
}
