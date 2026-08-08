import {
  getSubredditNameValidationError,
  isValidSubredditName,
} from "./validate-subreddit-name";

export interface ParsedSubredditEntry {
  raw: string;
  normalized: string | null;
  status: "valid" | "duplicate" | "invalid";
  reason?: string;
}

export interface BatchImportParseResult {
  parsed: ParsedSubredditEntry[];
  valid: string[];
  duplicates: ParsedSubredditEntry[];
  invalid: ParsedSubredditEntry[];
  validCount: number;
  duplicateCount: number;
  invalidCount: number;
}

const REDDIT_SUBREDDIT_URL_PATTERN =
  /^(?:https?:\/\/)?(?:www\.)?reddit\.com\/r\/([A-Za-z0-9_]+)\/?(?:\?.*)?$/i;

const R_PREFIX_PATTERN = /^r\/([A-Za-z0-9_]+)$/i;

function splitInputEntries(input: string): string[] {
  return input
    .split(/[\n,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function normalizeSubredditEntry(entry: string): string | null {
  const trimmed = entry.trim();
  if (!trimmed) {
    return null;
  }

  const urlMatch = trimmed.match(REDDIT_SUBREDDIT_URL_PATTERN);
  if (urlMatch) {
    return urlMatch[1];
  }

  const prefixMatch = trimmed.match(R_PREFIX_PATTERN);
  if (prefixMatch) {
    return prefixMatch[1];
  }

  if (/^https?:\/\//i.test(trimmed) || trimmed.includes("/")) {
    return null;
  }

  return trimmed;
}

export function parseSubredditInput(input: string): BatchImportParseResult {
  const entries = splitInputEntries(input);
  const parsed: ParsedSubredditEntry[] = [];
  const seen = new Set<string>();

  for (const raw of entries) {
    const normalized = normalizeSubredditEntry(raw);

    if (!normalized) {
      parsed.push({
        raw,
        normalized: null,
        status: "invalid",
        reason: "Could not extract a subreddit name from this entry.",
      });
      continue;
    }

    const lookupKey = normalized.toLowerCase();
    const validationError = getSubredditNameValidationError(normalized);

    if (!isValidSubredditName(normalized) || validationError) {
      parsed.push({
        raw,
        normalized,
        status: "invalid",
        reason: validationError ?? "Invalid subreddit name format.",
      });
      continue;
    }

    if (seen.has(lookupKey)) {
      parsed.push({
        raw,
        normalized,
        status: "duplicate",
        reason: "Duplicate subreddit name.",
      });
      continue;
    }

    seen.add(lookupKey);
    parsed.push({
      raw,
      normalized,
      status: "valid",
    });
  }

  const valid = parsed
    .filter((entry) => entry.status === "valid")
    .map((entry) => entry.normalized as string);
  const duplicates = parsed.filter((entry) => entry.status === "duplicate");
  const invalid = parsed.filter((entry) => entry.status === "invalid");

  return {
    parsed,
    valid,
    duplicates,
    invalid,
    validCount: valid.length,
    duplicateCount: duplicates.length,
    invalidCount: invalid.length,
  };
}
