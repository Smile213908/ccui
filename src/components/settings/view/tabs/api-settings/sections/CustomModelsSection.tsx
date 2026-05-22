import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Edit2, X, Check, ChevronDown, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { authenticatedFetch } from '../../../../../../utils/api';
import SettingsCard from '../../../SettingsCard';
import SettingsSection from '../../../SettingsSection';
import type { CustomModel } from '../../../../../../types/app';
import { VENDOR_PRESETS, type VendorPreset } from '../../../../../../../shared/vendorPresets';

const PROVIDER_OPTIONS = [
  { value: 'claude', label: 'Claude (Anthropic)' },
  { value: 'codex', label: 'Codex (OpenAI)' },
  { value: 'cursor', label: 'Cursor' },
  { value: 'gemini', label: 'Gemini' },
];

const EFFORT_LEVEL_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'max', label: 'Max' },
];

// Per-provider env var keys
const PROVIDER_ENV_KEYS: Record<string, { authToken: string; baseUrl: string; defaultModel: string; haikuModel: string; sonnetModel: string; opusModel: string; reasoningModel: string; effortLevel: string }> = {
  claude: {
    authToken: 'ANTHROPIC_AUTH_TOKEN',
    baseUrl: 'ANTHROPIC_BASE_URL',
    defaultModel: 'ANTHROPIC_MODEL',
    haikuModel: 'ANTHROPIC_DEFAULT_HAIKU_MODEL',
    sonnetModel: 'ANTHROPIC_DEFAULT_SONNET_MODEL',
    opusModel: 'ANTHROPIC_DEFAULT_OPUS_MODEL',
    reasoningModel: 'ANTHROPIC_REASONING_MODEL',
    effortLevel: 'CLAUDE_CODE_EFFORT_LEVEL',
  },
  codex: {
    authToken: 'OPENAI_API_KEY',
    baseUrl: 'OPENAI_BASE_URL',
    defaultModel: '',
    haikuModel: '',
    sonnetModel: '',
    opusModel: '',
    reasoningModel: '',
    effortLevel: '',
  },
  gemini: {
    authToken: 'GEMINI_API_KEY',
    baseUrl: 'GOOGLE_GEMINI_BASE_URL',
    defaultModel: 'GEMINI_MODEL',
    haikuModel: '',
    sonnetModel: '',
    opusModel: '',
    reasoningModel: '',
    effortLevel: '',
  },
  cursor: {
    authToken: '',
    baseUrl: '',
    defaultModel: '',
    haikuModel: '',
    sonnetModel: '',
    opusModel: '',
    reasoningModel: '',
    effortLevel: '',
  },
};

interface FormData {
  presetId: string;
  name: string;
  provider: string;
  effortLevel: string;
  apiKey: string;
  baseUrl: string;
  defaultModel: string;
  haikuModel: string;
  sonnetModel: string;
  opusModel: string;
  reasoningModel: string;
  includeCoAuthoredBy: boolean;
  advancedJson: string;
}

const emptyForm: FormData = {
  presetId: '',
  name: '',
  provider: 'claude',
  effortLevel: '',
  apiKey: '',
  baseUrl: '',
  defaultModel: '',
  haikuModel: '',
  sonnetModel: '',
  opusModel: '',
  reasoningModel: '',
  includeCoAuthoredBy: false,
  advancedJson: '{}',
};

