# Data Model

Planning document for the Reddit Crosspost Manager domain models. Defines the core entities, their fields, types, and relationships. No implementation code.

Aligned with [PROJECT.md](./PROJECT.md).

---

## Entity Relationship Overview

```
Settings (singleton per user/session)

RedditAccount ──< Queue (optional accountId; reserved for future multi-account)

Collection ──< Subreddit (many-to-many via subreddit names)

Queue ──< QueueItem >── Subreddit
  │
  └──< ActivityLog (history entries reference queue and/or queue items)
```

| Entity        | Relates To                                           |
| ------------- | ---------------------------------------------------- |
| Subreddit     | Referenced by Collection, QueueItem, ActivityLog   |
| Queue         | Has many QueueItems; referenced by ActivityLog; optional RedditAccount via `accountId` |
| QueueItem     | Belongs to Queue; references Subreddit               |
| Collection    | Contains many Subreddits (by name)                   |
| ActivityLog   | References Queue and optionally QueueItem            |
| Settings      | Standalone application preferences                   |
| RedditAccount | Referenced by Queue via `accountId` (future)         |

---

## Subreddit

### Purpose

Represents a Reddit community. Used in the Explorer for search and discovery, in Collections as reusable group members, and in QueueItems as crosspost destinations. Subreddit data may be cached from the Reddit API and refreshed on demand.

### Fields

| Field              | Data Type        | Required | Description                                              |
| ------------------ | ---------------- | -------- | -------------------------------------------------------- |
| `name`             | `string`         | Yes      | Subreddit name without `r/` prefix (e.g. `"gaming"`)     |
| `displayName`      | `string`         | Yes      | Display name (e.g. `"r/gaming"`)                         |
| `title`            | `string`         | No       | Short community title from Reddit                        |
| `description`      | `string`         | No       | Public subreddit description                             |
| `subscribers`      | `number`         | No       | Subscriber count                                         |
| `activeUsers`      | `number`         | No       | Approximate active user count (when available)           |
| `isNsfw`           | `boolean`        | Yes      | Whether the subreddit is marked NSFW                     |
| `crosspostAllowed` | `boolean`        | No       | Whether the subreddit currently allows crossposts        |
| `favorite`         | `boolean`        | Yes      | Whether the user marked this subreddit as a favorite     |
| `url`              | `string`         | Yes      | Canonical Reddit URL                                     |
| `iconUrl`          | `string`         | No       | Community icon URL                                       |
| `createdAt`        | `string` (ISO 8601) | No    | When the subreddit was created on Reddit                 |
| `lastActivityAt`   | `string` (ISO 8601) | No    | Last observed activity timestamp (for sorting/filtering) |
| `lastChecked`      | `string` (ISO 8601) | No    | The last time subreddit metadata was validated           |
| `cachedAt`         | `string` (ISO 8601) | Yes   | When this record was last fetched or updated locally     |

### Example JSON

```json
{
  "name": "gaming",
  "displayName": "r/gaming",
  "title": "r/gaming",
  "description": "A hub for discussion about video games.",
  "subscribers": 38400000,
  "activeUsers": 12500,
  "isNsfw": false,
  "crosspostAllowed": true,
  "favorite": false,
  "url": "https://www.reddit.com/r/gaming/",
  "iconUrl": "https://styles.redditmedia.com/t5_2qh03/styles/communityIcon_xxx.png",
  "createdAt": "2008-01-25T00:00:00.000Z",
  "lastActivityAt": "2026-08-07T18:30:00.000Z",
  "lastChecked": "2026-08-08T01:00:00.000Z",
  "cachedAt": "2026-08-08T02:00:00.000Z"
}
```

### Relationships

- **Collection** — A Collection stores an ordered list of Subreddit `name` values. Subreddits are not owned by a Collection; the same Subreddit can appear in multiple Collections.
- **QueueItem** — Each QueueItem targets one Subreddit by `name`.
- **ActivityLog** — ActivityLog records may include a `subredditName` for display in execution history.

---

## Queue

### Purpose

Represents a crosspost job: one source Reddit post distributed to many target subreddits, executed one at a time. Tracks overall job status, timing configuration, and aggregate progress. Supports pause, resume, and cancel operations.

### Fields

