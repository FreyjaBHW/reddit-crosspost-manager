# Development Roadmap

Sprint plan for **Reddit Crosspost Manager** Version 1.

Aligned with [PROJECT.md](./PROJECT.md) and [DATA_MODEL.md](./DATA_MODEL.md).

---

## Overview

| Sprint | Focus | Primary Models |
| ------ | ----- | -------------- |
| 1 | Project setup, architecture, layout shell | — |
| 2 | Dashboard | Queue, Collection, Activity |
| 3 | Explorer | Subreddit |
| 4 | Batch Import | Subreddit |
| 5 | Collections | Collection, Subreddit |
| 6 | Queue Builder | Queue, QueueItem, Settings |
| 7 | Queue Engine | Queue, QueueItem, Activity |
| 8 | Activity | Activity, Queue, QueueItem |
| 9 | Settings | Settings |
| 10 | Polish and testing | All |

**Core workflow order:** Layout → Discover subreddits (Explorer, Batch Import) → Organize (Collections) → Build queue → Execute queue → Monitor (Dashboard, Activity) → Configure (Settings).

---

## Sprint 1 — Project Setup, Architecture, Sidebar, Header, Layout

### Goal

Establish the application foundation: folder structure, routing, shared layout shell, and navigation. No feature logic yet.

### Deliverables

- Confirm and finalize top-level architecture per PROJECT.md:
  - `components/layout/`, `components/ui/`
  - `features/dashboard/`, `features/queue/`, `features/explorer/`, `features/collections/`, `features/activity/`, `features/accounts/`
  - `services/`, `hooks/`, `utils/`, `types/`, `lib/`
- App routing structure under `app/` for all main pages (placeholder content acceptable)
- Shared app shell:
  - **Sidebar** — navigation links: Dashboard, New Queue, Explorer, Collections, Activity, Settings
  - **Header** — app title, page context, primary action slot
  - **Layout** — desktop-first responsive shell; collapsible sidebar on smaller viewports
- Base UI primitives in `components/ui/` (button, input, badge, card, empty state)
- Dark theme defaults per design guidelines
- Root metadata updated to reflect app name

### Tasks

- [ ] Set up route pages: `/`, `/queue/new`, `/explorer`, `/collections`, `/activity`, `/settings`
- [ ] Build `AppSidebar` in `components/layout/`
- [ ] Build `AppHeader` in `components/layout/`
- [ ] Build `AppLayout` wrapping sidebar + header + main content area
- [ ] Define shared navigation config (labels, paths, icons)
- [ ] Apply Tailwind dark theme tokens and consistent spacing/typography
- [ ] Verify responsive behavior (desktop primary, tablet/mobile usable)

### Dependencies

None — first sprint.

### Acceptance Criteria

- User can navigate between all main routes via sidebar
- Layout is consistent across every page
- No business logic in UI components
- Architecture matches PROJECT.md engineering rules

---

## Sprint 2 — Dashboard

### Goal

Build the Dashboard page: overall statistics and quick access to key areas.

### Deliverables

- Dashboard feature module in `features/dashboard/`
- Summary stat cards:
  - Active / running queues
  - Scheduled or waiting items
  - Success rate (derived from completed vs failed)
  - Saved collections count
- Queue summary section (current or recent queues with status)
- Recent activity feed (latest Activity records)
- Saved collections preview
- Quick actions: New Queue, Open Explorer, View Activity

### Data Models Used

- **Queue** — summary counts, active queue list
- **Collection** — saved collections preview
- **Activity** — recent activity feed

### Tasks

- [ ] Create dashboard service for aggregated read queries
- [ ] Build stat card components
- [ ] Build queue summary list component
- [ ] Build recent activity list component
- [ ] Build collections preview component
- [ ] Wire quick action links
- [ ] Use mock or local storage data until backend is connected

### Dependencies

- Sprint 1 (layout and routing)

### Acceptance Criteria

- Dashboard displays all four summary areas defined in PROJECT.md
- Data is read-only; no mutations on this page
- Page loads with placeholder or seed data without errors

---

## Sprint 3 — Explorer

### Goal

Build the Subreddit Explorer: search and discover Reddit communities.

