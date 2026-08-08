import "server-only";

import { searchMockSubreddits } from "@/features/explorer/data/mock-subreddits";
import { RedditApiError, searchRedditSubreddits } from "./reddit-api";
import type {
  SubredditSearchOptions,
  SubredditSearchResponse,
} from "./types";

function getConfiguredMode(): "mock" | "live" {
  return process.env.REDDIT_SEARCH_MODE?.trim().toLowerCase() === "live"
    ? "live"
    : "mock";
}

function searchMock(
  query: string,
  options: SubredditSearchOptions,
  warning?: string,
): SubredditSearchResponse {
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 50);

  return {
    results: searchMockSubreddits(query).slice(0, limit),
    source: "mock",
    fallbackUsed: warning !== undefined,
    warning,
  };
}

function getFallbackWarning(error: unknown): string {
  if (!(error instanceof RedditApiError)) {
    return "Live Reddit search is unavailable. Showing mock results.";
  }

  switch (error.code) {
    case "missing_credentials":
      return "Reddit credentials are not configured. Showing mock results.";
    case "authentication":
      return "Reddit authentication failed. Showing mock results.";
    case "rate_limit":
      return "Reddit is rate limiting searches. Showing mock results.";
    case "network":
      return "Reddit could not be reached. Showing mock results.";
    default:
      return "Reddit search failed. Showing mock results.";
  }
}

export async function searchSubredditsOnServer(
  query: string,
  options: SubredditSearchOptions = {},
): Promise<SubredditSearchResponse> {
  if (getConfiguredMode() === "mock") {
    return searchMock(query, options);
  }

  try {
    return {
      results: await searchRedditSubreddits(query, options),
      source: "reddit",
      fallbackUsed: false,
    };
  } catch (error) {
    return searchMock(query, options, getFallbackWarning(error));
  }
}
