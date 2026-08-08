"use client";

import type { Subreddit } from "@/types/subreddit";
import {
  SUBREDDIT_DRAG_DISPLAY_MIME,
  SUBREDDIT_DRAG_NAME_MIME,
} from "@/lib/subreddit-drag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SavedTargetsPanelProps {
  targets: Subreddit[];
  isLoaded?: boolean;
  onRemove?: (name: string) => void;
  onClear?: () => void;
  emptyMessage?: string;
  showActions?: boolean;
  enableDragToSearch?: boolean;
}

export function SavedTargetsPanel({
  targets,
  isLoaded = true,
  onRemove,
  onClear,
  emptyMessage = "No saved subreddit targets yet. Import or add targets from Explorer or Batch Import.",
  showActions = true,
  enableDragToSearch = false,
}: SavedTargetsPanelProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Saved Targets</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Persisted locally in your browser and shared across Batch Import,
            Explorer, and Collections.
          </p>
        </div>
        <Badge tone="info">{targets.length} saved</Badge>
      </div>

      {!isLoaded ? (
        <p className="mt-4 text-sm text-zinc-500">Loading saved targets...</p>
      ) : targets.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">{emptyMessage}</p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {targets.map((target) => (
            <li
              key={target.name}
              className="flex items-start gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
            >
              {enableDragToSearch && (
                <div
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.clearData();
                    event.dataTransfer.setData("text/plain", target.displayName);
                    event.dataTransfer.setData(
                      SUBREDDIT_DRAG_DISPLAY_MIME,
                      target.displayName,
                    );
                    event.dataTransfer.setData(
                      SUBREDDIT_DRAG_NAME_MIME,
                      target.name,
                    );
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Drag ${target.displayName} to search`}
                  className="mt-0.5 shrink-0 cursor-grab rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300 active:cursor-grabbing"
                >
                  <DragHandleIcon />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="font-medium text-zinc-100">{target.displayName}</p>
                <p className="truncate text-zinc-500">{target.url}</p>
              </div>

              {showActions && onRemove && (
                <Button variant="ghost" onClick={() => onRemove(target.name)}>
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {showActions && onClear && targets.length > 0 && (
        <div className="mt-4">
          <Button variant="ghost" onClick={onClear}>
            Clear Saved Targets
          </Button>
        </div>
      )}
    </section>
  );
}

function DragHandleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
      <circle cx="5" cy="4" r="1.25" />
      <circle cx="11" cy="4" r="1.25" />
      <circle cx="5" cy="8" r="1.25" />
      <circle cx="11" cy="8" r="1.25" />
      <circle cx="5" cy="12" r="1.25" />
      <circle cx="11" cy="12" r="1.25" />
    </svg>
  );
}
