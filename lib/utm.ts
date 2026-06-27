import type { UTMParams } from "@/types/survey";

export const utmKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
] as const;

export function pickUtm(input: unknown): UTMParams {
  if (!input || typeof input !== "object") {
    return {};
  }

  return utmKeys.reduce((acc, key) => {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value === "string" && value.trim()) {
      acc[key] = value.trim().slice(0, 200);
    }
    return acc;
  }, {} as UTMParams);
}
