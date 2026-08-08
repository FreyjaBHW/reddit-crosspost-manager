import type { Subreddit } from "@/types/subreddit";
import { normalizeSubredditEntry } from "@/features/batch-import/lib/parse-subreddit-input";
import { getSubredditNameValidationError } from "@/features/batch-import/lib/validate-subreddit-name";

export const SUBREDDIT_TARGETS_STORAGE_KEY = "rcm:v1:subreddit-targets";
export const SUBREDDIT_TARGETS_UPDATED_EVENT = "rcm:subreddit-targets-updated";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function normalizeTargetName(name: string): string | null {
  const normalized = normalizeSubredditEntry(name.trim());
  if (!normalized) {
    return null;
  }

  const validationError = getSubredditNameValidationError(normalized);
  if (validationError) {
    return null;
  }

  return normalized;
}

export function createSubredditFromName(name: string): Subreddit {
  const normalized = normalizeTargetName(name) ?? name.trim();
  const now = new Date().toISOString();

  return {
    name: normalized,
    displayName: `r/${normalized}`,
    isNsfw: false,
    favorite: false,
    url: `https://www.reddit.com/r/${normalized}/`,
    cachedAt: now,
  };
}

function resolveTarget(input: Subreddit | string): Subreddit | null {
  if (typeof input === "string") {
    const normalized = normalizeTargetName(input);
    return normalized ? createSubredditFromName(normalized) : null;
  }

  const normalized = normalizeTargetName(input.name);
  if (!normalized) {
    return null;
  }

  return {
    ...input,
    name: normalized,
    displayName: input.displayName || `r/${normalized}`,
    url: input.url || `https://www.reddit.com/r/${normalized}/`,
    cachedAt: input.cachedAt || new Date().toISOString(),
  };
}

function readStoredTargets(): Subreddit[] {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SUBREDDIT_TARGETS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as Subreddit[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredTargets(targets: Subreddit[]): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(
    SUBREDDIT_TARGETS_STORAGE_KEY,
    JSON.stringify(targets),
  );
  window.dispatchEvent(new Event(SUBREDDIT_TARGETS_UPDATED_EVENT));
}

function findTargetIndex(targets: Subreddit[], name: string): number {
  const lookup = name.toLowerCase();
  return targets.findIndex((target) => target.name.toLowerCase() === lookup);
}

export function getAllSavedSubredditTargets(): Subreddit[] {
  return readStoredTargets();
}

export function hasSubredditTarget(name: string): boolean {
  return findTargetIndex(readStoredTargets(), name) >= 0;
}

export function addSubredditTarget(
  input: Subreddit | string,
): { added: boolean; target: Subreddit | null } {
  const target = resolveTarget(input);
  if (!target) {
    return { added: false, target: null };
  }

  const current = readStoredTargets();
  const existingIndex = findTargetIndex(current, target.name);

  if (existingIndex >= 0) {
    return { added: false, target: current[existingIndex] };
  }

  const next = [...current, target];
  writeStoredTargets(next);
  return { added: true, target };
}

export function addSubredditTargets(
  inputs: (Subreddit | string)[],
): Subreddit[] {
  const current = readStoredTargets();
  const added: Subreddit[] = [];

  for (const input of inputs) {
    const target = resolveTarget(input);
    if (!target) {
      continue;
    }

    const alreadySaved =
      findTargetIndex(current, target.name) >= 0 ||
      findTargetIndex(added, target.name) >= 0;

    if (!alreadySaved) {
      added.push(target);
    }
  }

  if (added.length > 0) {
    writeStoredTargets([...current, ...added]);
  }

  return added;
}

export function updateSubredditTarget(
  name: string,
  updates: Partial<Subreddit>,
): Subreddit | null {
  const current = readStoredTargets();
  const index = findTargetIndex(current, name);

  if (index < 0) {
    return null;
  }

  const existing = current[index];
  const updated: Subreddit = {
    ...existing,
    ...updates,
    name: existing.name,
    displayName: updates.displayName ?? existing.displayName,
    url: updates.url ?? existing.url,
    cachedAt: new Date().toISOString(),
  };

  const next = [...current];
  next[index] = updated;
  writeStoredTargets(next);
  return updated;
}

export function removeSubredditTarget(name: string): void {
  const current = readStoredTargets();
  const index = findTargetIndex(current, name);

  if (index < 0) {
    return;
  }

  const next = current.filter((_, itemIndex) => itemIndex !== index);
  writeStoredTargets(next);
}

export function clearSubredditTargets(): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(SUBREDDIT_TARGETS_STORAGE_KEY);
  window.dispatchEvent(new Event(SUBREDDIT_TARGETS_UPDATED_EVENT));
}
