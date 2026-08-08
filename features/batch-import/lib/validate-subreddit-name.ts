const SUBREDDIT_NAME_PATTERN = /^[A-Za-z0-9_]{3,21}$/;

export function isValidSubredditName(name: string): boolean {
  return SUBREDDIT_NAME_PATTERN.test(name);
}

export function getSubredditNameValidationError(name: string): string | null {
  if (!name) {
    return "Subreddit name is empty.";
  }

  if (name.length < 3 || name.length > 21) {
    return "Subreddit name must be between 3 and 21 characters.";
  }

  if (!SUBREDDIT_NAME_PATTERN.test(name)) {
    return "Subreddit name may only contain letters, numbers, and underscores.";
  }

  return null;
}
