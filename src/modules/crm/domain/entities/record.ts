export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface RecordDates {
  id: string;
  created_at: string;
  updated_at: string;
}
