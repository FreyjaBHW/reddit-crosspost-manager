import "server-only";

import type { Subreddit } from "@/types/subreddit";
import type { SubredditSearchOptions } from "./types";

const TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const API_BASE_URL = "https://oauth.reddit.com";
const REQUEST_TIMEOUT_MS = 10_000;
const TOKEN_EXPIRY_BUFFER_MS = 60_000;

type RedditApiErrorCode =
  | "missing_credentials"
  | "authentication"
  | "rate_limit"
  | "network"
  | "api";

export class RedditApiError extends Error {
  constructor(
    public readonly code: RedditApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "RedditApiError";
  }
}

interface RedditConfig {
  clientId: string;
  clientSecret: string;
  userAgent: string;
}

interface CachedToken {
  value: string;
  expiresAt: number;
}

interface RedditTokenResponse {
  access_token?: unknown;
  expires_in?: unknown;
}

interface RedditListingResponse {
  data?: {
    children?: Array<{
      data?: Record<string, unknown>;
    }>;
  };
}

let cachedToken: CachedToken | null = null;

function getRedditConfig(): RedditConfig {
  const clientId = process.env.REDDIT_CLIENT_ID?.trim();
  const clientSecret = process.env.REDDIT_CLIENT_SECRET?.trim();
  const userAgent = process.env.REDDIT_USER_AGENT?.trim();

  if (!clientId || !clientSecret || !userAgent) {
    throw new RedditApiError(
      "missing_credentials",
      "Reddit API credentials are not configured.",
    );
  }

  return { clientId, clientSecret, userAgent };
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asOptionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function mapRedditSubreddit(data: Record<string, unknown>): Subreddit | null {
  const name = asOptionalString(data.display_name);
  if (!name) {
    return null;
  }

  return {
    name,
    displayName:
      asOptionalString(data.display_name_prefixed) ?? `r/${name}`,
    title: asOptionalString(data.title),
    description: asOptionalString(data.public_description),
    subscribers: asOptionalNumber(data.subscribers),
    activeUsers: asOptionalNumber(data.accounts_active),
    isNsfw: data.over18 === true,
    // Subreddit search does not reliably establish crosspost permission.
    crosspostAllowed: undefined,
    favorite: false,
    url: `https://www.reddit.com/r/${encodeURIComponent(name)}/`,
    cachedAt: new Date().toISOString(),
  };
}

async function requestAccessToken(config: RedditConfig): Promise<string> {
  if (
    cachedToken &&
    cachedToken.expiresAt - TOKEN_EXPIRY_BUFFER_MS > Date.now()
  ) {
    return cachedToken.value;
  }

  let response: Response;

  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${Buffer.from(
          `${config.clientId}:${config.clientSecret}`,
        ).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": config.userAgent,
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new RedditApiError(
      "network",
      "Could not connect to Reddit authentication.",
    );
  }

  if (!response.ok) {
    throw new RedditApiError(
      "authentication",
      "Reddit authentication failed.",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | RedditTokenResponse
    | null;
  const accessToken = asOptionalString(payload?.access_token);
  const expiresIn = asOptionalNumber(payload?.expires_in);

  if (!accessToken || !expiresIn) {
    throw new RedditApiError(
      "authentication",
      "Reddit returned an invalid authentication response.",
    );
  }

  cachedToken = {
    value: accessToken,
    expiresAt: Date.now() + expiresIn * 1000,
  };

  return accessToken;
}

async function requestSubredditListing(
  query: string,
  limit: number,
  config: RedditConfig,
  allowTokenRetry: boolean,
): Promise<Response> {
  const accessToken = await requestAccessToken(config);
  const parameters = new URLSearchParams({
    q: query,
    limit: String(limit),
    raw_json: "1",
  });

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/subreddits/search?${parameters.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": config.userAgent,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch {
    throw new RedditApiError("network", "Could not connect to Reddit.");
  }

  if (response.status === 401 && allowTokenRetry) {
    cachedToken = null;
    return requestSubredditListing(query, limit, config, false);
  }

  return response;
}

export async function searchRedditSubreddits(
  query: string,
  options: SubredditSearchOptions = {},
): Promise<Subreddit[]> {
  const config = getRedditConfig();
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 50);
  const response = await requestSubredditListing(query, limit, config, true);

  if (response.status === 401 || response.status === 403) {
    throw new RedditApiError(
      "authentication",
      "Reddit rejected the API credentials.",
    );
  }

  if (response.status === 429) {
    throw new RedditApiError(
      "rate_limit",
      "Reddit search is temporarily rate limited.",
    );
  }

  if (!response.ok) {
    throw new RedditApiError(
      "api",
      "Reddit search returned an unexpected response.",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | RedditListingResponse
    | null;
  const children = payload?.data?.children;

  if (!Array.isArray(children)) {
    throw new RedditApiError(
      "api",
      "Reddit search returned an invalid response.",
    );
  }

  return children
    .map((child) =>
      child?.data && typeof child.data === "object"
        ? mapRedditSubreddit(child.data)
        : null,
    )
    .filter((subreddit): subreddit is Subreddit => subreddit !== null);
}
