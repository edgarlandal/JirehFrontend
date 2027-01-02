/** The fields of `next` that differ from the saved record. `null` clears an optional field. */
export function changedFields<T extends object>(original: T, next: Partial<T>): Partial<T> {
  const changes = { ...next };
  for (const key in changes)
    if (changes[key] === original[key]) delete changes[key];
  return changes;
}