| Field               | Data Type        | Required | Description                                                       |
| ------------------- | ---------------- | -------- | ----------------------------------------------------------------- |
| `id`                | `string` (UUID)  | Yes      | Unique queue identifier                                           |
| `sourcePostUrl`     | `string`         | Yes      | Full URL of the source Reddit post                                |
| `sourcePostId`      | `string`         | Yes      | Reddit post ID (e.g. `"abc123"`)                                  |
| `sourceSubreddit`   | `string`         | Yes      | Source subreddit name without `r/` prefix                         |
| `sourcePostTitle`   | `string`         | Yes      | Title of the source post (cached for display)                     |
| `sourcePostAuthor`  | `string`         | No       | Author username of the source post                                |
| `status`            | `string` (enum)  | Yes      | `"draft"` \| `"waiting"` \| `"running"` \| `"paused"` \| `"completed"` \| `"cancelled"` \| `"failed"` |
| `settings`          | `object`         | Yes      | Timing and execution settings (see nested fields below)           |
| `settings.minDelay` | `number`         | Yes      | Minimum delay between items, in seconds                           |
| `settings.maxDelay` | `number`         | Yes      | Maximum delay between items, in seconds                           |
| `settings.randomizeDelay` | `boolean`  | Yes      | Whether delay is randomized between min and max                   |
| `retryFailed`       | `boolean`        | Yes      | Automatically retry failed QueueItems                             |
| `maxRetries`        | `number`         | Yes      | Maximum retry attempts                                            |
| `priority`          | `number`         | Yes      | Queue priority                                                    |
| `scheduledStart`    | `string` (ISO 8601) \| `null` | No | Optional scheduled start time                          |
| `itemCount`         | `number`         | Yes      | Total number of QueueItems                                        |
| `completedCount`    | `number`         | Yes      | Items with status `"completed"`                                   |
| `failedCount`       | `number`         | Yes      | Items with status `"failed"`                                      |
| `skippedCount`      | `number`         | Yes      | Items with status `"skipped"`                                     |
| `createdAt`         | `string` (ISO 8601) | Yes   | When the queue was created                                        |
| `updatedAt`         | `string` (ISO 8601) | Yes   | When the queue was last modified                                  |
| `startedAt`         | `string` (ISO 8601) | No    | When execution began                                              |
| `completedAt`       | `string` (ISO 8601) | No    | When execution finished (completed, cancelled, or failed)         |
| `accountId`         | `string`         | No       | Associated Reddit account (reserved for future multi-account support) |

### Example JSON

```json
{
  "id": "q_8f3a2b1c-4d5e-6f7a-8b9c-0d1e2f3a4b5c",
  "sourcePostUrl": "https://www.reddit.com/r/technology/comments/abc123/my-post-title/",
  "sourcePostId": "abc123",
  "sourceSubreddit": "technology",
  "sourcePostTitle": "My Post Title",
  "sourcePostAuthor": "example_user",
  "status": "running",
  "settings": {
    "minDelay": 60,
    "maxDelay": 180,
    "randomizeDelay": true
  },
  "retryFailed": true,
  "maxRetries": 3,
  "priority": 1,
  "scheduledStart": null,
  "itemCount": 12,
  "completedCount": 4,
  "failedCount": 0,
  "skippedCount": 1,
  "createdAt": "2026-08-08T01:00:00.000Z",
  "updatedAt": "2026-08-08T01:45:00.000Z",
  "startedAt": "2026-08-08T01:10:00.000Z",
  "completedAt": null,
  "accountId": null
}
```

### Relationships

- **QueueItem** — A Queue has many QueueItems (one per target subreddit). Deleting a Queue removes or archives its QueueItems.
- **ActivityLog** — Queue lifecycle events (started, paused, resumed, cancelled, completed) generate ActivityLog records referencing this Queue.
- **Settings** — Default delay values from Settings may pre-populate a new Queue's `settings` object.
- **RedditAccount** — Optional reference via `accountId`. Reserved for future multi-account support; Version 1 may use a single account or leave this null.

---

## QueueItem

### Purpose

Represents a single crosspost target within a Queue. Each item corresponds to one subreddit and is executed sequentially. Tracks per-item status, timing, and outcome (success URL, failure reason, or skip reason).

### Fields

