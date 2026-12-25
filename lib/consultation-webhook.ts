import type { Consultation } from "./consultation";

export function attributionValue(input: unknown): string {
  return typeof input === "string" ? input.trim().replace(/[\x00-\x1f\x7f]/g, "").slice(0, 300) : "";
}
export function consultationAttribution(input: Record<string, unknown>) {
  return { utm_source: attributionValue(input.utm_source), utm_campaign: attributionValue(input.utm_campaign), gclid: attributionValue(input.gclid) };
}

// Server-to-server only. The established Apps Script may return HTTP 200
// for application-level errors. Require the exact success acknowledgement.
export async function sendConsultationWebhook(data: Consultation, sourcePath: string, attributes: Record<string, unknown>, env: Record<string,string|undefined> = process.env): Promise<"accepted"|"unavailable"|"unconfirmed"> {
  const endpoint=env.CONSULTATION_WEBHOOK_URL, secret=env.CONSULTATION_WEBHOOK_SECRET;
  if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(endpoint)) return "unavailable";
  try {
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret,name:data.name,phone:data.phone,email:data.email,project:data.projectTypes.join(", "),city:data.city,page:"https://formadpb.com"+sourcePath,...consultationAttribution(attributes)}),redirect:"follow",cache:"no-store",signal:AbortSignal.timeout(8000)});
    if (!response.ok) return "unconfirmed";
    const payload:unknown=await response.json();
    return payload!==null && typeof payload==="object" && !Array.isArray(payload) && (payload as Record<string,unknown>).ok===true ? "accepted":"unconfirmed";
  } catch { return "unconfirmed"; }
}
