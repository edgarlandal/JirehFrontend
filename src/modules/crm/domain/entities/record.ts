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

/** Sent with every edit: the API answers 409 when someone saved the record after it was read. */
export interface ExpectedVersion {
  expected_updated_at: string;
}
