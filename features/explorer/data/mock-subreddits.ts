import type { Subreddit } from "@/types/subreddit";

/**
 * LOCAL MOCK DATA ONLY
 * These subreddits are fabricated for development and do not come from Reddit.
 */
export const MOCK_SUBREDDITS: Subreddit[] = [
  {
    name: "gaming",
    displayName: "r/gaming",
    title: "r/gaming",
    description: "A hub for discussion about video games and gaming culture.",
    subscribers: 38400000,
    activeUsers: 12500,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: true,
    url: "https://www.reddit.com/r/gaming/",
    lastActivityAt: "2026-08-08T10:00:00.000Z",
    lastChecked: "2026-08-08T09:00:00.000Z",
    cachedAt: "2026-08-08T09:30:00.000Z",
  },
  {
    name: "photography",
    displayName: "r/photography",
    title: "Photography",
    description: "Tips, gear, and inspiration for photographers.",
    subscribers: 5200000,
    activeUsers: 2100,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/photography/",
    lastActivityAt: "2026-08-08T08:45:00.000Z",
    lastChecked: "2026-08-08T08:00:00.000Z",
    cachedAt: "2026-08-08T08:30:00.000Z",
  },
  {
    name: "technology",
    displayName: "r/technology",
    title: "Technology",
    description: "Subreddit dedicated to the discussion of technology.",
    subscribers: 15600000,
    activeUsers: 8900,
    isNsfw: false,
    crosspostAllowed: false,
    favorite: false,
    url: "https://www.reddit.com/r/technology/",
    lastActivityAt: "2026-08-08T11:00:00.000Z",
    lastChecked: "2026-08-08T10:30:00.000Z",
    cachedAt: "2026-08-08T10:45:00.000Z",
  },
  {
    name: "cosplay",
    displayName: "r/cosplay",
    title: "Cosplay",
    description: "Showcase and discuss cosplay builds and events.",
    subscribers: 1800000,
    activeUsers: 640,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: true,
    url: "https://www.reddit.com/r/cosplay/",
    lastActivityAt: "2026-08-08T07:20:00.000Z",
    lastChecked: "2026-08-08T07:00:00.000Z",
    cachedAt: "2026-08-08T07:10:00.000Z",
  },
  {
    name: "AnimalsBeingDerps",
    displayName: "r/AnimalsBeingDerps",
    title: "Animals Being Derps",
    description: "Pictures and videos of animals being silly.",
    subscribers: 6200000,
    activeUsers: 3200,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/AnimalsBeingDerps/",
    lastActivityAt: "2026-08-08T06:15:00.000Z",
    lastChecked: "2026-08-08T06:00:00.000Z",
    cachedAt: "2026-08-08T06:05:00.000Z",
  },
  {
    name: "pcgaming",
    displayName: "r/pcgaming",
    title: "PC Gaming",
    description: "News and discussion about PC games and hardware.",
    subscribers: 3800000,
    activeUsers: 1800,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/pcgaming/",
    lastActivityAt: "2026-08-08T09:50:00.000Z",
    lastChecked: "2026-08-08T09:20:00.000Z",
    cachedAt: "2026-08-08T09:25:00.000Z",
  },
  {
    name: "art",
    displayName: "r/art",
    title: "Art",
    description: "Original artwork and creative discussion.",
    subscribers: 22000000,
    activeUsers: 4100,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/art/",
    lastActivityAt: "2026-08-08T05:40:00.000Z",
    lastChecked: "2026-08-08T05:00:00.000Z",
    cachedAt: "2026-08-08T05:10:00.000Z",
  },
  {
    name: "boardgames",
    displayName: "r/boardgames",
    title: "Board Games",
    description: "Board game news, recommendations, reviews, and discussion.",
    subscribers: 4800000,
    activeUsers: 1600,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/boardgames/",
    lastActivityAt: "2026-08-08T04:30:00.000Z",
    lastChecked: "2026-08-08T04:00:00.000Z",
    cachedAt: "2026-08-08T04:15:00.000Z",
  },
  {
    name: "NSFW",
    displayName: "r/NSFW",
    title: "NSFW",
    description: "Mock adult community used for development search testing.",
    subscribers: 120000,
    activeUsers: 90,
    isNsfw: true,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/NSFW/",
    lastActivityAt: "2026-08-08T04:00:00.000Z",
    lastChecked: "2026-08-08T03:30:00.000Z",
    cachedAt: "2026-08-08T03:45:00.000Z",
  },
  {
    name: "NSFW411",
    displayName: "r/NSFW411",
    title: "NSFW 411",
    description: "Mock adult community directory used for development testing.",
    subscribers: 54000,
    activeUsers: 45,
    isNsfw: true,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/NSFW411/",
    lastActivityAt: "2026-08-08T03:45:00.000Z",
    lastChecked: "2026-08-08T03:15:00.000Z",
    cachedAt: "2026-08-08T03:30:00.000Z",
  },
  {
    name: "DnD",
    displayName: "r/DnD",
    title: "Dungeons & Dragons",
    description: "Mock D&D community for development search testing.",
    subscribers: 2800000,
    activeUsers: 4200,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/DnD/",
    lastActivityAt: "2026-08-08T12:00:00.000Z",
    lastChecked: "2026-08-08T11:30:00.000Z",
    cachedAt: "2026-08-08T11:45:00.000Z",
  },
  {
    name: "dice",
    displayName: "r/dice",
    title: "Dice",
    description: "Mock dice and tabletop community for development search testing.",
    subscribers: 85000,
    activeUsers: 210,
    isNsfw: false,
    crosspostAllowed: true,
    favorite: false,
    url: "https://www.reddit.com/r/dice/",
    lastActivityAt: "2026-08-08T11:00:00.000Z",
    lastChecked: "2026-08-08T10:30:00.000Z",
    cachedAt: "2026-08-08T10:45:00.000Z",
  },
];

/**
 * Returns mock development search results filtered by keyword.
 * Does NOT return all mock subreddits for empty queries.
 * This is not a real Reddit search and is unrelated to Saved Targets.
 */
export function searchMockSubreddits(query: string): Subreddit[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return [];
  }

  return MOCK_SUBREDDITS.filter((subreddit) => {
    const haystack = [
      subreddit.name,
      subreddit.displayName,
      subreddit.title,
      subreddit.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
