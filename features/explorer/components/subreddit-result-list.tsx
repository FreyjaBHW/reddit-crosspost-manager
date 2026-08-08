import type { ExplorerResult } from "../types/explorer-result";
import { SubredditResultCard } from "./subreddit-result-card";

interface SubredditResultListProps {
  subreddits: ExplorerResult[];
  selectedNames: string[];
  savedTargetNames: Set<string>;
  hasDisplayResults: boolean;
  hasSearched: boolean;
  isSearching: boolean;
  loadedCollectionName?: string | null;
  onToggleSelect: (name: string) => void;
  onToggleFavorite: (name: string) => void;
  onToggleTarget: (subreddit: ExplorerResult) => void;
}

function isSelectedName(selectedNames: string[], name: string): boolean {
  const lookup = name.toLowerCase();
  return selectedNames.some((entry) => entry.toLowerCase() === lookup);
}

export function SubredditResultList({
  subreddits,
  selectedNames,
  savedTargetNames,
  hasDisplayResults,
  hasSearched,
  isSearching,
  loadedCollectionName,
  onToggleSelect,
  onToggleFavorite,
  onToggleTarget,
}: SubredditResultListProps) {
  if (isSearching) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center">
        <h3 className="text-lg font-medium text-white">
          Searching subreddits...
        </h3>
      </div>
    );
  }

  if (!hasDisplayResults) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center">
        <h3 className="text-lg font-medium text-white">
          Search for subreddits to get started.
        </h3>
        <p className="mt-2 text-sm text-zinc-400">
          Enter a keyword and run a search, or load a collection above. Saved
          Targets are shown separately below and can be dragged into the search
          box.
        </p>
      </div>
    );
  }

  if (subreddits.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center">
        <h3 className="text-lg font-medium text-white">No subreddits found.</h3>
        <p className="mt-2 text-sm text-zinc-400">
          {hasSearched
            ? "Try a different keyword or adjust your filters."
            : `Collection "${loadedCollectionName ?? "Unknown"}" has no targets.`}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {subreddits.map((subreddit) => (
        <SubredditResultCard
          key={subreddit.name}
          subreddit={subreddit}
          selected={isSelectedName(selectedNames, subreddit.name)}
          isSavedTarget={savedTargetNames.has(subreddit.name.toLowerCase())}
          onToggleSelect={onToggleSelect}
          onToggleFavorite={onToggleFavorite}
          onToggleTarget={onToggleTarget}
        />
      ))}
    </div>
  );
}
