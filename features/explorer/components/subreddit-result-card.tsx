import type { ExplorerResult } from "../types/explorer-result";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SubredditResultCardProps {
  subreddit: ExplorerResult;
  selected: boolean;
  isSavedTarget: boolean;
  onToggleSelect: (name: string) => void;
  onToggleFavorite: (name: string) => void;
  onToggleTarget: (subreddit: ExplorerResult) => void;
}

export function SubredditResultCard({
  subreddit,
  selected,
  isSavedTarget,
  onToggleSelect,
  onToggleFavorite,
  onToggleTarget,
}: SubredditResultCardProps) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect(subreddit.name)}
                className="h-4 w-4 rounded border-zinc-600 bg-zinc-950 text-orange-600 focus:ring-orange-500"
                aria-label={`Select ${subreddit.displayName}`}
              />
              Select
            </label>
            <h3 className="text-base font-semibold text-white">
              {subreddit.displayName}
            </h3>
            {isSavedTarget && <Badge tone="info">Saved</Badge>}
            {subreddit.favorite && <Badge tone="warning">Favorite</Badge>}
            {subreddit.isNsfw && <Badge tone="danger">NSFW</Badge>}
            {subreddit.crosspostAllowed === true && (
              <Badge tone="success">Crosspost Allowed</Badge>
            )}
            {subreddit.crosspostAllowed === false && (
              <Badge tone="danger">Crosspost Blocked</Badge>
            )}
            {subreddit.crosspostAllowed === undefined && (
              <Badge>Crosspost Status Unavailable</Badge>
            )}
          </div>
          <p className="text-xs uppercase tracking-wide text-amber-400/80">
            {subreddit.resultSource === "collection"
              ? "Collection target"
              : subreddit.resultSource === "reddit-search"
                ? "Live Reddit result"
                : "Mock search result"}
          </p>
          {subreddit.title && (
            <p className="text-sm text-zinc-300">{subreddit.title}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            onClick={() => onToggleFavorite(subreddit.name)}
          >
            {subreddit.favorite ? "Unfavorite" : "Favorite"}
          </Button>
          <Button variant="secondary" onClick={() => onToggleTarget(subreddit)}>
            {isSavedTarget ? "Remove from Targets" : "Add to Targets"}
          </Button>
        </div>
      </div>

      {subreddit.description && (
        <p className="mt-3 text-sm leading-6 text-zinc-400">
          {subreddit.description}
        </p>
      )}

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <Metric label="Name" value={subreddit.name} />
        {subreddit.subscribers !== undefined && (
          <Metric
            label="Subscribers"
            value={subreddit.subscribers.toLocaleString()}
          />
        )}
        {subreddit.activeUsers !== undefined && (
          <Metric
            label="Active Users"
            value={subreddit.activeUsers.toLocaleString()}
          />
        )}
        <Metric label="URL" value={subreddit.url} />
      </dl>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
      <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 break-all text-zinc-200">{value}</dd>
    </div>
  );
}
