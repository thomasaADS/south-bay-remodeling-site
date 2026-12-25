import { createHmac } from "node:crypto";
import type { Consultation } from "./consultation";

// Apps Script updates one row per server-validated, opaque lead reference.
export async function saveConsultationRow(data: Consultation, requestId: string, sourcePath: string, stage: number, staged = false) {
  const endpoint = process.env.CONSULTATION_SHEET_URL;
  const secret = process.env.CONSULTATION_SHEET_SECRET;
  if (!endpoint || !secret || secret.length < 32 || !/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(endpoint)) return "unavailable" as const;
  const payload = JSON.stringify({ requestId, sourcePath, stage, staged, data, timestamp: Date.now() });
  const signature = createHmac("sha256", secret).update(payload).digest("hex");
  try {
    const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload, signature }), cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return "unconfirmed" as const;
    const result = await response.json();
    if (result?.requestId !== requestId || result?.stage !== stage || !["saved", "unchanged", "stale"].includes(result?.status)) return "unconfirmed" as const;
    return result.status as "saved" | "unchanged" | "stale";
  } catch { return "unconfirmed" as const; }
}
