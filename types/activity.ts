export type ActivityLogStatus =
  | "waiting"
  | "running"
  | "completed"
  | "skipped"
  | "failed";

export type ActivityLogEventType =
  | "queue_created"
  | "queue_started"
  | "queue_paused"
  | "queue_resumed"
  | "queue_cancelled"
  | "queue_completed"
  | "item_started"
  | "item_completed"
  | "item_skipped"
  | "item_failed";

export interface ActivityLogMetadata {
  resultPostUrl?: string | null;
  delayUsed?: number;
}

export interface ActivityLog {
  id: string;
  queueId: string;
  queueItemId: string | null;
  status: ActivityLogStatus;
  eventType: ActivityLogEventType;
  message: string;
  subredditName?: string;
  sourcePostTitle?: string;
  sourcePostUrl?: string;
  errorMessage?: string;
  metadata?: ActivityLogMetadata;
  occurredAt: string;
}
