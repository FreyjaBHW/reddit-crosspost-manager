export interface Collection {
  id: string;
  name: string;
  description?: string;
  subredditNames: string[];
  itemCount: number;
  color?: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
  duplicatedFromId: string | null;
}
