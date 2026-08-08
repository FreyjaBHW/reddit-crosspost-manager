import type {
  SubredditSearchOptions,
  SubredditSearchResponse,
} from "./types";

interface ErrorResponse {
  error?: string;
}

export async function searchSubreddits(
  query: string,
  options: SubredditSearchOptions = {},
): Promise<SubredditSearchResponse> {
  const parameters = new URLSearchParams({ q: query });

  if (options.limit !== undefined) {
    parameters.set("limit", String(options.limit));
  }

  let response: Response;

  try {
    response = await fetch(
      `/api/reddit/subreddits/search?${parameters.toString()}`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Subreddit search is temporarily unavailable.");
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as ErrorResponse;
    throw new Error(payload.error ?? "Subreddit search is temporarily unavailable.");
  }

  return (await response.json()) as SubredditSearchResponse;
}
