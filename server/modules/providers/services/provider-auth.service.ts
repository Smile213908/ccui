import { providerRegistry } from '@/modules/providers/provider.registry.js';
import type { LLMProvider, ProviderAuthStatus } from '@/shared/types.js';

const INSTALL_URLS: Record<string, string> = {
  claude: 'https://docs.anthropic.com/en/docs/claude-code',
  codex: 'Codex CLI is not configured.',
  cursor: 'https://cursor.com',
  gemini: 'https://github.com/google-gemini/gemini-cli',
};

export const providerAuthService = {
  /**
   * Resolves a provider and returns its installation/authentication status.
   */
  async getProviderAuthStatus(providerName: string): Promise<ProviderAuthStatus> {
    const provider = providerRegistry.resolveProvider(providerName);
    return provider.auth.getStatus();
  },

  /**
   * Returns whether a provider runtime appears installed.
   * Falls back to true if status lookup itself fails so callers preserve the
   * original runtime error instead of replacing it with a status-check failure.
   */
  async isProviderInstalled(providerName: LLMProvider): Promise<boolean> {
    try {
      const status = await this.getProviderAuthStatus(providerName);
      return status.installed;
    } catch {
      return true;
    }
  },

  /**
   * Resolves an error message during agent startup. Returns install
   * instructions when the provider runtime is missing, otherwise the
   * original error text. Consolidates 5 call-sites across agent files.
   */
  async resolveStartupError(providerName: LLMProvider, error: Error): Promise<string> {
    const installed = await this.isProviderInstalled(providerName);
    if (!installed) {
      const label = providerName === 'claude' ? 'Claude Code' :
        providerName === 'cursor' ? 'Cursor CLI' :
        providerName === 'gemini' ? 'Gemini CLI' : 'Codex CLI';
      const url = INSTALL_URLS[providerName];
      return url.startsWith('http')
        ? `${label} is not installed. Please install it first: ${url}`
        : `${label} is not configured. Please set up authentication first.`;
    }
    return error.message;
  },
};
