import type { Subreddit } from "@/types/subreddit";

export type SubredditSearchSource = "mock" | "reddit";

export interface SubredditSearchOptions {
  limit?: number;
}

export interface SubredditSearchResponse {
  results: Subreddit[];
  source: SubredditSearchSource;
  fallbackUsed: boolean;
  warning?: string;
}
