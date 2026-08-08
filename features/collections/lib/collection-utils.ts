import type { Collection } from "@/types/collection";

export function createCollectionId(): string {
  return `col_${crypto.randomUUID()}`;
}

export function syncItemCount(collection: Collection): Collection {
  return {
    ...collection,
    itemCount: collection.subredditNames.length,
  };
}

export function normalizeCollectionName(name: string): string {
  return name.trim();
}

export function isCollectionNameBlank(name: string): boolean {
  return normalizeCollectionName(name).length === 0;
}

export function generateDuplicateCollectionName(
  baseName: string,
  existingNames: string[],
): string {
  const normalizedExisting = new Set(
    existingNames.map((name) => name.toLowerCase()),
  );

  const copyName = `${baseName} (Copy)`;
  if (!normalizedExisting.has(copyName.toLowerCase())) {
    return copyName;
  }

  let index = 2;
  while (normalizedExisting.has(`${baseName} (Copy ${index})`.toLowerCase())) {
    index += 1;
  }

  return `${baseName} (Copy ${index})`;
}

export function duplicateCollection(
  source: Collection,
  existingNames: string[],
): Collection {
  const now = new Date().toISOString();

  return syncItemCount({
    id: createCollectionId(),
    name: generateDuplicateCollectionName(source.name, existingNames),
    description: source.description,
    subredditNames: [...source.subredditNames],
    itemCount: source.subredditNames.length,
    color: source.color,
    icon: source.icon,
    createdAt: now,
    updatedAt: now,
    duplicatedFromId: source.id,
  });
}
