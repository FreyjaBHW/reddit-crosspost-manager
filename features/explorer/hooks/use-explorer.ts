"use client";

import { useMemo, useRef, useState } from "react";
import type { Collection } from "@/types/collection";
import type { Subreddit } from "@/types/subreddit";
import { normalizeSubredditEntry } from "@/features/batch-import/lib/parse-subreddit-input";
import { searchSubreddits } from "@/services/reddit/search-subreddits";
import type { SubredditSearchSource } from "@/services/reddit/types";
import {
  applyExplorerFilters,
  type ExplorerFilters,
} from "../lib/explorer-filters";
import {
  collectionNamesToExplorerResults,
  searchResultsToExplorerResults,
} from "../lib/explorer-results";
import type { ExplorerResult, LoadedCollectionContext } from "../types/explorer-result";

const DEFAULT_FILTERS: ExplorerFilters = {
  crosspostAllowedOnly: false,
  includeNsfw: true,
  favoritesOnly: false,
};

function namesMatch(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

export function useExplorer(savedTargets: Subreddit[] = []) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [filters, setFilters] = useState<ExplorerFilters>(DEFAULT_FILTERS);
  const [searchResults, setSearchResults] = useState<ExplorerResult[]>([]);
  const [collectionResults, setCollectionResults] = useState<ExplorerResult[]>(
    [],
  );
  const [loadedCollection, setLoadedCollection] =
    useState<LoadedCollectionContext | null>(null);
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchSource, setSearchSource] =
    useState<SubredditSearchSource | null>(null);
  const searchRequestIdRef = useRef(0);

  const filteredSearchResults = useMemo(
    () => {
      const savedFavorites = new Map(
        savedTargets.map((target) => [
          target.name.toLowerCase(),
          target.favorite,
        ]),
      );
      const resultsWithSavedFavorites = searchResults.map((result) => {
        const savedFavorite = savedFavorites.get(result.name.toLowerCase());
        return savedFavorite === undefined
          ? result
          : { ...result, favorite: savedFavorite };
      });

      return applyExplorerFilters(resultsWithSavedFavorites, filters);
    },
    [searchResults, filters, savedTargets],
  );

  const results = useMemo(() => {
    if (hasSearched) {
      return filteredSearchResults;
    }

    if (loadedCollection) {
      return collectionResults;
    }

    return [];
  }, [
    hasSearched,
    filteredSearchResults,
    loadedCollection,
    collectionResults,
  ]);

  const hasDisplayResults = hasSearched || loadedCollection !== null;

  async function runSearch() {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      searchRequestIdRef.current += 1;
      setSubmittedQuery("");
      setSearchResults([]);
      setHasSearched(false);
      setSelectedNames([]);
      setIsSearching(false);
      setSearchError(null);
      setSearchSource(null);
      return;
    }

    const normalizedQuery =
      normalizeSubredditEntry(trimmedQuery) ?? trimmedQuery;
    const requestId = searchRequestIdRef.current + 1;
    searchRequestIdRef.current = requestId;

    setSubmittedQuery(trimmedQuery);
    setSearchResults([]);
    setHasSearched(true);
    setLoadedCollection(null);
    setCollectionResults([]);
    setSelectedNames([]);
    setIsSearching(true);
    setSearchError(null);
    setSearchSource(null);

    try {
      const response = await searchSubreddits(normalizedQuery, { limit: 25 });

      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults(
        searchResultsToExplorerResults(
          response.results,
          response.source === "reddit" ? "reddit-search" : "mock-search",
        ),
      );
      setSearchSource(response.source);
      setSearchError(response.warning ?? null);
    } catch {
      if (searchRequestIdRef.current !== requestId) {
        return;
      }

      setSearchResults([]);
      setSearchError("Subreddit search is temporarily unavailable.");
    } finally {
      if (searchRequestIdRef.current === requestId) {
        setIsSearching(false);
      }
    }
  }

  function loadCollection(collection: Collection) {
    searchRequestIdRef.current += 1;
    setLoadedCollection({ id: collection.id, name: collection.name });
    setCollectionResults(
      collectionNamesToExplorerResults(collection.subredditNames),
    );
    setHasSearched(false);
    setSubmittedQuery("");
    setSearchResults([]);
    setSelectedNames([]);
    setIsSearching(false);
    setSearchError(null);
    setSearchSource(null);
  }

  function clearLoadedCollection() {
    searchRequestIdRef.current += 1;
    setLoadedCollection(null);
    setCollectionResults([]);
    setSelectedNames([]);
    setIsSearching(false);
  }

  function toggleFilter<Key extends keyof ExplorerFilters>(key: Key) {
    setFilters((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  function toggleSelection(name: string) {
    setSelectedNames((current) => {
      const isSelected = current.some((entry) => namesMatch(entry, name));
      if (isSelected) {
        return current.filter((entry) => !namesMatch(entry, name));
      }
      return [...current, name];
    });
  }

  function isSelected(name: string): boolean {
    return selectedNames.some((entry) => namesMatch(entry, name));
  }

  function toggleFavorite(name: string) {
    const updateResults = (items: ExplorerResult[]) =>
      items.map((subreddit) =>
        namesMatch(subreddit.name, name)
          ? { ...subreddit, favorite: !subreddit.favorite }
          : subreddit,
      );

    if (hasSearched) {
      setSearchResults(updateResults);
    } else if (loadedCollection) {
      setCollectionResults(updateResults);
    }
  }

  function clearSelection() {
    setSelectedNames([]);
  }

  return {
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
    isSelected,
    toggleFavorite,
    clearSelection,
  };
}
