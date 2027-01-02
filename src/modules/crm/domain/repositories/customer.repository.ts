import type { Customer, CustomerInput } from "../entities/customer";
import type { Page } from "@/shared/domain/page";
import type { ExpectedVersion } from "../entities/record";

export interface CustomerRepository {
  list(query: string, signal?: AbortSignal): Promise<Page<Customer>>;
  get(id: string, signal?: AbortSignal): Promise<Customer>;
  create(data: CustomerInput): Promise<Customer>;
  update(id: string, data: Partial<CustomerInput> & ExpectedVersion): Promise<Customer>;
  archive(id: string): Promise<Customer>;
}
