"use client";

import { useState } from "react";
import type { Collection } from "@/types/collection";
import { Button } from "@/components/ui/button";
import { CollectionCard } from "./collection-card";
import { CollectionDetailView } from "./collection-detail-view";
import { CollectionFormDialog } from "./collection-form-dialog";
import { useCollections } from "../hooks/use-collections";

type DialogMode =
  | { type: "create" }
  | { type: "rename"; collection: Collection };

export function CollectionsPage() {
  const {
    collections,
    activeCollection,
    isLoaded,
    setActiveCollectionId,
    createCollection,
    renameCollection,
    deleteCollection,
    duplicateCollectionById,
    addSubredditTarget,
    removeSubredditTarget,
  } = useCollections();

  const [dialogMode, setDialogMode] = useState<DialogMode | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  function handleDelete(collection: Collection) {
    const confirmed = window.confirm(
      `Delete "${collection.name}"? This removes the collection only and does not delete subreddit records.`,
    );

    if (!confirmed) {
      return;
    }

    deleteCollection(collection.id);
  }

  function handleCreateSubmit(values: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }) {
    const { error } = createCollection(values);
    if (error) {
      setDialogError(error);
      return;
    }

    setDialogMode(null);
    setDialogError(null);
  }

  function handleRenameSubmit(values: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }) {
    if (dialogMode?.type !== "rename") {
      return;
    }

    const error = renameCollection(dialogMode.collection.id, values.name);
    if (error) {
      setDialogError(error);
      return;
    }

    setDialogMode(null);
    setDialogError(null);
  }

  if (activeCollection) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-orange-500">
            Collections
          </p>
          <h1 className="text-2xl font-semibold text-white">Collection Details</h1>
        </header>

        <CollectionDetailView
          collection={activeCollection}
          onBack={() => setActiveCollectionId(null)}
          onRename={(collection) => {
            setDialogError(null);
            setDialogMode({ type: "rename", collection });
          }}
          onDuplicate={duplicateCollectionById}
          onDelete={handleDelete}
          onAddTarget={(subredditName) =>
            addSubredditTarget(activeCollection.id, subredditName)
          }
          onRemoveTarget={(subredditName) =>
            removeSubredditTarget(activeCollection.id, subredditName)
          }
        />

        {dialogMode?.type === "rename" && (
          <CollectionFormDialog
            title="Rename Collection"
            submitLabel="Save Name"
            initialValues={{ name: dialogMode.collection.name }}
            error={dialogError}
            onClose={() => {
              setDialogMode(null);
              setDialogError(null);
            }}
            onSubmit={handleRenameSubmit}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-orange-500">
            Collections
          </p>
          <h1 className="text-2xl font-semibold text-white">Saved Collections</h1>
          <p className="max-w-3xl text-sm text-zinc-400">
            Organize reusable subreddit groups for future queue building. Data is
            persisted locally in your browser.
          </p>
        </div>
        <Button
          onClick={() => {
            setDialogError(null);
            setDialogMode({ type: "create" });
          }}
        >
          Create Collection
        </Button>
      </header>

      {!isLoaded ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
          <p className="text-sm text-zinc-400">Loading collections...</p>
        </div>
      ) : collections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center">
          <h2 className="text-lg font-medium text-white">No collections yet</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Create your first collection to start organizing subreddit targets.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {collections.map((collection) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              onOpen={setActiveCollectionId}
              onRename={(item) => {
                setDialogError(null);
                setDialogMode({ type: "rename", collection: item });
              }}
              onDuplicate={duplicateCollectionById}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {dialogMode?.type === "create" && (
        <CollectionFormDialog
          title="Create Collection"
          submitLabel="Create Collection"
          error={dialogError}
          onClose={() => {
            setDialogMode(null);
            setDialogError(null);
          }}
          onSubmit={handleCreateSubmit}
        />
      )}

      {dialogMode?.type === "rename" && (
        <CollectionFormDialog
          title="Rename Collection"
          submitLabel="Save Name"
          initialValues={{ name: dialogMode.collection.name }}
          error={dialogError}
          onClose={() => {
            setDialogMode(null);
            setDialogError(null);
          }}
          onSubmit={handleRenameSubmit}
        />
      )}
    </div>
  );
}