### Deliverables

- Explorer feature module in `features/explorer/`
- Keyword search input with debounced query
- Results list displaying Subreddit metadata (name, subscribers, NSFW flag, description snippet)
- Sort controls: by members, by activity
- NSFW filter toggle
- Row actions (UI only in this sprint; wired in later sprints):
  - Save to collection
  - Add to queue
- Empty, loading, and error states
- Subreddit service for search and cache reads

### Data Models Used

- **Subreddit** — search results, cached community data

### Tasks

- [ ] Define Subreddit types in `types/`
- [ ] Create subreddit search service (Reddit API or mock adapter)
- [ ] Build search bar and filter controls
- [ ] Build subreddit result card / row component
- [ ] Implement sort and NSFW filter client-side or via service params
- [ ] Cache Subreddit records locally on fetch (`cachedAt` field)

### Dependencies

- Sprint 1 (layout and routing)

### Acceptance Criteria

- User can search subreddits by keyword
- Results can be sorted by members and activity
- NSFW communities can be filtered out
- Subreddit data conforms to DATA_MODEL.md Subreddit shape

---

## Sprint 4 — Batch Import

### Goal

Allow users to paste or type many subreddit names at once with validation and deduplication.

### Deliverables

- Batch import UI (modal or dedicated panel — usable from Explorer and Queue Builder)
- Input formats supported:
  - One subreddit per line
  - Comma-separated values
  - Reddit URLs (`reddit.com/r/name`, `r/name`)
- Parsing utility in `utils/`:
  - Extract subreddit names from mixed input
  - Remove duplicates
  - Validate name format
- Validation results view:
  - Valid entries (ready to use)
  - Invalid entries with reason
- Confirm action to add valid entries to current context (selection list, collection draft, or queue draft)

### Data Models Used

- **Subreddit** — validated names resolved to Subreddit records where possible

### Tasks

- [ ] Build `parseSubredditInput` utility
- [ ] Build `validateSubredditName` utility
- [ ] Build batch import textarea component
- [ ] Build validation results split view (valid / invalid)
- [ ] Integrate with subreddit lookup service for existence checks
- [ ] Expose import entry point from Explorer page

### Dependencies

- Sprint 3 (Subreddit service and Explorer context)

### Acceptance Criteria

- All three input formats from PROJECT.md are accepted
- Duplicates are automatically removed
- Invalid entries are clearly displayed separately from valid ones
- Valid entries can be confirmed into a working selection list

---

## Sprint 5 — Collections

### Goal

Build saved subreddit groups: create, view, edit, and manage Collections.

### Deliverables

- Collections feature module in `features/collections/`
- Collections list page with name, item count, last updated
- Collection detail view showing member subreddits
- CRUD operations:
  - **Save** — create new collection from selected subreddits
  - **Rename** — update collection name
  - **Delete** — remove collection with confirmation
  - **Duplicate** — copy collection with new name
- Add subreddits from Explorer or Batch Import
- Collection service for local persistence (Version 1)

### Data Models Used

- **Collection** — primary entity
- **Subreddit** — referenced by name in `subredditNames`

### Tasks

- [ ] Define Collection types in `types/`
- [ ] Create collection service (create, read, update, delete, duplicate)
- [ ] Build collections grid / list page
- [ ] Build collection detail / edit view
- [ ] Build create collection flow (name, description, subreddit list)
- [ ] Wire "Save to collection" action from Explorer
- [ ] Keep `itemCount` denormalized field in sync

### Dependencies

- Sprint 3 (Subreddit data)
- Sprint 4 (Batch Import for bulk add to collection)

### Acceptance Criteria

- User can save, rename, delete, and duplicate collections
- Collection data conforms to DATA_MODEL.md Collection shape
- Collections appear on Dashboard preview (Sprint 2 integration)

---

## Sprint 6 — Queue Builder

### Goal

Build the New Queue workflow: configure a crosspost job before execution.

### Deliverables

- Queue feature module in `features/queue/`
- Multi-step queue creation flow:
  1. Paste Reddit URL
  2. Detect and display source post (title, subreddit, author)
  3. Choose target subreddits (Explorer picker, Collection picker, Batch Import)
  4. Configure timing settings (min delay, max delay, randomize delay)
  5. Preview queue (ordered QueueItem list)
  6. Save as draft or start queue
