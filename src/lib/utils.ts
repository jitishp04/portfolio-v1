import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Sets --i, which the .rise animation multiplies into its delay. */
export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
