import type { Subreddit } from "@/types/subreddit";
import { createSubredditFromName } from "@/lib/subreddit-target-store";
import type {
  ExplorerResult,
  ExplorerResultSource,
} from "../types/explorer-result";

export function collectionNamesToExplorerResults(
  names: string[],
): ExplorerResult[] {
  return names.map((name) => ({
    ...createSubredditFromName(name),
    resultSource: "collection" as const,
  }));
}

export function mockResultsToExplorerResults(
  subreddits: Subreddit[],
): ExplorerResult[] {
  return searchResultsToExplorerResults(subreddits, "mock-search");
}

export function searchResultsToExplorerResults(
  subreddits: Subreddit[],
  resultSource: Extract<
    ExplorerResultSource,
    "mock-search" | "reddit-search"
  >,
): ExplorerResult[] {
  return subreddits.map((subreddit) => ({
    ...subreddit,
    resultSource,
  }));
}
