import { searchSubredditsOnServer } from "@/services/reddit/subreddit-search-provider";

const MAX_QUERY_LENGTH = 100;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return Response.json(
      { error: "A subreddit search query is required." },
      { status: 400 },
    );
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return Response.json(
      { error: "The subreddit search query is too long." },
      { status: 400 },
    );
  }

  const limitParameter = searchParams.get("limit");
  const requestedLimit =
    limitParameter === null ? Number.NaN : Number(limitParameter);
  const limit = Number.isFinite(requestedLimit) ? requestedLimit : undefined;
  const result = await searchSubredditsOnServer(query, { limit });

  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