- Queue and QueueItem creation service
- Pre-fill timing defaults from Settings model
- Draft queue persistence

### Data Models Used

- **Queue** — job configuration and status (`draft` → `waiting`)
- **QueueItem** — one entry per target subreddit
- **Settings** — default delay values
- **Collection** — populate targets from saved group
- **Subreddit** — target selection

### Tasks

- [ ] Define Queue and QueueItem types in `types/`
- [ ] Build source URL input and post detection service
- [ ] Build subreddit selection panel (manual, collection, import)
- [ ] Build timing settings form
- [ ] Build queue preview table with reorder and remove
- [ ] Create queue service: create draft, add items, update settings
- [ ] Initialize queue `settings` from Settings defaults

### Dependencies

- Sprint 4 (Batch Import)
- Sprint 5 (Collections)
- Sprint 3 (Explorer / Subreddit lookup)

### Acceptance Criteria

- Full six-step workflow from PROJECT.md is navigable end to end
- Queue and QueueItem records conform to DATA_MODEL.md
- User can review full queue before starting
- Queue can be saved in `draft` status

---

## Sprint 7 — Queue Engine

### Goal

Implement sequential queue execution: one subreddit at a time with delay, pause, resume, and cancel.

### Deliverables

- Queue execution engine in `services/` (business logic, not in UI)
- Execution behavior:
  - Process one QueueItem at a time
  - Apply delay between items (fixed or randomized between min/max)
  - Update QueueItem status through lifecycle: `waiting` → `running` → terminal state
  - Update Queue aggregate counts and status
- Queue controls:
  - **Pause** — halt after current item
  - **Resume** — continue from next waiting item
  - **Cancel** — stop queue, mark remaining items appropriately
- Live queue monitor UI (progress bar, current item, item list with statuses)
- Activity record generation on state transitions
- Reddit crosspost adapter (real or mock for Version 1)

### Data Models Used

- **Queue** — status, counts, settings, lifecycle timestamps
- **QueueItem** — per-item execution, result URLs, errors
- **Activity** — event log on each transition

### Tasks

- [ ] Build queue engine service with sequential processor
- [ ] Implement delay logic (min, max, randomize)
- [ ] Implement pause / resume / cancel state machine
- [ ] Build crosspost execution adapter
- [ ] Write Activity records for queue and item events
- [ ] Build live queue monitor page / panel
- [ ] Handle failure and skip outcomes on QueueItem

### Dependencies

- Sprint 6 (Queue Builder creates queues to execute)

### Acceptance Criteria

- Queue executes one subreddit at a time per PROJECT.md core workflow
- Pause, resume, and cancel all work correctly
- QueueItem terminal statuses: `completed`, `skipped`, `failed`
- Activity records are created for execution events
- UI reflects live progress without business logic in components

---

## Sprint 8 — Activity

### Goal

Build the Activity page: full execution history with filtering and detail.

### Deliverables

- Activity feature module in `features/activity/`
- Activity feed / table with columns: time, event, subreddit, status, source post
- Status filters: Waiting, Running, Completed, Skipped, Failed
- Error detail view for failed items
- Completed jobs summary
- Link from activity row to related queue
- Activity service for read queries and filtering

### Data Models Used

- **Activity** — primary entity
- **Queue** — context (source post title, URL)
- **QueueItem** — item-level detail

### Tasks

- [ ] Define Activity types in `types/`
- [ ] Create activity service (list, filter by status, get by id)
- [ ] Build activity list with status badges
- [ ] Build filter bar for status types
- [ ] Build activity detail panel (error message, metadata, result URL)
- [ ] Wire Dashboard recent activity to live data (Sprint 2 integration)

### Dependencies

- Sprint 7 (Activity records generated during execution)

### Acceptance Criteria

- All five statuses from PROJECT.md are filterable
- Failed entries show error details
- Completed jobs are distinguishable in the list
- Activity data conforms to DATA_MODEL.md Activity shape

---

## Sprint 9 — Settings

