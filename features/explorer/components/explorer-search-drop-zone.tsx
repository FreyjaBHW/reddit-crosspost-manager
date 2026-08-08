"use client";

import { useRef, useState } from "react";
import {
  SUBREDDIT_DRAG_DISPLAY_MIME,
  SUBREDDIT_DRAG_NAME_MIME,
} from "@/lib/subreddit-drag";

interface ExplorerSearchDropZoneProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function ExplorerSearchDropZone({
  query,
  onQueryChange,
}: ExplorerSearchDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dragDepthRef = useRef(0);

  function applyDropData(event: React.DragEvent) {
    const displayName =
      event.dataTransfer.getData(SUBREDDIT_DRAG_DISPLAY_MIME) ||
      event.dataTransfer.getData("text/plain");
    const subredditName = event.dataTransfer.getData(SUBREDDIT_DRAG_NAME_MIME);

    if (displayName) {
      onQueryChange(displayName);
      return;
    }

    if (subredditName) {
      onQueryChange(`r/${subredditName}`);
    }
  }

  function handleDragEnter(event: React.DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragOver(true);
  }

  function handleDragLeave(event: React.DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragOver(false);
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDrop(event: React.DragEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragOver(false);
    applyDropData(event);
  }

  const dropZoneClassName = `relative flex flex-1 flex-col gap-2 rounded-lg border px-3 py-2 transition-colors ${
    isDragOver ? "border-orange-500 bg-orange-500/10" : "border-transparent"
  }`;

  const inputClassName = `w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 placeholder:text-zinc-500 focus:ring-2 ${
    isDragOver ? "mt-5 border-orange-500" : "border-zinc-700"
  }`;

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={dropZoneClassName}
    >
      {isDragOver && (
        <p className="pointer-events-none absolute inset-x-3 top-2 text-xs font-medium text-orange-300">
          Drop subreddit here to search
        </p>
      )}

      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        placeholder="Search subreddits by name, title, or description"
        aria-label="Search subreddits by name, title, or description"
        className={inputClassName}
      />
    </div>
  );
}
