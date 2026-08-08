"use client";

import { useCallback, useEffect, useState } from "react";
import type { Subreddit } from "@/types/subreddit";
import {
  addSubredditTarget as storeAddSubredditTarget,
  addSubredditTargets as storeAddSubredditTargets,
  clearSubredditTargets as storeClearSubredditTargets,
  getAllSavedSubredditTargets,
  hasSubredditTarget as storeHasSubredditTarget,
  removeSubredditTarget as storeRemoveSubredditTarget,
  updateSubredditTarget as storeUpdateSubredditTarget,
  SUBREDDIT_TARGETS_UPDATED_EVENT,
} from "@/lib/subreddit-target-store";

export function useSubredditTargets() {
  const [targets, setTargets] = useState<Subreddit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(() => {
    setTargets(getAllSavedSubredditTargets());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const initialRefreshId = window.setTimeout(refresh, 0);

    function handleUpdate() {
      refresh();
    }

    window.addEventListener(SUBREDDIT_TARGETS_UPDATED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.clearTimeout(initialRefreshId);
      window.removeEventListener(SUBREDDIT_TARGETS_UPDATED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refresh]);

  const addTarget = useCallback((input: Subreddit | string) => {
    const result = storeAddSubredditTarget(input);
    refresh();
    return result;
  }, [refresh]);

  const addTargets = useCallback((inputs: (Subreddit | string)[]) => {
    const added = storeAddSubredditTargets(inputs);
    refresh();
    return added;
  }, [refresh]);

  const removeTarget = useCallback((name: string) => {
    storeRemoveSubredditTarget(name);
    refresh();
  }, [refresh]);

  const updateTarget = useCallback((name: string, updates: Partial<Subreddit>) => {
    const updated = storeUpdateSubredditTarget(name, updates);
    refresh();
    return updated;
  }, [refresh]);

  const hasTarget = useCallback((name: string) => {
    return storeHasSubredditTarget(name);
  }, []);

  const clearTargets = useCallback(() => {
    storeClearSubredditTargets();
    refresh();
  }, [refresh]);

  const savedTargetNames = useCallback(() => {
    return new Set(targets.map((target) => target.name.toLowerCase()));
  }, [targets]);

  return {
    targets,
    isLoaded,
    addTarget,
    addTargets,
    removeTarget,
    updateTarget,
    hasTarget,
    clearTargets,
    savedTargetNames,
    refresh,
  };
}
