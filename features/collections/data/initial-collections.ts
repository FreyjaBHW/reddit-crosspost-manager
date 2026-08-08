import type { Collection } from "@/types/collection";

/**
 * LOCAL MOCK DATA ONLY
 * Seed collections used on first visit when no localStorage data exists.
 */
export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: "col_seed_gaming",
    name: "Gaming",
    description: "General gaming communities for crossposting.",
    subredditNames: ["gaming", "pcgaming", "NintendoSwitch"],
    itemCount: 3,
    color: "#f97316",
    icon: "gamepad",
    createdAt: "2026-07-15T10:00:00.000Z",
    updatedAt: "2026-08-01T14:30:00.000Z",
    duplicatedFromId: null,
  },
  {
    id: "col_seed_photography",
    name: "Photography",
    description: "Photography and visual art communities.",
    subredditNames: ["photography", "art"],
    itemCount: 2,
    color: "#38bdf8",
    icon: "camera",
    createdAt: "2026-07-20T09:00:00.000Z",
    updatedAt: "2026-07-28T16:00:00.000Z",
    duplicatedFromId: null,
  },
];
