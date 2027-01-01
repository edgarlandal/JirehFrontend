import type { ButtonHTMLAttributes } from "react";

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`rounded-md bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50 ${props.className ?? ""}`} />;
}
