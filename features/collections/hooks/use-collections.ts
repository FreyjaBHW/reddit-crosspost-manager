"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Collection } from "@/types/collection";
import {
  getAllCollections,
  saveCollections,
  COLLECTIONS_UPDATED_EVENT,
} from "@/lib/collection-store";
import {
  createCollectionId,
  duplicateCollection,
  isCollectionNameBlank,
  normalizeCollectionName,
  syncItemCount,
} from "../lib/collection-utils";

export interface CollectionFormValues {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

function persistCollections(next: Collection[]): Collection[] {
  saveCollections(next);
  return next;
}

export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null,
  );
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(() => {
    setCollections(getAllCollections());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const initialRefreshId = window.setTimeout(refresh, 0);

    function handleUpdate() {
      refresh();
    }

    window.addEventListener(COLLECTIONS_UPDATED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.clearTimeout(initialRefreshId);
      window.removeEventListener(COLLECTIONS_UPDATED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refresh]);

  const activeCollection = useMemo(
    () =>
      collections.find((collection) => collection.id === activeCollectionId) ??
      null,
    [collections, activeCollectionId],
  );

  const validateCollectionName = useCallback(
    (name: string, excludeId?: string): string | null => {
      const normalized = normalizeCollectionName(name);

      if (isCollectionNameBlank(normalized)) {
        return "Collection name is required.";
      }

      const duplicate = collections.find(
        (collection) =>
          collection.id !== excludeId &&
          collection.name.toLowerCase() === normalized.toLowerCase(),
      );

      if (duplicate) {
        return "A collection with this name already exists.";
      }

      return null;
    },
    [collections],
  );

  const createCollection = useCallback(
    (
      values: CollectionFormValues,
    ): { error: string | null; collectionId: string | null } => {
      const error = validateCollectionName(values.name);
      if (error) {
        return { error, collectionId: null };
      }

      const now = new Date().toISOString();
      const normalizedName = normalizeCollectionName(values.name);

      const collection = syncItemCount({
        id: createCollectionId(),
        name: normalizedName,
        description: values.description?.trim() || undefined,
        subredditNames: [],
        itemCount: 0,
        color: values.color?.trim() || undefined,
        icon: values.icon?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
        duplicatedFromId: null,
      });

      setCollections((current) => persistCollections([...current, collection]));
      return { error: null, collectionId: collection.id };
    },
    [validateCollectionName],
  );

  const renameCollection = useCallback(
    (id: string, name: string): string | null => {
      const error = validateCollectionName(name, id);
      if (error) {
        return error;
      }

      const normalizedName = normalizeCollectionName(name);
      const now = new Date().toISOString();

      setCollections((current) =>
        persistCollections(
          current.map((collection) =>
            collection.id === id
              ? { ...collection, name: normalizedName, updatedAt: now }
              : collection,
          ),
        ),
      );

      return null;
    },
    [validateCollectionName],
  );

  const deleteCollection = useCallback((id: string) => {
    setCollections((current) =>
      persistCollections(current.filter((collection) => collection.id !== id)),
    );
    setActiveCollectionId((current) => (current === id ? null : current));
  }, []);

  const duplicateCollectionById = useCallback((id: string) => {
    setCollections((current) => {
      const source = current.find((collection) => collection.id === id);
      if (!source) {
        return current;
      }

      const copy = duplicateCollection(
        source,
        current.map((collection) => collection.name),
      );

      return persistCollections([...current, copy]);
    });
  }, []);

  const addSubredditTarget = useCallback(
    (collectionId: string, subredditName: string): string | null => {
      const normalized = subredditName.trim();
      if (!normalized) {
        return "Subreddit name is required.";
      }

      let duplicateError: string | null = null;

      setCollections((current) =>
        persistCollections(
          current.map((collection) => {
            if (collection.id !== collectionId) {
              return collection;
            }

            const exists = collection.subredditNames.some(
              (name) => name.toLowerCase() === normalized.toLowerCase(),
            );

            if (exists) {
              duplicateError = "This subreddit is already in the collection.";
              return collection;
            }

            const now = new Date().toISOString();
            return syncItemCount({
              ...collection,
              subredditNames: [...collection.subredditNames, normalized],
              updatedAt: now,
            });
          }),
        ),
      );

      return duplicateError;
    },
    [],
  );

  const removeSubredditTarget = useCallback(
    (collectionId: string, subredditName: string) => {
      setCollections((current) =>
        persistCollections(
          current.map((collection) => {
            if (collection.id !== collectionId) {
              return collection;
            }

            const now = new Date().toISOString();
            return syncItemCount({
              ...collection,
              subredditNames: collection.subredditNames.filter(
                (name) => name !== subredditName,
              ),
              updatedAt: now,
            });
          }),
        ),
      );
    },
    [],
  );

  const addSubredditTargetsToCollection = useCallback(
    (collectionId: string, subredditNames: string[]): number => {
      let addedCount = 0;

      setCollections((current) =>
        persistCollections(
          current.map((collection) => {
            if (collection.id !== collectionId) {
              return collection;
            }

            const existing = new Set(
              collection.subredditNames.map((name) => name.toLowerCase()),
            );
            const toAdd = subredditNames.filter((name) => {
              const key = name.trim().toLowerCase();
              if (!key || existing.has(key)) {
                return false;
              }
              existing.add(key);
              return true;
            });

            if (toAdd.length === 0) {
              return collection;
            }

            addedCount = toAdd.length;
            const now = new Date().toISOString();

            return syncItemCount({
              ...collection,
              subredditNames: [...collection.subredditNames, ...toAdd],
              updatedAt: now,
            });
          }),
        ),
      );

      return addedCount;
    },
    [],
  );

  return {
    collections,
    activeCollection,
    activeCollectionId,
    isLoaded,
    setActiveCollectionId,
    createCollection,
    renameCollection,
    deleteCollection,
    duplicateCollectionById,
    addSubredditTarget,
    addSubredditTargetsToCollection,
    removeSubredditTarget,
    validateCollectionName,
  };
}
