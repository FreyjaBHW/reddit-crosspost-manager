"use client";

import { useState } from "react";
import type { Collection } from "@/types/collection";
import { Button } from "@/components/ui/button";

interface AddToCollectionDialogProps {
  collections: Collection[];
  selectedCount: number;
  onClose: () => void;
  onConfirm: (collectionId: string) => void;
  onCreateAndConfirm: (name: string) => string | null;
}

export function AddToCollectionDialog({
  collections,
  selectedCount,
  onClose,
  onConfirm,
  onCreateAndConfirm,
}: AddToCollectionDialogProps) {
  const [newCollectionName, setNewCollectionName] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  function handleCreateSubmit(event: React.FormEvent) {
    event.preventDefault();
    const error = onCreateAndConfirm(newCollectionName);
    if (error) {
      setCreateError(error);
      return;
    }

    setCreateError(null);
    setNewCollectionName("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-collection-title"
        className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-to-collection-title" className="text-lg font-semibold text-white">
              Add to Collection
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Add {selectedCount} selected subreddit
              {selectedCount === 1 ? "" : "s"} to an existing collection or create
              a new one. Duplicates are skipped automatically.
            </p>
          </div>
          <Button variant="ghost" onClick={onClose} aria-label="Close dialog">
            Close
          </Button>
        </div>

        <form onSubmit={handleCreateSubmit} className="mt-6 space-y-3">
          <label className="block text-sm font-medium text-zinc-200">
            Create new collection
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newCollectionName}
              onChange={(event) => {
                setNewCollectionName(event.target.value);
                setCreateError(null);
              }}
              placeholder="Collection name"
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 placeholder:text-zinc-500 focus:ring-2"
            />
            <Button type="submit" variant="secondary" disabled={!newCollectionName.trim()}>
              Create & Add
            </Button>
          </div>
          {createError && (
            <p className="text-sm text-red-400">{createError}</p>
          )}
        </form>

        {collections.length === 0 ? (
          <p className="mt-6 text-sm text-zinc-500">
            No existing collections yet. Create one above or on the Collections
            page.
          </p>
        ) : (
          <>
            <p className="mt-6 text-sm font-medium text-zinc-300">
              Or choose an existing collection
            </p>
            <ul className="mt-3 space-y-2">
              {collections.map((collection) => (
                <li key={collection.id}>
                  <button
                    type="button"
                    onClick={() => onConfirm(collection.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                  >
                    <span className="font-medium text-zinc-100">{collection.name}</span>
                    <span className="text-sm text-zinc-500">
                      {collection.itemCount} target
                      {collection.itemCount === 1 ? "" : "s"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
