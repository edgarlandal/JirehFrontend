"use client";

import { createContext, useContext } from "react";
import type { CrmUseCases } from "../../application/use-cases";

const CrmContext = createContext<CrmUseCases | null>(null);

/** `src/app/providers.tsx` supplies the use cases, so components never import infrastructure. */
export const CrmProvider = CrmContext.Provider;

export function useCrm() {
  const crm = useContext(CrmContext);
  if (!crm) throw new Error("useCrm requires CrmProvider");
  return crm;
}
