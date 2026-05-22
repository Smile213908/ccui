/**
 * Custom models repository.
 *
 * Stores user-defined model configurations that override provider defaults
 * with custom environment variables (API endpoints, tokens, model names, etc.).
 * Env vars are stored as JSON and only returned when resolving models for
 * agent execution, not in list responses.
 */

import { getConnection } from '@/modules/database/connection.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CustomModelRow {
  id: number;
  user_id: number;
  name: string;
  provider: string;
  effort_level: string | null;
  include_co_authored_by: number;
  created_at: string;
  updated_at: string;
}

export interface CustomModelPublic {
  id: number;
  name: string;
  provider: string;
  effortLevel: string | null;
  includeCoAuthoredBy: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomModelFull extends CustomModelPublic {
  env: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export const customModelsDb = {
  /** Creates a new custom model and returns it (without env vars in the return). */
  createCustomModel(
    userId: number,
    name: string,
    provider: string,
    effortLevel: string | null = null,
    includeCoAuthoredBy: boolean = false,
    env: Record<string, string> = {}
  ): CustomModelPublic {
    const db = getConnection();
    const envJson = JSON.stringify(env);
    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO custom_models (user_id, name, provider, effort_level, include_co_authored_by, env_vars_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(userId, name, provider, effortLevel, includeCoAuthoredBy ? 1 : 0, envJson, now);

    const row = db
      .prepare('SELECT * FROM custom_models WHERE id = ?')
      .get(result.lastInsertRowid) as CustomModelRow;

    return rowToPublic(row);
  },

  /** Lists custom models for a user (without env vars). */
  getCustomModels(userId: number): CustomModelPublic[] {
    const db = getConnection();
    const rows = db
      .prepare(
        `SELECT id, name, provider, effort_level, include_co_authored_by, created_at, updated_at
         FROM custom_models
         WHERE user_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId) as Array<Omit<CustomModelRow, 'user_id' | 'env_vars_json'>>;

    return rows.map(rowToPublic);
  },

  /** Returns the full custom model including env vars (for agent execution only). */
  getCustomModelById(modelId: number): CustomModelFull | null {
    const db = getConnection();
    const row = db
      .prepare('SELECT * FROM custom_models WHERE id = ?')
      .get(modelId) as CustomModelRow | undefined;

    if (!row) return null;

    const model = rowToPublic(row);
    let env: Record<string, string> = {};
    try {
      env = JSON.parse((row as any).env_vars_json || '{}');
    } catch { /* ignore parse errors */ }

    return { ...model, env };
  },

  /** Updates a custom model. Returns true if a row was updated. */
  updateCustomModel(
    userId: number,
    modelId: number,
    updates: {
      name?: string;
      provider?: string;
      effortLevel?: string | null;
      includeCoAuthoredBy?: boolean;
      env?: Record<string, string>;
    }
  ): boolean {
    const db = getConnection();
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.provider !== undefined) {
      fields.push('provider = ?');
      values.push(updates.provider);
    }
    if (updates.effortLevel !== undefined) {
      fields.push('effort_level = ?');
      values.push(updates.effortLevel);
    }
    if (updates.includeCoAuthoredBy !== undefined) {
      fields.push('include_co_authored_by = ?');
      values.push(updates.includeCoAuthoredBy ? 1 : 0);
    }
    if (updates.env !== undefined) {
      fields.push('env_vars_json = ?');
      values.push(JSON.stringify(updates.env));
    }

    if (fields.length === 0) return false;

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());

    values.push(modelId, userId);
    const result = db
      .prepare(
        `UPDATE custom_models SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`
      )
      .run(...values);

    return result.changes > 0;
  },

  /** Permanently removes a custom model. Returns true if a row was deleted. */
  deleteCustomModel(userId: number, modelId: number): boolean {
    const db = getConnection();
    const result = db
      .prepare('DELETE FROM custom_models WHERE id = ? AND user_id = ?')
      .run(modelId, userId);
    return result.changes > 0;
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rowToPublic(row: CustomModelRow | Omit<CustomModelRow, 'user_id' | 'env_vars_json'>): CustomModelPublic {
  return {
    id: row.id,
    name: row.name,
    provider: row.provider,
    effortLevel: row.effort_level,
    includeCoAuthoredBy: !!(row as any).include_co_authored_by,
    createdAt: (row as any).created_at,
    updatedAt: (row as any).updated_at,
  };
}
