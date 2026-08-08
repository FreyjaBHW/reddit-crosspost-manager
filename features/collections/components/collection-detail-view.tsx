"use client";

import { useState } from "react";
import type { Collection } from "@/types/collection";
import { SavedTargetsPanel } from "@/components/saved-targets-panel";
import { useSubredditTargets } from "@/hooks/use-subreddit-targets";
import { normalizeSubredditEntry } from "@/features/batch-import/lib/parse-subreddit-input";
import { getSubredditNameValidationError } from "@/features/batch-import/lib/validate-subreddit-name";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CollectionDetailViewProps {
  collection: Collection;
  onBack: () => void;
  onRename: (collection: Collection) => void;
  onDuplicate: (id: string) => void;
  onDelete: (collection: Collection) => void;
  onAddTarget: (subredditName: string) => string | null;
  onRemoveTarget: (subredditName: string) => void;
}

export function CollectionDetailView({
  collection,
  onBack,
  onRename,
  onDuplicate,
  onDelete,
  onAddTarget,
  onRemoveTarget,
}: CollectionDetailViewProps) {
  const [targetInput, setTargetInput] = useState("");
  const [targetError, setTargetError] = useState<string | null>(null);
  const { targets: savedTargets, isLoaded } = useSubredditTargets();

  const collectionTargetNames = new Set(
    collection.subredditNames.map((name) => name.toLowerCase()),
  );

  const availableSavedTargets = savedTargets.filter(
    (target) => !collectionTargetNames.has(target.name.toLowerCase()),
  );

  function handleAddTarget(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTargetError(null);

    const normalized = normalizeSubredditEntry(targetInput);
    if (!normalized) {
      setTargetError("Could not extract a subreddit name from this entry.");
      return;
    }

    const validationError = getSubredditNameValidationError(normalized);
    if (validationError) {
      setTargetError(validationError);
      return;
    }

    const addError = onAddTarget(normalized);
    if (addError) {
      setTargetError(addError);
      return;
    }

    setTargetInput("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack}>
          Back to Collections
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled title="Available in Queue Builder (future sprint)">
            Use for Queue
          </Button>
          <Button variant="ghost" onClick={() => onRename(collection)}>
            Rename
          </Button>
          <Button variant="ghost" onClick={() => onDuplicate(collection.id)}>
            Duplicate
          </Button>
          <Button variant="ghost" onClick={() => onDelete(collection)}>
            Delete
          </Button>
        </div>
      </div>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex flex-wrap items-center gap-3">
          {collection.color && (
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: collection.color }}
            />
          )}
          <h2 className="text-2xl font-semibold text-white">{collection.name}</h2>
          {collection.icon && <Badge>{collection.icon}</Badge>}
          <Badge tone="info">{collection.itemCount} targets</Badge>
        </div>

        {collection.description ? (
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            {collection.description}
          </p>
        ) : (
          <p className="mt-3 text-sm text-zinc-500">No description provided.</p>
        )}

        {collection.duplicatedFromId && (
          <p className="mt-3 text-xs text-zinc-500">
            Duplicated from collection ID: {collection.duplicatedFromId}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-white">Subreddit Targets</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Collections reference subreddit names only. Removing a target does not delete subreddit records.
            </p>
          </div>
          <Badge tone="success">{collection.subredditNames.length}</Badge>
        </div>

        <form onSubmit={handleAddTarget} className="mt-4 flex flex-col gap-3 lg:flex-row">
          <input
            type="text"
            value={targetInput}
            onChange={(event) => setTargetInput(event.target.value)}
            placeholder="gaming, r/photography, or Reddit URL"
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 placeholder:text-zinc-500 focus:ring-2"
          />
          <Button type="submit">Add Target</Button>
        </form>

        {targetError && (
          <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {targetError}
          </p>
        )}

        {isLoaded && savedTargets.length > 0 && (
          <div className="mt-6 rounded-lg border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Add from Saved Targets
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Uses the shared local target store from Batch Import and Explorer.
                </p>
              </div>
              <Badge tone="info">{availableSavedTargets.length} available</Badge>
            </div>

            {availableSavedTargets.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-500">
                All saved targets are already in this collection.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {availableSavedTargets.map((target) => (
                  <li
                    key={target.name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-100">
                        {target.displayName}
                      </p>
                      <p className="text-xs text-zinc-500">{target.url}</p>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const addError = onAddTarget(target.name);
                        if (addError) {
                          setTargetError(addError);
                        } else {
                          setTargetError(null);
                        }
                      }}
                    >
                      Add to Collection
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {collection.subredditNames.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-zinc-700 bg-zinc-950/50 p-6 text-center">
            <p className="text-sm text-zinc-400">
              No subreddit targets yet. Add names manually to build this collection.
            </p>
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {collection.subredditNames.map((name) => (
              <li
                key={name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
              >
                <div>
                  <p className="font-medium text-zinc-100">r/{name}</p>
                  <p className="text-xs text-zinc-500">
                    https://www.reddit.com/r/{name}/
                  </p>
                </div>
                <Button variant="ghost" onClick={() => onRemoveTarget(name)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SavedTargetsPanel
        targets={savedTargets}
        isLoaded={isLoaded}
        showActions={false}
        emptyMessage="Saved targets from Batch Import or Explorer will appear here."
      />
    </div>
  );
}