| Field            | Data Type        | Required | Description                                                        |
| ---------------- | ---------------- | -------- | ------------------------------------------------------------------ |
| `id`             | `string` (UUID)  | Yes      | Unique queue item identifier                                       |
| `queueId`        | `string` (UUID)  | Yes      | Parent Queue ID                                                    |
| `subredditName`  | `string`         | Yes      | Target subreddit name without `r/` prefix                          |
| `order`          | `number`         | Yes      | Execution order within the queue (0-based or 1-based, consistent app-wide) |
| `status`         | `string` (enum)  | Yes      | `"waiting"` \| `"running"` \| `"completed"` \| `"skipped"` \| `"failed"` |
| `scheduledAt`    | `string` (ISO 8601) | No    | Planned execution time (if pre-scheduled)                          |
| `startedAt`      | `string` (ISO 8601) | No    | When execution of this item began                                |
| `completedAt`    | `string` (ISO 8601) | No    | When this item reached a terminal status                           |
| `resultPostUrl`  | `string`         | No       | URL of the created crosspost on success                            |
| `resultPostId`   | `string`         | No       | Reddit ID of the created crosspost                                 |
| `errorMessage`   | `string`         | No       | Error details when status is `"failed"`                            |
| `skipReason`     | `string`         | No       | Reason when status is `"skipped"` (e.g. user skipped, duplicate)   |
| `delayUsed`      | `number`         | No       | Actual delay in seconds applied before this item ran               |
| `attemptCount`   | `number`         | Yes      | Number of execution attempts for this item                         |
| `executionTime`  | `number`         | No       | Execution duration in milliseconds                                 |

### Example JSON

```json
{
  "id": "qi_1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
  "queueId": "q_8f3a2b1c-4d5e-6f7a-8b9c-0d1e2f3a4b5c",
  "subredditName": "gaming",
  "order": 3,
  "status": "completed",
  "scheduledAt": "2026-08-08T01:20:00.000Z",
  "startedAt": "2026-08-08T01:22:15.000Z",
  "completedAt": "2026-08-08T01:22:18.000Z",
  "resultPostUrl": "https://www.reddit.com/r/gaming/comments/xyz789/my-post-title/",
  "resultPostId": "xyz789",
  "errorMessage": null,
  "skipReason": null,
  "delayUsed": 127,
  "attemptCount": 1,
  "executionTime": 2840
}
```

### Relationships

- **Queue** — Each QueueItem belongs to exactly one Queue via `queueId`.
- **Subreddit** — Each QueueItem references one Subreddit by `subredditName`. The Subreddit record may be cached separately for display metadata.
- **ActivityLog** — Each QueueItem state transition (started, completed, failed, skipped) may produce an ActivityLog record referencing both `queueId` and `queueItemId`.

---

## Collection

### Purpose

Stores a reusable, named group of subreddits. Used to quickly populate a new Queue or organize communities by topic (e.g. Gaming, Photography). Supports save, rename, delete, and duplicate operations.

### Fields

| Field             | Data Type              | Required | Description                                           |
| ----------------- | ---------------------- | -------- | ----------------------------------------------------- |
| `id`              | `string` (UUID)        | Yes      | Unique collection identifier                          |
| `name`            | `string`               | Yes      | User-defined collection name                          |
| `description`     | `string`               | No       | Optional notes about the collection's purpose         |
| `subredditNames`  | `string[]`             | Yes      | Ordered list of subreddit names (without `r/` prefix) |
| `itemCount`       | `number`               | Yes      | Count of subreddits in the collection (denormalized)  |
| `color`           | `string`               | No       | Optional UI color identifier (e.g. hex or token name) |
| `icon`            | `string`               | No       | Optional UI icon identifier                           |
| `createdAt`       | `string` (ISO 8601)    | Yes      | When the collection was created                       |
| `updatedAt`       | `string` (ISO 8601)    | Yes      | When the collection was last modified                 |
| `duplicatedFromId`| `string` (UUID)        | No       | Source collection ID if this was created via duplicate |

### Example JSON

```json
{
  "id": "col_9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d",
  "name": "Gaming",
  "description": "General gaming communities for crossposting.",
  "subredditNames": [
    "gaming",
    "pcgaming",
    "NintendoSwitch",
    "PS5",
    "XboxSeriesX"
  ],
  "itemCount": 5,
  "color": "#f97316",
  "icon": "gamepad",
  "createdAt": "2026-07-15T10:00:00.000Z",
  "updatedAt": "2026-08-01T14:30:00.000Z",
  "duplicatedFromId": null
}
```

### Relationships

- **Subreddit** — A Collection references many Subreddits by name via `subredditNames`. Names are validated on save; invalid entries are flagged per batch import rules in PROJECT.md.
- **Queue** — A Collection can be used to populate a new Queue's target subreddits. No direct foreign key; the relationship is established at queue creation time by copying names into QueueItems.

---

## ActivityLog

### Purpose

