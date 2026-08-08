export type QueueStatus =
  | "draft"
  | "waiting"
  | "running"
  | "paused"
  | "completed"
  | "cancelled"
  | "failed";

export type QueueItemStatus =
  | "waiting"
  | "running"
  | "completed"
  | "skipped"
  | "failed";

export interface QueueSettings {
  minDelay: number;
  maxDelay: number;
  randomizeDelay: boolean;
}

export interface Queue {
  id: string;
  sourcePostUrl: string;
  sourcePostId: string;
  sourceSubreddit: string;
  sourcePostTitle: string;
  sourcePostAuthor?: string;
  status: QueueStatus;
  settings: QueueSettings;
  retryFailed: boolean;
  maxRetries: number;
  priority: number;
  scheduledStart: string | null;
  itemCount: number;
  completedCount: number;
  failedCount: number;
  skippedCount: number;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt: string | null;
  accountId: string | null;
}

export interface QueueItem {
  id: string;
  queueId: string;
  subredditName: string;
  order: number;
  status: QueueItemStatus;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  resultPostUrl?: string;
  resultPostId?: string;
  errorMessage: string | null;
  skipReason: string | null;
  delayUsed?: number;
  attemptCount: number;
  executionTime?: number;
}
