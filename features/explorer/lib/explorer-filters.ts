import type { ExplorerResult } from "../types/explorer-result";

export interface ExplorerFilters {
  crosspostAllowedOnly: boolean;
  includeNsfw: boolean;
  favoritesOnly: boolean;
}

export function applyExplorerFilters(
  subreddits: ExplorerResult[],
  filters: ExplorerFilters,
): ExplorerResult[] {
  return subreddits.filter((subreddit) => {
    if (filters.crosspostAllowedOnly && subreddit.crosspostAllowed !== true) {
      return false;
    }

    if (!filters.includeNsfw && subreddit.isNsfw) {
      return false;
    }

    if (filters.favoritesOnly && !subreddit.favorite) {
      return false;
    }

    return true;
  });
}
