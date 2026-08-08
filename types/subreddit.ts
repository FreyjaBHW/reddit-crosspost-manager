export interface Subreddit {
  name: string;
  displayName: string;
  title?: string;
  description?: string;
  subscribers?: number;
  activeUsers?: number;
  isNsfw: boolean;
  crosspostAllowed?: boolean;
  favorite: boolean;
  url: string;
  iconUrl?: string;
  createdAt?: string;
  lastActivityAt?: string;
  lastChecked?: string;
  cachedAt: string;
}
