"use client";

import { useSearchParams } from "next/navigation";

/** Search, state and page of a list, read from the URL and ready for the API. */
export function useListFilters(stateKey: string, states: Record<string, string>) {
  const params = useSearchParams();
  const search = (params.get("search") ?? "").slice(0, 255);
  const requestedState = params.get(stateKey) ?? "";
  const state = Object.hasOwn(states, requestedState) ? requestedState : "";
  const requestedOffset = Number(params.get("offset"));
  const offset =
    Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
      ? requestedOffset
      : 0;
  const query = new URLSearchParams({ limit: "20", offset: String(offset) });
  if (search) query.set("search", search);
  if (state) query.set(stateKey, state);
  return {
    search,
    state,
    offset,
    filtered: Boolean(search || state),
    query: query.toString(),
  };
}
