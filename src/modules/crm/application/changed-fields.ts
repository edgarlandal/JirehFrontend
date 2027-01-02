import type { ExpectedVersion, RecordDates } from "../domain/entities/record";

/** The fields of `next` that differ from the saved record. `null` clears an optional field. */
export function changedFields<T extends object>(original: T, next: Partial<T>): Partial<T> {
  const changes = { ...next };
  for (const key in changes)
    if (changes[key] === original[key]) delete changes[key];
  return changes;
}

/**
 * Sends only what changed, so an unchanged inactive assignee cannot block the edit.
 * `updated_at` travels as received: a `Date` would lose the microseconds.
 */
export async function saveChanges<T extends object>(
  record: T & RecordDates,
  next: Partial<T>,
  update: (id: string, changes: Partial<T> & ExpectedVersion) => Promise<unknown>,
) {
  const changes = changedFields<T>(record, next);
  if (Object.keys(changes).length > 0)
    await update(record.id, { ...changes, expected_updated_at: record.updated_at });
}
