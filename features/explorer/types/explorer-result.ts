import type { Subreddit } from "@/types/subreddit";

export type ExplorerResultSource =
  | "mock-search"
  | "reddit-search"
  | "collection";

export interface ExplorerResult extends Subreddit {
  resultSource: ExplorerResultSource;
}

export interface LoadedCollectionContext {
  id: string;
  name: string;
}
