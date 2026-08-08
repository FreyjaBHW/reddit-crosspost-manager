"use client";

import { useState } from "react";
import { SavedTargetsPanel } from "@/components/saved-targets-panel";
import { useSubredditTargets } from "@/hooks/use-subreddit-targets";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  parseSubredditInput,
  type BatchImportParseResult,
} from "../lib/parse-subreddit-input";

export function BatchImportPanel() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<BatchImportParseResult | null>(null);
  const [lastImportedCount, setLastImportedCount] = useState(0);
  const {
    targets: savedTargets,
    isLoaded,
    addTargets,
    removeTarget,
    clearTargets,
  } = useSubredditTargets();

  function handleParse() {
    setResult(parseSubredditInput(input));
    setLastImportedCount(0);
  }

  function handleImportValid() {
    if (!result || result.validCount === 0) {
      return;
    }

    const added = addTargets(result.valid);
    setLastImportedCount(added.length);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-orange-500">
          Batch Import
        </p>
        <h1 className="text-2xl font-semibold text-white">Import Subreddits</h1>
        <p className="max-w-3xl text-sm text-zinc-400">
          Paste subreddit names or Reddit URLs separated by commas or new lines.
          Entries are normalized to names without the <code className="text-zinc-300">r/</code>{" "}
          prefix.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <label htmlFor="batch-import-input" className="text-sm font-medium text-zinc-200">
          Input
        </label>
        <textarea
          id="batch-import-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={`r/gaming\ngaming\nhttps://www.reddit.com/r/photography/\nhttps://reddit.com/r/example/`}
          rows={8}
          className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-orange-500 placeholder:text-zinc-500 focus:ring-2"
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={handleParse}>Parse Entries</Button>
          <Button
            variant="secondary"
            onClick={handleImportValid}
            disabled={!result || result.validCount === 0}
          >
            Import Valid Subreddits
          </Button>
        </div>
      </section>

      {result && (
        <section className="grid gap-4 md:grid-cols-3">
          <SummaryCard label="Valid" value={result.validCount} tone="success" />
          <SummaryCard label="Duplicates" value={result.duplicateCount} tone="warning" />
          <SummaryCard label="Invalid" value={result.invalidCount} tone="danger" />
        </section>
      )}

      {result && (
        <section className="grid gap-4 lg:grid-cols-2">
          <ResultPanel title="Parsed Entries" count={result.parsed.length}>
            {result.parsed.length === 0 ? (
              <EmptyMessage message="No entries were found in the input." />
            ) : (
              <ul className="space-y-2">
                {result.parsed.map((entry, index) => (
                  <li
                    key={`${entry.raw}-${index}`}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-zinc-100">{entry.raw}</span>
                      <Badge tone={statusTone(entry.status)}>{entry.status}</Badge>
                    </div>
                    <p className="mt-1 text-zinc-400">
                      Normalized: {entry.normalized ?? "—"}
                    </p>
                    {entry.reason && (
                      <p className="mt-1 text-xs text-zinc-500">{entry.reason}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </ResultPanel>

          <div className="space-y-4">
            <ResultPanel title="Valid Entries" count={result.validCount}>
              {result.valid.length === 0 ? (
                <EmptyMessage message="No valid subreddit names were detected." />
              ) : (
                <TagList items={result.valid} tone="success" />
              )}
            </ResultPanel>

            <ResultPanel title="Duplicate Entries" count={result.duplicateCount}>
              {result.duplicates.length === 0 ? (
                <EmptyMessage message="No duplicate entries were detected." />
              ) : (
                <ul className="space-y-2">
                  {result.duplicates.map((entry, index) => (
                    <li
                      key={`${entry.raw}-${index}`}
                      className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300"
                    >
                      {entry.raw}
                      {entry.normalized ? ` → ${entry.normalized}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </ResultPanel>

            <ResultPanel title="Invalid Entries" count={result.invalidCount}>
              {result.invalid.length === 0 ? (
                <EmptyMessage message="No invalid entries were detected." />
              ) : (
                <ul className="space-y-2">
                  {result.invalid.map((entry, index) => (
                    <li
                      key={`${entry.raw}-${index}`}
                      className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    >
                      <p className="font-medium text-zinc-100">{entry.raw}</p>
                      {entry.reason && (
                        <p className="mt-1 text-xs text-red-400">{entry.reason}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </ResultPanel>
          </div>
        </section>
      )}

      {lastImportedCount > 0 && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          Added {lastImportedCount} new target
          {lastImportedCount === 1 ? "" : "s"} to Saved Targets. They will remain
          available on Explorer and Collections after navigation or refresh.
        </div>
      )}

      <SavedTargetsPanel
        targets={savedTargets}
        isLoaded={isLoaded}
        onRemove={removeTarget}
        onClear={clearTargets}
        emptyMessage="Import valid subreddit names to add them to Saved Targets."
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "success" | "warning" | "danger";
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
      <div className="mt-3">
        <Badge tone={tone}>{label}</Badge>
      </div>
    </div>
  );
}

function ResultPanel({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <Badge>{count}</Badge>
      </div>
      {children}
    </section>
  );
}

function TagList({ items, tone }: { items: string[]; tone: "success" }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge key={item} tone={tone}>
          r/{item}
        </Badge>
      ))}
    </div>
  );
}

function EmptyMessage({ message }: { message: string }) {
  return <p className="text-sm text-zinc-500">{message}</p>;
}

function statusTone(status: "valid" | "duplicate" | "invalid") {
  switch (status) {
    case "valid":
      return "success";
    case "duplicate":
      return "warning";
    case "invalid":
      return "danger";
  }
}