Records execution history for the Activity page. Captures queue and queue-item lifecycle events so the user can review waiting, running, completed, skipped, and failed operations, including errors and completed jobs.

### Fields

| Field              | Data Type        | Required | Description                                                          |
| ------------------ | ---------------- | -------- | -------------------------------------------------------------------- |
| `id`               | `string` (UUID)  | Yes      | Unique activity log record identifier                                |
| `queueId`          | `string` (UUID)  | Yes      | Related Queue ID                                                     |
| `queueItemId`      | `string` (UUID)  | No       | Related QueueItem ID (null for queue-level events)                     |
| `status`           | `string` (enum)  | Yes      | `"waiting"` \| `"running"` \| `"completed"` \| `"skipped"` \| `"failed"` |
| `eventType`        | `string` (enum)  | Yes      | `"queue_created"` \| `"queue_started"` \| `"queue_paused"` \| `"queue_resumed"` \| `"queue_cancelled"` \| `"queue_completed"` \| `"item_started"` \| `"item_completed"` \| `"item_skipped"` \| `"item_failed"` |
| `message`          | `string`         | Yes      | Human-readable summary for display                                     |
| `subredditName`    | `string`         | No       | Target subreddit (for item-level events)                               |
| `sourcePostTitle`  | `string`         | No       | Cached source post title for context in history lists                  |
| `sourcePostUrl`    | `string`         | No       | Cached source post URL for context                                     |
| `errorMessage`     | `string`         | No       | Error details when status is `"failed"`                                |
| `metadata`         | `object`         | No       | Additional structured context (e.g. result URL, delay used)          |
| `occurredAt`       | `string` (ISO 8601) | Yes   | When the event occurred                                                |

### Example JSON

```json
{
  "id": "act_7b6c5d4e-3f2a-1b0c-9d8e-7f6a5b4c3d2e",
  "queueId": "q_8f3a2b1c-4d5e-6f7a-8b9c-0d1e2f3a4b5c",
  "queueItemId": "qi_1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
  "status": "failed",
  "eventType": "item_failed",
  "message": "Crosspost to r/photography failed",
  "subredditName": "photography",
  "sourcePostTitle": "My Post Title",
  "sourcePostUrl": "https://www.reddit.com/r/technology/comments/abc123/my-post-title/",
  "errorMessage": "Subreddit does not allow crossposts from this source.",
  "metadata": {
    "resultPostUrl": null,
    "delayUsed": 95
  },
  "occurredAt": "2026-08-08T01:35:00.000Z"
}
```

### Relationships

- **Queue** — Every ActivityLog record references a Queue via `queueId`.
- **QueueItem** — Item-level events reference a QueueItem via `queueItemId`. Queue-level events (e.g. paused, cancelled) leave `queueItemId` null.
- **Subreddit** — Item-level ActivityLog records include `subredditName` for filtering and display.

---

## Settings

### Purpose

Stores application-wide user preferences. Controls default queue timing, theme, and notification behavior. A singleton record per user or local session in Version 1.

### Fields

| Field                      | Data Type        | Required | Description                                              |
| -------------------------- | ---------------- | -------- | -------------------------------------------------------- |
| `id`                       | `string`         | Yes      | Settings record identifier (singleton, e.g. `"default"`)   |
| `defaultMinDelay`          | `number`         | Yes      | Default minimum delay between queue items, in seconds    |
| `defaultMaxDelay`          | `number`         | Yes      | Default maximum delay between queue items, in seconds    |
| `defaultRandomizeDelay`    | `boolean`        | Yes      | Default whether delay is randomized                      |
| `theme`                    | `string` (enum)  | Yes      | `"dark"` \| `"light"` \| `"system"`                      |
| `language`                 | `string`         | Yes      | Application language code (e.g. `"en"`)                  |
| `timezone`                 | `string`         | Yes      | User timezone (e.g. `"America/New_York"`)                |
| `notifications`            | `object`         | Yes      | Notification preferences (see nested fields below)       |
| `notifications.enabled`    | `boolean`        | Yes      | Master toggle for notifications                          |
| `notifications.onComplete`   | `boolean`        | Yes      | Notify when a queue completes                            |
| `notifications.onError`    | `boolean`        | Yes      | Notify when a queue item fails                           |
| `notifications.onPause`    | `boolean`        | No       | Notify when a queue is paused                            |
| `updatedAt`                | `string` (ISO 8601) | Yes   | When settings were last saved                            |

### Example JSON

