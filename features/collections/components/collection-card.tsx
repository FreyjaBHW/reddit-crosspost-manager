import type { Collection } from "@/types/collection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CollectionCardProps {
  collection: Collection;
  onOpen: (id: string) => void;
  onRename: (collection: Collection) => void;
  onDuplicate: (id: string) => void;
  onDelete: (collection: Collection) => void;
}

export function CollectionCard({
  collection,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}: CollectionCardProps) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {collection.color && (
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: collection.color }}
              />
            )}
            <h3 className="text-lg font-semibold text-white">{collection.name}</h3>
            {collection.icon && <Badge>{collection.icon}</Badge>}
          </div>

          {collection.description && (
            <p className="max-w-2xl text-sm leading-6 text-zinc-400">
              {collection.description}
            </p>
          )}

          <p className="text-sm text-zinc-500">
            {collection.itemCount} subreddit target
            {collection.itemCount === 1 ? "" : "s"}
          </p>
        </div>

        <Badge tone="info">{collection.itemCount}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => onOpen(collection.id)}>
          Open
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
    </article>
  );
}