export default function CustomModelsSection() {
  const { t } = useTranslation('settings');
  const [models, setModels] = useState<CustomModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  // Presets filtered by current provider
  const visiblePresets = useMemo(
    () => VENDOR_PRESETS.filter((p) => p.provider === form.provider),
    [form.provider],
  );

  const envKeys = useMemo(() => PROVIDER_ENV_KEYS[form.provider] || PROVIDER_ENV_KEYS.claude, [form.provider]);

  const hasModelMapping = form.provider === 'claude';

  const loadModels = useCallback(async () => {
    try {
      const res = await authenticatedFetch('/api/settings/custom-models');
      const data = await res.json();
      setModels(data.customModels || []);
    } catch {
      setError('Failed to load custom models');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  const applyPreset = useCallback((presetId: string) => {
    const preset = VENDOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setForm((prev) => ({
      ...prev,
      presetId: preset.id,
      name: preset.name,
      provider: preset.provider,
      baseUrl: preset.baseUrl,
      defaultModel: preset.env.ANTHROPIC_MODEL || preset.env.GEMINI_MODEL || '',
      haikuModel: preset.env.ANTHROPIC_DEFAULT_HAIKU_MODEL || '',
      sonnetModel: preset.env.ANTHROPIC_DEFAULT_SONNET_MODEL || '',
      opusModel: preset.env.ANTHROPIC_DEFAULT_OPUS_MODEL || '',
      reasoningModel: preset.env.ANTHROPIC_REASONING_MODEL || '',
    }));
  }, []);

  const setFormField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Clear preset when user modifies fields manually
      if (key !== 'presetId' && key !== 'apiKey' && key !== 'effortLevel' && key !== 'includeCoAuthoredBy') {
        next.presetId = '';
      }
      return next;
    });
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(false);
    setFormError(null);
    setShowAdvanced(false);
    setShowApiKey(false);
  };

  const openEdit = (model: CustomModel) => {
    // Parse existing env vars back into form fields
    // We don't expose saved env vars, so reset to custom mode
    setForm({
      ...emptyForm,
      name: model.name,
      provider: model.provider,
      effortLevel: model.effortLevel || '',
      includeCoAuthoredBy: model.includeCoAuthoredBy,
    });
    setEditingId(model.id);
    setShowForm(true);
    setFormError(null);
    setShowAdvanced(false);
    setShowApiKey(false);
  };

  const buildEnvFromForm = (): Record<string, string> => {
    const env: Record<string, string> = {};

    if (form.apiKey && envKeys.authToken) {
      env[envKeys.authToken] = form.apiKey;
    }
    if (form.baseUrl && envKeys.baseUrl) {
      env[envKeys.baseUrl] = form.baseUrl;
    }
    if (form.defaultModel && envKeys.defaultModel) {
      env[envKeys.defaultModel] = form.defaultModel;
    }
    if (form.effortLevel && envKeys.effortLevel) {
      env[envKeys.effortLevel] = form.effortLevel === 'max' ? 'max' : form.effortLevel;
    }
    if (hasModelMapping) {
      if (form.haikuModel) env[envKeys.haikuModel] = form.haikuModel;
      if (form.sonnetModel) env[envKeys.sonnetModel] = form.sonnetModel;
      if (form.opusModel) env[envKeys.opusModel] = form.opusModel;
      if (form.reasoningModel) env[envKeys.reasoningModel] = form.reasoningModel;
    }

    // Merge advanced JSON
    try {
      const advanced = JSON.parse(form.advancedJson);
      Object.assign(env, advanced);
    } catch { /* ignore */ }

    return env;
  };

  const handleSave = async () => {
    setFormError(null);

    if (!form.name.trim()) {
      setFormError('Model name is required');
      return;
    }
    if (!form.apiKey.trim()) {
      setFormError('API Key is required');
      return;
    }

    let advanced: Record<string, unknown> = {};
    try {
      advanced = JSON.parse(form.advancedJson);
    } catch {
      setFormError('Invalid JSON in advanced settings');
      return;
    }
    if (typeof advanced !== 'object' || Array.isArray(advanced)) {
      setFormError('Advanced settings must be a JSON object');
      return;
    }

    const env = buildEnvFromForm();

    setSaving(true);
    try {
      if (editingId) {
        await authenticatedFetch(`/api/settings/custom-models/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name.trim(),
            provider: form.provider,
            effortLevel: form.effortLevel || null,
            includeCoAuthoredBy: form.includeCoAuthoredBy,
            env,
          }),
        });
      } else {
        await authenticatedFetch('/api/settings/custom-models', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name.trim(),
            provider: form.provider,
            effortLevel: form.effortLevel || null,
            includeCoAuthoredBy: form.includeCoAuthoredBy,
            env,
          }),
        });
      }
      await loadModels();
      resetForm();
    } catch {
      setFormError('Failed to save custom model');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this custom model?')) return;
    try {
      await authenticatedFetch(`/api/settings/custom-models/${id}`, { method: 'DELETE' });
      await loadModels();
    } catch {
      setError('Failed to delete custom model');
    }
  };

  if (loading) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  return (
    <SettingsCard>
      <SettingsSection
        title="Custom Models"
        description="Use third-party API providers (DeepSeek, GLM, Qwen, etc.) with your agents. Pick a preset, enter your API key, and you're ready."
      >
        {error && (
          <div className="mb-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {models.length === 0 && !showForm && (
          <p className="mb-4 text-sm text-muted-foreground">
            No custom models yet. Add one to use third-party AI providers.
          </p>
        )}

        {/* Existing model list */}
        {models.map((model) => (
          <div key={model.id} className="flex items-center justify-between gap-4 border-b border-border/40 px-4 py-3 last:border-b-0">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{model.name}</div>
              <div className="text-xs text-muted-foreground">
                {PROVIDER_OPTIONS.find((o) => o.value === model.provider)?.label || model.provider}
                {model.effortLevel && ` · ${model.effortLevel}`}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => openEdit(model)}
                className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                title="Edit"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(model.id)}
                className="rounded p-1.5 text-muted-foreground hover:bg-red-100 hover:text-red-600"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Add / Edit form */}
        {showForm && (
          <div className="mt-4 rounded-lg border border-border/60 bg-muted/30 p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">
                  {editingId ? 'Edit Custom Model' : 'Add Custom Model'}
                </h4>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {formError && (
                <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {/* ── Step 1: Pick a preset ── */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Quick Setup — Pick a Vendor Preset
                </label>
                <select
                  value={form.presetId}
                  onChange={(e) => {
                    if (e.target.value) {
                      applyPreset(e.target.value);
                    }
                  }}
                  className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 text-sm"
                >
                  <option value="">Custom (manual configuration)</option>
                  {visiblePresets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.description}
                    </option>
                  ))}
                </select>
                {form.provider !== 'claude' && visiblePresets.length === 0 && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    No presets available for this provider. Switch to Claude (Anthropic) for the widest selection.
                  </p>
                )}
              </div>

              <div className="border-t border-border/30 pt-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Configuration
                </span>
              </div>

              {/* Provider + Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Provider</label>
                  <select
                    value={form.provider}
                    onChange={(e) => {
                      setFormField('provider', e.target.value);
                      // Reset preset when switching provider
                    }}
                    className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 text-sm"
                  >
                    {PROVIDER_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setFormField('name', e.target.value)}
                    placeholder="e.g. DeepSeek V4"
                    className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>

              {/* API Key */}
              <div>
                <label className="mb-1 block text-xs font-medium">
                  API Key {envKeys.authToken && <span className="font-mono text-[11px] text-muted-foreground">({envKeys.authToken})</span>}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={form.apiKey}
                    onChange={(e) => setFormField('apiKey', e.target.value)}
                    placeholder={envKeys.authToken ? `sk-xxxxxxxx` : 'No auth key needed for this provider'}
                    className="flex-1 rounded border border-border/60 bg-background px-2.5 py-1.5 text-sm"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="rounded border border-border/60 px-2 text-muted-foreground hover:bg-muted"
                    title={showApiKey ? 'Hide' : 'Show'}
                  >
                    {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* Base URL */}
              {envKeys.baseUrl && (
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Base URL <span className="font-mono text-[11px] text-muted-foreground">({envKeys.baseUrl})</span>
                  </label>
                  <input
                    type="text"
                    value={form.baseUrl}
                    onChange={(e) => setFormField('baseUrl', e.target.value)}
                    placeholder={`https://api.example.com/${form.provider === 'gemini' ? 'gemini' : form.provider === 'codex' ? 'v1' : 'anthropic'}`}
                    className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
              )}

              {/* Effort Level */}
              {form.provider === 'claude' && (
                <div>
                  <label className="mb-1 block text-xs font-medium">Effort Level</label>
                  <select
                    value={form.effortLevel}
                    onChange={(e) => setFormField('effortLevel', e.target.value)}
                    className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 text-sm"
                  >
                    {EFFORT_LEVEL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* ── Model Mapping (Claude only) ── */}
              {hasModelMapping && (
                <>
                  <div className="border-t border-border/30 pt-3">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Model Mapping
                    </span>
                    <span className="ml-2 text-[11px] text-muted-foreground">
                      Map Claude roles to upstream model names
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Default <span className="font-mono text-[10px] text-muted-foreground">(ANTHROPIC_MODEL)</span>
                      </label>
                      <input
                        type="text"
                        value={form.defaultModel}
                        onChange={(e) => setFormField('defaultModel', e.target.value)}
                        placeholder="deepseek-v4-pro"
                        className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Haiku <span className="font-mono text-[10px] text-muted-foreground">(ANTHROPIC_DEFAULT_HAIKU_MODEL)</span>
                      </label>
                      <input
                        type="text"
                        value={form.haikuModel}
                        onChange={(e) => setFormField('haikuModel', e.target.value)}
                        placeholder="deepseek-v4-pro"
                        className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Sonnet <span className="font-mono text-[10px] text-muted-foreground">(ANTHROPIC_DEFAULT_SONNET_MODEL)</span>
                      </label>
                      <input
                        type="text"
                        value={form.sonnetModel}
                        onChange={(e) => setFormField('sonnetModel', e.target.value)}
                        placeholder="deepseek-v4-pro"
                        className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Opus <span className="font-mono text-[10px] text-muted-foreground">(ANTHROPIC_DEFAULT_OPUS_MODEL)</span>
                      </label>
                      <input
                        type="text"
                        value={form.opusModel}
                        onChange={(e) => setFormField('opusModel', e.target.value)}
                        placeholder="deepseek-v4-pro"
                        className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs font-medium">
                        Reasoning <span className="font-mono text-[10px] text-muted-foreground">(ANTHROPIC_REASONING_MODEL)</span>
                      </label>
                      <input
                        type="text"
                        value={form.reasoningModel}
                        onChange={(e) => setFormField('reasoningModel', e.target.value)}
                        placeholder="deepseek-v4-pro"
                        className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* includeCoAuthoredBy */}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.includeCoAuthoredBy}
                  onChange={(e) => setFormField('includeCoAuthoredBy', e.target.checked)}
                  className="rounded"
                />
                Include co-authored-by attribution
              </label>

              {/* ── Advanced: raw JSON ── */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  {showAdvanced ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                  Advanced: Edit Raw Environment JSON
                </button>
                {showAdvanced && (
                  <div className="mt-2">
                    <textarea
                      value={form.advancedJson}
                      onChange={(e) => setFormField('advancedJson', e.target.value)}
                      placeholder='{"ENABLE_TOOL_SEARCH": "true"}'
                      rows={6}
                      className="w-full rounded border border-border/60 bg-background px-2.5 py-1.5 font-mono text-xs"
                      spellCheck={false}
                    />
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Additional environment variables merged into the agent subprocess. Structured fields above take precedence.
                    </p>
                  </div>
                )}
              </div>

              {/* ── Actions ── */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1 rounded bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded border border-border/60 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded border border-border/60 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Custom Model
          </button>
        )}
      </SettingsSection>
    </SettingsCard>
  );
}