```json
{
  "id": "default",
  "defaultMinDelay": 60,
  "defaultMaxDelay": 180,
  "defaultRandomizeDelay": true,
  "theme": "dark",
  "language": "en",
  "timezone": "America/New_York",
  "notifications": {
    "enabled": true,
    "onComplete": true,
    "onError": true,
    "onPause": false
  },
  "updatedAt": "2026-08-08T02:00:00.000Z"
}
```

### Relationships

- **Queue** — When a new Queue is created, its `settings` object is initialized from Settings default delay fields.
- **Standalone** — Settings does not reference other entities directly. Other models read from Settings at creation or configuration time.

---

## RedditAccount

### Purpose

Represents a connected Reddit account used to authenticate and execute crossposts. Reserved for future multi-account support described in PROJECT.md. Version 1 may only use one account; additional accounts and account switching are out of scope for the initial release.

### Fields

| Field             | Data Type        | Required | Description                                              |
| ----------------- | ---------------- | -------- | -------------------------------------------------------- |
| `id`              | `string` (UUID)  | Yes      | Unique account identifier                                |
| `username`        | `string`         | Yes      | Reddit username                                          |
| `displayName`     | `string`         | No       | Display name shown in the UI                               |
| `avatarUrl`       | `string`         | No       | Profile avatar URL                                       |
| `karma`           | `number`         | No       | Total karma (cached from Reddit)                         |
| `status`          | `string` (enum)  | Yes      | `"active"` \| `"expired"` \| `"revoked"` \| `"disconnected"` |
| `accessToken`     | `string`         | No       | OAuth access token (stored securely; not exposed in UI)  |
| `refreshToken`    | `string`         | No       | OAuth refresh token (stored securely; not exposed in UI) |
| `tokenExpiresAt`  | `string` (ISO 8601) | No    | When the current access token expires                    |
| `createdAt`       | `string` (ISO 8601) | Yes   | When the account was connected                           |
| `updatedAt`       | `string` (ISO 8601) | Yes   | When the account record was last updated                 |

### Example JSON

```json
{
  "id": "acc_4e5f6a7b-8c9d-0e1f-2a3b-4c5d6e7f8a9b",
  "username": "example_user",
  "displayName": "example_user",
  "avatarUrl": "https://styles.redditmedia.com/t5_default/styles/profileIcon_xxx.png",
  "karma": 12450,
  "status": "active",
  "accessToken": "[REDACTED]",
  "refreshToken": "[REDACTED]",
  "tokenExpiresAt": "2026-08-08T04:00:00.000Z",
  "createdAt": "2026-07-01T12:00:00.000Z",
  "updatedAt": "2026-08-08T02:00:00.000Z"
}
```

### Relationships

- **Queue** — A Queue may reference a RedditAccount via `accountId`. Optional in Version 1; required when multi-account support is enabled in a future version.
- **Standalone** — RedditAccount does not reference other domain models directly. Token fields are managed by an authentication service and must not be exposed in client-facing API responses.

---

## Status Enums Reference

Quick reference for shared status values across models.

| Model        | Status Values                                                              |
| ------------ | -------------------------------------------------------------------------- |
| Queue        | `draft`, `waiting`, `running`, `paused`, `completed`, `cancelled`, `failed` |
| QueueItem    | `waiting`, `running`, `completed`, `skipped`, `failed`                     |
| ActivityLog  | `waiting`, `running`, `completed`, `skipped`, `failed`                     |
| RedditAccount| `active`, `expired`, `revoked`, `disconnected`                               |

QueueItem and ActivityLog share the same per-item status vocabulary defined in PROJECT.md. Queue adds lifecycle statuses for the overall job (`draft`, `paused`, `cancelled`).

---

## Notes

- All timestamps use ISO 8601 UTC strings for storage and interchange.
- Subreddit names are stored without the `r/` prefix for consistency across import formats (plain names, comma-separated lists, and Reddit URLs).
- `itemCount`, `completedCount`, and similar aggregate fields on Queue and Collection are denormalized for fast Dashboard and list rendering; they should stay in sync with their child records.
- `accountId` on Queue references **RedditAccount** and is reserved for future multi-account support described in PROJECT.md; it is optional in Version 1.
- **RedditAccount** OAuth tokens (`accessToken`, `refreshToken`) must be stored securely and never returned in client-facing responses.
- `crosspostAllowed` and `lastChecked` on Subreddit should be refreshed when subreddit metadata is validated before queue execution.
- `attemptCount` on QueueItem increments on each execution attempt and is used together with Queue `maxRetries` when `retryFailed` is enabled.
