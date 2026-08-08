import type { Collection } from "@/types/collection";
import { INITIAL_COLLECTIONS } from "@/features/collections/data/initial-collections";
import { syncItemCount } from "@/features/collections/lib/collection-utils";

export const COLLECTIONS_STORAGE_KEY = "rcm:v1:collections";
export const COLLECTIONS_UPDATED_EVENT = "rcm:collections-updated";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isValidCollection(value: unknown): value is Collection {
  if (!value || typeof value !== "object") {
    return false;
  }

  const collection = value as Collection;

  return (
    typeof collection.id === "string" &&
    typeof collection.name === "string" &&
    Array.isArray(collection.subredditNames) &&
    typeof collection.itemCount === "number" &&
    typeof collection.createdAt === "string" &&
    typeof collection.updatedAt === "string" &&
    (collection.duplicatedFromId === null ||
      typeof collection.duplicatedFromId === "string")
  );
}

function normalizeCollection(collection: Collection): Collection {
  return syncItemCount({
    id: collection.id,
    name: collection.name,
    description: collection.description,
    subredditNames: collection.subredditNames.filter(
      (name) => typeof name === "string" && name.trim().length > 0,
    ),
    itemCount: collection.itemCount,
    color: collection.color,
    icon: collection.icon,
    createdAt: collection.createdAt,
    updatedAt: collection.updatedAt,
    duplicatedFromId: collection.duplicatedFromId ?? null,
  });
}

function parseStoredCollections(raw: unknown): Collection[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(isValidCollection)
    .map((collection) => normalizeCollection(collection));
}

function readStoredCollections(): Collection[] | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(COLLECTIONS_STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    return parseStoredCollections(JSON.parse(raw));
  } catch {
    return [];
  }
}

function writeStoredCollections(collections: Collection[]): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(
    COLLECTIONS_STORAGE_KEY,
    JSON.stringify(collections.map(normalizeCollection)),
  );
  window.dispatchEvent(new Event(COLLECTIONS_UPDATED_EVENT));
}

export function getAllCollections(): Collection[] {
  const stored = readStoredCollections();

  if (stored === null) {
    const seeded = INITIAL_COLLECTIONS.map(normalizeCollection);
    writeStoredCollections(seeded);
    return seeded;
  }

  return stored;
}

export function saveCollections(collections: Collection[]): void {
  writeStoredCollections(collections);
}

export function clearCollections(): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(COLLECTIONS_STORAGE_KEY);
  window.dispatchEvent(new Event(COLLECTIONS_UPDATED_EVENT));
}
