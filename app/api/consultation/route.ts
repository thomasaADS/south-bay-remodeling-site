import { sendConsultationWebhook } from "@/lib/consultation-webhook";
import { saveConsultationRow } from "@/lib/consultation-sheet";
import { parseConsultation, validateConsultation, validateCompactConsultation, consultationSourcePaths, validateContactCapture, isEmailAddress } from "@/lib/consultation";
import { sendConsultationEmail } from "@/lib/consultation-email";
import { deliveryMessages } from "@/lib/consultation-delivery";

export const runtime = "nodejs";
const MAX_BYTES = 12_000;
const reply = (body: object, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const invalid = (error: string, status: number, fields?: object) =>
  reply({ status: "invalid", error, ...(fields ? { fields } : {}) }, status);

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    return invalid("Please submit from the FORMA website.", 403);
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    return invalid("Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > MAX_BYTES)
    return invalid("This request is too large.", 413);

  let input: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return invalid("Missing request.", 400);
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return invalid("This request is too large.", 413);
      }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return invalid("The request could not be read.", 400);
  }
  const data = parseConsultation(input);
  if (!data || data.website)
    return invalid("Please check your request.", 400);
  const meta = input as Record<string, unknown>;
  const short = meta.kind === "short";
  const staged = meta.kind === "staged";
  const stage = staged ? Number(meta.stage) : 3;
  const useSheet = process.env.CONSULTATION_SHEET_STAGED_ENABLED === "true";
  if (meta.kind !== undefined && !short && !staged) return invalid("Please check your request.", 400);
  const sourcePath = meta.sourcePath === undefined && !short ? "/" : meta.sourcePath;
  if (typeof sourcePath !== "string" || !consultationSourcePaths.includes(sourcePath) || (short && sourcePath === "/") || (!short && sourcePath !== "/"))
    return invalid("Please submit from a supported FORMA page.", 400);
  if (staged && (!useSheet || sourcePath !== "/" || ![1,2,3].includes(stage))) return invalid("This form is not available.", 400);
  const errors = short ? validateCompactConsultation(data) : staged
    ? { ...validateContactCapture(data), ...(stage >= 2 ? validateConsultation(data, 0) : {}), ...(stage === 3 ? validateConsultation(data, 1) : {}) }
    : validateConsultation(data);
  if (staged && ((stage === 1 && (data.projectTypes.length || data.city || data.zip)) || (stage < 3 && (data.planningStage || data.timeline || data.budget || data.description || data.email)) || (data.email && !isEmailAddress(data.email))))
    return invalid("Please check the submitted step.", 400);
  if (Object.keys(errors).length)
    return invalid("Please check the highlighted fields.", 422, errors);
  const requestId = request.headers.get("idempotency-key") ?? "";
  if (
    !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
      requestId,
    )
  )
    return invalid("Please refresh and try again.", 400);

  if (staged && useSheet) {
    const saved = await saveConsultationRow(data, requestId, sourcePath, stage, staged);
    if (saved !== "saved" && saved !== "unchanged" && saved !== "stale")
      return reply({status: saved, accepted:false, requestId, storage:"sheet"}, saved === "unavailable" ? 503 : 502);
    // An unchanged retry may already have been emailed. Reusing its exact
    // provider key prevents duplicate notifications during Resend's retry window.
    if (saved !== "stale" && (!staged || stage === 1 || stage === 3)) {
      const notice = await sendConsultationEmail(data, staged ? requestId + "/stage-" + stage : requestId, process.env, sourcePath, requestId, staged && stage === 3);
      console.info({ event:"consultation_notification", requestId, stage, status:notice.status });
    }
    return reply({status:"accepted", accepted:true, requestId, delivery:"sheet"}, 200);
  }
  const started = performance.now();
  // The existing flat webhook is used unchanged for one-shot forms. It does
  // not prove upsert support, so the staged homepage remains separately gated.
  const sheetStatus = await sendConsultationWebhook(data, sourcePath, meta);
  if (process.env.CONSULTATION_WEBHOOK_URL || process.env.CONSULTATION_WEBHOOK_SECRET)
    console.info({ event:"consultation_sheet_delivery", requestId, status:sheetStatus });
  const result = await sendConsultationEmail(data, requestId, process.env, sourcePath);
  // Fixed categories and opaque request/provider IDs only; never log lead
  // fields, credentials, provider messages, or raw exceptions.
  const diagnostic = {
    event: "consultation_delivery",
    provider: "resend",
    requestId,
    ...result,
    elapsedMs: Math.round(performance.now() - started),
  };
  if (result.status === "accepted") console.info(diagnostic);
  else console.warn(diagnostic);
  if (result.status === "accepted" || sheetStatus === "accepted")
    return reply({ status: "accepted", accepted: true, requestId, ...((process.env.CONSULTATION_WEBHOOK_URL || process.env.CONSULTATION_WEBHOOK_SECRET) ? {
      delivery: sheetStatus === "accepted" ? (result.status === "accepted" ? "both" : "sheet") : "email",
    } : {}) }, 200);
  const failedStatus = result.status === "unconfirmed" || sheetStatus === "unconfirmed" ? "unconfirmed" : "unavailable";
  return reply({
    status: failedStatus,
    accepted: false,
    error: sheetStatus === "unconfirmed" ? "We couldn’t confirm whether your inquiry was saved. Please contact FORMA before sending again." : deliveryMessages[failedStatus],
    requestId,
    ...(sheetStatus === "unconfirmed" ? { storage: "sheet" } : {}),
  }, failedStatus === "unavailable" ? 503 : 502);
}
