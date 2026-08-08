# Reddit Crosspost Manager

A desktop-first web application for efficiently distributing a single Reddit post across many target subreddits using a controlled, sequential queue.

Reddit Crosspost Manager helps Reddit users who regularly crosspost content save time, stay organized, and batch operations safely — while keeping full control over destinations, timing, and execution.

> **Status:** Early development (v0.1.0). Version 1 features are actively being built. See [ROADMAP.md](./ROADMAP.md) for the current sprint plan.

---

## Project Overview

Crossposting the same content to multiple subreddits manually is slow and error-prone. This application provides a structured workflow:

1. Select a source Reddit post
2. Search or import target subreddits
3. Configure queue timing and review destinations
4. Execute crossposts one subreddit at a time
5. Monitor progress and review history

The app is designed for users who own or manage subreddits and crosspost content they have permission to share. It prioritizes **organization**, **speed**, **safety**, and **automation** without removing the user from the loop.

For full product requirements, see [PROJECT.md](./PROJECT.md).  
For domain models and data shapes, see [DATA_MODEL.md](./DATA_MODEL.md).

---

## Features

### Version 1 (In Progress)

| Feature | Description |
| ------- | ----------- |
| **Dashboard** | Queue summary, recent activity, saved collections, and quick actions |
| **Subreddit Explorer** | Keyword search with sort by members/activity and NSFW filtering |
| **Batch Import** | Paste subreddits as plain names, comma-separated lists, or Reddit URLs with validation and deduplication |
| **Collections** | Save, rename, delete, and duplicate reusable subreddit groups |
| **Queue Builder** | Paste a post URL, select targets, configure delays, preview, and start |
| **Queue Engine** | Sequential execution with min/max/randomized delay, pause, resume, and cancel |
| **Activity** | Execution history with waiting, running, completed, skipped, and failed statuses |
| **Settings** | Default delays, theme preference, and notification options |

### Design Principles

- Modern SaaS UI with a **dark theme first** approach
- Desktop-first, fully responsive layout
- Minimal, fast interface with simple navigation
- No external UI component libraries

---

## Folder Structure

The project follows a feature-based architecture. Business logic lives in services — not in UI components.

```
reddit-crosspost-manager/
├── app/                      # Next.js App Router pages and layouts
├── components/
│   ├── layout/               # App shell: sidebar, header, page layout
│   └── ui/                   # Generic, reusable UI primitives
├── features/
│   ├── dashboard/            # Dashboard page and feature components
│   ├── queue/                # Queue builder and live monitor
│   ├── explorer/             # Subreddit search and discovery
│   ├── collections/          # Saved subreddit groups
│   ├── activity/             # Execution history
│   └── accounts/             # Reddit account management (future)
├── services/                 # Business logic and data access
├── hooks/                    # Custom React hooks
├── utils/                    # Pure utility functions
├── types/                    # Shared TypeScript types
├── lib/                      # Core libraries and configuration
├── public/                   # Static assets
├── PROJECT.md                # Product specification (source of truth)
├── DATA_MODEL.md             # Domain model definitions
└── ROADMAP.md                # Development sprint plan
```

### Architecture Guidelines

- **`components/`** — shared, generic UI building blocks only
- **`features/`** — self-contained domain modules per page/feature
- **`services/`** — all business logic, API adapters, and persistence
- **`types/`** — shared TypeScript interfaces aligned with [DATA_MODEL.md](./DATA_MODEL.md)

---

## Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| UI | [React 19](https://react.dev/) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/) |
| Linting | ESLint (eslint-config-next) |

No external UI libraries. The stack is intentionally lean for maintainability and open-source contribution.

---

## Development Setup

### Prerequisites

- **Node.js** 20 or later
- **npm**, **pnpm**, **yarn**, or **bun**

### Installation

```bash
git clone https://github.com/your-org/reddit-crosspost-manager.git
cd reddit-crosspost-manager
npm install
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

### Environment Variables

Environment configuration will be documented here as Reddit API integration is added. For early development, the app runs without external credentials.

---

## Contributing

Contributions are welcome. This project is being built with open-source release in mind.

Before contributing:

1. Read [PROJECT.md](./PROJECT.md) for product and engineering rules
2. Read [DATA_MODEL.md](./DATA_MODEL.md) for domain model conventions
3. Check [ROADMAP.md](./ROADMAP.md) for active sprint scope

### Contribution Guidelines

- Follow the existing folder structure and architecture
- Keep business logic in `services/`, not UI components
- Use TypeScript with descriptive names and small, focused functions
- Match the dark-theme, minimal SaaS design language
- Do not introduce external UI libraries without discussion

Issues and pull requests will be enabled when the repository is published publicly.

---

## Future Roadmap

### Version 1 Sprints

Development is organized into 10 sprints. See [ROADMAP.md](./ROADMAP.md) for full details.

| Sprint | Focus |
| ------ | ----- |
| 1 | Project setup, architecture, sidebar, header, layout |
| 2 | Dashboard |
| 3 | Explorer |
| 4 | Batch Import |
| 5 | Collections |
| 6 | Queue Builder |
| 7 | Queue Engine |
| 8 | Activity |
| 9 | Settings |
| 10 | Polish and testing |

### Post–Version 1

Planned features for future releases:

- **Multiple Reddit accounts** — manage and switch between accounts
- **Automatic subreddit suggestions** — smarter destination discovery
- **Statistics and analytics** — deeper performance insights
- **Queue templates** — reusable queue configurations
- **Cloud sync** — sync data across devices
- **AI-assisted recommendations** — subreddit suggestions based on post content

---

## Documentation

| Document | Purpose |
| -------- | ------- |
| [PROJECT.md](./PROJECT.md) | Product vision, features, design, and engineering rules |
| [DATA_MODEL.md](./DATA_MODEL.md) | Domain models, fields, and relationships |
| [ROADMAP.md](./ROADMAP.md) | Sprint plan and acceptance criteria |

---

## License

License to be determined prior to public release.

---

## Disclaimer

This tool is intended for managing crossposts the user has permission to create. Users are responsible for complying with Reddit's [Terms of Service](https://www.redditinc.com/policies/user-agreement) and individual subreddit rules. Use responsibly and respect community guidelines.