### Goal

Build the Settings page for application preferences.

### Deliverables

- Settings feature module (page under `app/settings/` or `features/`)
- Settings form sections:
  - **Default delay** — min delay, max delay, randomize toggle
  - **Theme** — dark, light, system
  - **Notifications** — enabled, on complete, on error, on pause
- Settings service with local persistence (singleton record)
- Settings applied when creating new queues (Sprint 6 integration)
- Theme preference applied to app shell

### Data Models Used

- **Settings** — singleton preferences record

### Tasks

- [ ] Define Settings types in `types/`
- [ ] Create settings service (read, update, defaults)
- [ ] Build settings form UI
- [ ] Persist settings locally
- [ ] Wire default delay values into Queue Builder
- [ ] Apply theme preference to root layout

### Dependencies

- Sprint 1 (layout shell for theme application)
- Sprint 6 (Queue Builder reads defaults)

### Acceptance Criteria

- All preference fields from DATA_MODEL.md Settings are editable
- Changes persist across sessions
- New queues inherit default delay settings
- Theme switches correctly between dark, light, and system

---

## Sprint 10 — Polish and Testing

### Goal

Refine the full application for production quality: UX polish, edge cases, performance, and test coverage.

### Deliverables

- End-to-end workflow verification across all pages
- UX polish:
  - Consistent empty, loading, and error states on every page
  - Keyboard accessibility for primary flows
  - Responsive pass on all breakpoints
  - Remove dead code and unused placeholders
- Error handling review across services
- Performance pass (debounced search, list virtualization if needed)
- Manual test checklist for Version 1 features
- Bug fixes from testing
- README update with setup and usage instructions

### Tasks

- [ ] Walk through full core workflow from PROJECT.md and fix gaps
- [ ] Audit all pages for design guideline compliance (minimal, dark-first, no unnecessary animations)
- [ ] Verify business logic stays out of UI components
- [ ] Test Batch Import edge cases (empty input, all invalid, mixed formats)
- [ ] Test queue engine edge cases (pause mid-delay, cancel mid-run, all items fail)
- [ ] Test settings persistence and theme switching
- [ ] Fix cross-sprint integration issues (Dashboard data, Activity feed, Collection counts)
- [ ] Document known limitations and future-version items from PROJECT.md

### Dependencies

- All sprints 1–9 complete

### Acceptance Criteria

- Full core workflow works end to end without errors
- All Version 1 features from PROJECT.md are functional
- No critical bugs in queue execution or data persistence
- Application is maintainable and ready for future versions (Accounts, Analytics, Cloud sync)

---

## Post–Version 1 / Future Sprints

Items from PROJECT.md and DATA_MODEL.md reserved for later:

| Feature | Notes |
| ------- | ----- |
| Reddit Accounts | Multi-account support; `accountId` on Queue already reserved |
| Automatic subreddit suggestions | AI / rules-based recommendations |
| Statistics and Analytics | Deeper metrics beyond Dashboard summaries |
| Templates | Reusable queue configurations |
| Cloud sync | Move local persistence to remote storage |
| AI-assisted subreddit recommendations | Explorer enhancement |

---

## Sprint Dependency Graph

```
Sprint 1 (Layout)
    ├── Sprint 2 (Dashboard) ──────────────────────────────┐
    ├── Sprint 3 (Explorer)                                │
    │       └── Sprint 4 (Batch Import)                    │
    │               └── Sprint 5 (Collections)             │
    │                       └── Sprint 6 (Queue Builder)   │
    │                               └── Sprint 7 (Engine)  │
    │                                       └── Sprint 8 (Activity)
    └── Sprint 9 (Settings) ───────────────────────────────┤
                                                            │
                                            Sprint 10 (Polish)
```

---

## Definition of Done (All Sprints)

- Code follows PROJECT.md engineering rules and coding style
- Data shapes align with DATA_MODEL.md
- Business logic lives in `services/`, not UI components
- UI uses shared `components/ui/` primitives where applicable
- Feature code lives in the corresponding `features/` module
- Dark theme and responsive layout maintained
- No external UI libraries (Next.js, TypeScript, Tailwind CSS only)
