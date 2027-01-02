import type { Page } from "@/shared/domain/page";

/** Every item of a paginated list, for selectors that must offer all the options. */
export async function loadAllPages<T>(loadPage: (offset: number) => Promise<Page<T>>): Promise<T[]> {
  const items: T[] = [];
  let page: Page<T>;
  let offset = 0;
  do {
    page = await loadPage(offset);
    items.push(...page.items);
    offset += page.limit;
  } while (offset < page.total);
  return items;
}
