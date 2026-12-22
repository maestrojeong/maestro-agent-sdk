import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

/**
 * SDK runtime configuration — single source of truth for paths and model ids.
 *
 * Values are resolved once at module load. Hosts that need a non-default
 * data directory must set `MAESTRO_DATA_DIR` **before** importing any SDK
 * module that depends on it.
 *
 * For per-call overrides, prefer `AgentQueryOptions.cwd` (filesystem root)
 * and `AIAgentConfig.model` — the memory compressor reuses the same model
 * the agent is already configured with, so no separate compression-model
 * knob exists.
 */

const HOME = homedir();

// Default lives at `~/.maestro` (NOT `~/.maestro-agent`) so the path matches
// `maestroSessionsDir()`'s historical layout — earlier SDK versions hard-
// coded `~/.maestro/sessions/`, and hosts that started writing there before
// 0.1.2 wired the directory through `DATA_DIR` should keep finding the
// JSONLs in the same place after upgrading.
export const DATA_DIR: string = process.env.MAESTRO_DATA_DIR
  ? resolve(process.env.MAESTRO_DATA_DIR)
  : resolve(HOME, ".maestro");

// DeepSeek V4 (released 2026-04-24). OpenAI-compatible chat-completions API.
export const MODEL_DEEPSEEK_V4_PRO: string = "deepseek-v4-pro";
// V4.1 Flash is served under the canonical id `deepseek-flash` (DeepSeek's docs:
// "use `deepseek-flash` to access the latest V4.1-Flash"). The legacy
// `deepseek-v4-flash` name is retired upstream but still routed to V4.1 Flash at
// Flash pricing, so it stays a valid INPUT (stored sessions, host settings) and
// is normalized to the canonical id before reaching the API.
export const MODEL_DEEPSEEK_V4_FLASH: string = "deepseek-flash";
export const LEGACY_DEEPSEEK_FLASH_IDS: readonly string[] = ["deepseek-v4-flash"];

/** True for the canonical DeepSeek Flash id and its retired legacy aliases. */
export function isDeepseekFlashModel(model: string): boolean {
  return model === MODEL_DEEPSEEK_V4_FLASH || LEGACY_DEEPSEEK_FLASH_IDS.includes(model);
}

// Kimi / Moonshot AI. OpenAI-compatible chat-completions API.
export const MODEL_KIMI_K3: string = "kimi-k3";
export const MODEL_KIMI_K27_CODE: string = "kimi-k2.7-code";

// GLM / Zhipu AI (bigmodel.cn). OpenAI-compatible chat-completions API.
// Every GLM model always thinks. `glm-5.4` and `glm-5.3-flash` accept native
// `image_url` vision input; `glm-5.2`/`glm-5.3` are text-only and 400 on any
// non-"text" content part (all verified against the live API).
export const MODEL_GLM_5_4: string = "glm-5.4";
export const MODEL_GLM_5_3: string = "glm-5.3";
export const MODEL_GLM_5_2: string = "glm-5.2";
export const MODEL_GLM_5_3_FLASH: string = "glm-5.3-flash";

export const FILE_TAG_REGEX: RegExp = /\[FILE:(\/[^\]]+)\]/gi;

// Make sure DATA_DIR exists before any tool/skill code tries to readdir into
// it. Idempotent and best-effort — hosts that point this at a read-only
// mount point should override before importing the SDK.
try {
  mkdirSync(DATA_DIR, { recursive: true });
} catch {
  // ignore — host may have pre-created with stricter perms
}
