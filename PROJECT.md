# Reddit Crosspost Manager

## Product Vision

Reddit Crosspost Manager is a desktop-first web application designed to help a Reddit user efficiently distribute one Reddit post across many target subreddits using a controlled queue.

The application focuses on organization, speed, safety, and automation while keeping the user in control.

This application is intended for managing posts that the user has permission to crosspost. It should support reviewing destinations, scheduling crossposts, and tracking progress.

---

# Target User

A Reddit user who:

- Owns one or more subreddits.
- Regularly crossposts content.
- Wants to save time.
- Wants to organize subreddit lists.
- Wants batch operations instead of manual work.

---

# Core Workflow

User selects one Reddit post.

↓

User searches or imports target subreddits.

↓

User selects subreddits.

↓

User configures queue settings.

↓

User reviews queue.

↓

Queue executes one subreddit at a time.

↓

User monitors progress.

---

# Main Pages

## Dashboard

Purpose:
Overall statistics and quick access.

Contains:

- Queue summary
- Recent activity
- Saved collections
- Quick actions

---

## New Queue

Purpose:

Create a new crosspost queue.

Workflow:

1. Paste Reddit URL
2. Detect source post
3. Choose subreddits
4. Configure timing
5. Preview queue
6. Start queue

---

## Explorer

Purpose:

Search Reddit communities.

Features:

- Keyword search
- Sort by members
- Sort by activity
- Filter NSFW
- Save to collection
- Add to queue

---

## Collections

Purpose:

Store reusable subreddit groups.

Example:

Gaming

Cosplay

Photography

Animals

Technology

---

## Activity

Purpose:

Show execution history.

Statuses:

Waiting

Running

Completed

Skipped

Failed

---

## Accounts

Purpose:

Manage Reddit accounts.

Future support:

Multiple Reddit accounts.

---

## Settings

Purpose:

Application preferences.

Examples:

Default delay

Theme

Notifications

---

# Version 1 Features

## Dashboard

## Explorer

## Batch Import

Accept:

One subreddit per line

Comma separated

Reddit URLs

Automatically:

Remove duplicates

Validate names

Display invalid entries

---

## Queue

Queue Settings:

Minimum delay

Maximum delay

Randomize delay

Pause

Resume

Cancel

---

## Saved Collections

Save

Rename

Delete

Duplicate

---

## Activity

History

Errors

Completed jobs

---

# Future Versions

Automatic subreddit suggestions

Statistics

Templates

Cloud sync

Analytics

AI-assisted subreddit recommendations

---

# Design Guidelines

Modern SaaS

Dark theme first

Responsive

Minimal

Fast

Simple navigation

No unnecessary animations

---

# Engineering Rules

Use:

- Next.js
- TypeScript
- Tailwind CSS

Architecture:

components/

features/

services/

hooks/

utils/

types/

Business logic must never be placed inside UI components.

Reusable components should stay generic.

One responsibility per component.

Keep code readable.

Avoid duplicate logic.

---

# Coding Style

Prefer composition.

Prefer reusable components.

Use descriptive names.

Keep functions small.

Keep files organized.

No unnecessary complexity.

---

# Goal

Build a clean, scalable Reddit Crosspost Manager that is easy to maintain and extend.