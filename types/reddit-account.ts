export type RedditAccountStatus =
  | "active"
  | "expired"
  | "revoked"
  | "disconnected";

export interface RedditAccount {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  karma?: number;
  status: RedditAccountStatus;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}
