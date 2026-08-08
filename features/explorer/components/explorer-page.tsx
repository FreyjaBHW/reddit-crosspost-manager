"use client";

import Link from "next/link";
import { useState } from "react";
import type { Subreddit } from "@/types/subreddit";
import { SavedTargetsPanel } from "@/components/saved-targets-panel";
import { useSubredditTargets } from "@/hooks/use-subreddit-targets";
import { useCollections } from "@/features/collections/hooks/use-collections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useExplorer } from "../hooks/use-explorer";
import { AddToCollectionDialog } from "./add-to-collection-dialog";
import { ExplorerSearchDropZone } from "./explorer-search-drop-zone";
import { SubredditResultList } from "./subreddit-result-list";

export function ExplorerPage() {
  const {
    targets: savedTargets,
    isLoaded: targetsLoaded,
    addTarget,
    removeTarget,
    updateTarget,
    clearTargets,
    savedTargetNames,
  } = useSubredditTargets();

  const {
    query,
    submittedQuery,
    filters,
    results,
    selectedNames,
    hasSearched,
    hasDisplayResults,
    isSearching,
    searchError,
    searchSource,
    loadedCollection,
    setQuery,
    runSearch,
    loadCollection,
    clearLoadedCollection,
    toggleFilter,
    toggleSelection,
    toggleFavorite,
    clearSelection,
  } = useExplorer(savedTargets);

  const {
    collections,
    isLoaded: collectionsLoaded,
    addSubredditTargetsToCollection,
    createCollection,
  } = useCollections();

  const [showAddToCollection, setShowAddToCollection] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const savedNames = savedTargetNames();

  function handleToggleFavorite(name: string) {
    const subreddit = results.find((entry) => entry.name === name);
    const nextFavorite = subreddit ? !subreddit.favorite : true;

    toggleFavorite(name);

    if (savedNames.has(name.toLowerCase())) {
      updateTarget(name, { favorite: nextFavorite });
    }
  }

  function handleToggleTarget(subreddit: Subreddit) {
    if (savedNames.has(subreddit.name.toLowerCase())) {
      removeTarget(subreddit.name);
      return;
    }

    addTarget(subreddit);
  }

  function handleLoadCollection() {
    const collection = collections.find((entry) => entry.id === selectedCollectionId);
    if (!collection) {
      return;
    }

    loadCollection(collection);
    setActionMessage(`Loaded collection "${collection.name}".`);
  }

  function handleAddToCollectionConfirm(collectionId: string) {
    const addedCount = addSubredditTargetsToCollection(collectionId, selectedNames);
    const collection = collections.find((entry) => entry.id === collectionId);

    setShowAddToCollection(false);
    setActionMessage(
      addedCount > 0
        ? `Added ${addedCount} subreddit${addedCount === 1 ? "" : "s"} to "${collection?.name ?? "collection"}".`
        : `No new subreddits were added to "${collection?.name ?? "collection"}".`,
    );
  }

  function handleCreateCollectionAndAdd(name: string): string | null {
    const { error, collectionId } = createCollection({ name });
    if (error || !collectionId) {
      return error ?? "Could not create collection.";
    }

    const addedCount = addSubredditTargetsToCollection(collectionId, selectedNames);
    setShowAddToCollection(false);
    setActionMessage(
      addedCount > 0
        ? `Created "${name.trim()}" and added ${addedCount} subreddit${addedCount === 1 ? "" : "s"}.`
        : `Created "${name.trim()}". No new subreddits were added.`,
    );
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-orange-500">
          Explorer
        </p>
        <h1 className="text-2xl font-semibold text-white">Subreddit Explorer</h1>
        <p className="max-w-3xl text-sm text-zinc-400">
          Search mock subreddit data, load a collection, select destinations, and
          prepare them for collections or queues. Results are local development
          data only and do not come from Reddit.
        </p>
      </header>

      {actionMessage && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {actionMessage}
        </div>
      )}

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
        Subreddit search uses the configured Reddit provider. Mock search remains
        available as a development fallback. Saved Targets and Collections use
        your persisted local browser storage.
      </div>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <form
          className="flex flex-col gap-3 lg:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            runSearch();
          }}
        >
          <ExplorerSearchDropZone
            query={query}
            onQueryChange={setQuery}
          />
          <Button type="submit" disabled={isSearching}>
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-300">
          <FilterToggle
            label="Crossposting allowed"
            checked={filters.crosspostAllowedOnly}
            onChange={() => toggleFilter("crosspostAllowedOnly")}
          />
          <FilterToggle
            label="Include NSFW"
            checked={filters.includeNsfw}
            onChange={() => toggleFilter("includeNsfw")}
          />
          <FilterToggle
            label="Favorites"
            checked={filters.favoritesOnly}
            onChange={() => toggleFilter("favoritesOnly")}
          />
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Load Collection</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Load collection targets into Explorer for selection. This does not
              modify Saved Targets.
            </p>
          </div>
          {loadedCollection && (
            <Badge tone="info">Loaded: {loadedCollection.name}</Badge>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            value={selectedCollectionId}
            onChange={(event) => setSelectedCollectionId(event.target.value)}
            disabled={!collectionsLoaded || collections.length === 0}
            className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 focus:ring-2 disabled:text-zinc-500"
            aria-label="Choose a collection to load"
          >
            <option value="">
              {collectionsLoaded
                ? collections.length > 0
                  ? "Select a collection"
                  : "No collections available"
                : "Loading collections..."}
            </option>
            {collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name} ({collection.itemCount} targets)
              </option>
            ))}
          </select>
          <Button
            variant="secondary"
            onClick={handleLoadCollection}
            disabled={!selectedCollectionId}
          >
            Load Collection
          </Button>
          {loadedCollection && (
            <Button variant="ghost" onClick={clearLoadedCollection}>
              Clear Loaded Collection
            </Button>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {hasSearched
                ? "Search Results"
                : loadedCollection
                  ? "Collection Targets"
                  : "Results"}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {hasSearched
                ? isSearching
                  ? `Searching for "${submittedQuery}"...`
                  : `Showing ${
                      searchSource === "reddit"
                        ? "live Reddit"
                        : searchSource === "mock"
                          ? "mock development"
                          : "search"
                    } results for "${submittedQuery}".`
                : loadedCollection
                  ? `Showing targets from "${loadedCollection.name}". Select items below.`
                  : "Run a search or load a collection to view targets."}
            </p>
          </div>
          {hasDisplayResults && (
            <Badge tone="info">{results.length} result(s)</Badge>
          )}
        </div>

        {searchError && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
          >
            {searchError}
          </div>
        )}

        <div className="mt-4">
          <SubredditResultList
            subreddits={results}
            selectedNames={selectedNames}
            savedTargetNames={savedNames}
            hasDisplayResults={hasDisplayResults}
            hasSearched={hasSearched}
            isSearching={isSearching}
            loadedCollectionName={loadedCollection?.name}
            onToggleSelect={toggleSelection}
            onToggleFavorite={handleToggleFavorite}
            onToggleTarget={handleToggleTarget}
          />
        </div>
      </section>

      <SavedTargetsPanel
        targets={savedTargets}
        isLoaded={targetsLoaded}
        onRemove={removeTarget}
        onClear={clearTargets}
        enableDragToSearch
      />

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Selected Subreddits</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Temporary selections for Explorer actions. Separate from Saved
              Targets and Collections.
            </p>
          </div>
          <Badge tone="success">{selectedNames.length} selected</Badge>
        </div>

        {selectedNames.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            Select one or more search or collection results to enable batch
            actions.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedNames.map((name) => (
              <Badge key={name} tone="success">
                r/{name}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            disabled={selectedNames.length === 0}
            onClick={() => setShowAddToCollection(true)}
          >
            Add to Collection
          </Button>
          <Button
            variant="secondary"
            disabled
            title="Available in Queue Builder (future sprint)"
          >
            Add to Queue
          </Button>
          <Button
            variant="ghost"
            disabled={selectedNames.length === 0}
            onClick={clearSelection}
          >
            Clear Selection
          </Button>
          <Link
            href="/batch-import"
            className="inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-orange-400 transition-colors hover:text-orange-300"
          >
            Open Batch Import
          </Link>
        </div>
      </section>

      {showAddToCollection && (
        <AddToCollectionDialog
          collections={collections}
          selectedCount={selectedNames.length}
          onClose={() => setShowAddToCollection(false)}
          onConfirm={handleAddToCollectionConfirm}
          onCreateAndConfirm={handleCreateCollectionAndAdd}
        />
      )}
    </div>
  );
}

function FilterToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="inline-flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-zinc-600 bg-zinc-950 text-orange-600 focus:ring-orange-500"
      />
      {label}
    </label>
  );
}
