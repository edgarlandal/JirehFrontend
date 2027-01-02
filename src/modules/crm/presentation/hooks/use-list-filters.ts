"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { dayRange } from "../form-values";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type FilterValues = Record<string, string>;

/** Filters and page of a list, kept in the URL. Values the list does not accept are ignored. */
export function useListFilters({
  search = false,
  options = {},
  ids = [],
  dates,
  tab,
}: {
  search?: boolean;
  /** Accepted values of each select, by API parameter. */
  options?: Record<string, Record<string, string>>;
  /** API parameters that carry the id of a record. */
  ids?: string[];
  /** Date the API filters by: "created", "occurred" or "starts". */
  dates?: string;
  /** Tab of the customer page that holds the list. */
  tab?: string;
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const values: FilterValues = {};
  const keep = (key: string, accepts: (value: string) => boolean) => {
    const value = params.get(key);
    if (value && accepts(value)) values[key] = value;
  };
  if (search) keep("search", (value) => value.length <= 255);
  for (const [key, accepted] of Object.entries(options))
    keep(key, (value) => Object.hasOwn(accepted, value));
  for (const key of ids) keep(key, (value) => uuid.test(value));
  if (dates) {
    keep("from", (value) => dayRange(value, "").from !== undefined);
    keep("until", (value) => dayRange("", value).until !== undefined);
  }

  const requestedOffset = Number(params.get("offset"));
  const offset =
    Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
      ? requestedOffset
      : 0;

  const { from = "", until = "", ...rest } = values;
  const range = dayRange(from, until);
  const query = new URLSearchParams({
    limit: "20",
    offset: String(offset),
    ...rest,
  });
  if (range.from) query.set(`${dates}_from`, range.from);
  if (range.until) query.set(`${dates}_until`, range.until);

  function show(next: FilterValues, nextOffset = 0) {
    const url = new URLSearchParams(tab ? { tab } : {});
    for (const [key, value] of Object.entries(next))
      if (value) url.set(key, value);
    if (nextOffset) url.set("offset", String(nextOffset));
    // A list inside a page keeps the scroll position.
    router.push(`${pathname}?${url}`, { scroll: !tab });
  }

  return {
    values,
    offset,
    filtered: Object.keys(values).length > 0,
    query: query.toString(),
    invertedRange: Boolean(from && until && from > until),
    show,
  };
}
