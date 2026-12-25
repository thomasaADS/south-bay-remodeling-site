"use client";

import { useRef, useState, type FormEvent } from "react";
import { business } from "./business";
import { projectTypes, emptyConsultation, validateCompactConsultation } from "@/lib/consultation";
import { consultationAttempt, sendConsultation, pageConsultationAttribution, type ConsultationAttempt } from "@/lib/consultation-delivery";

export function CompactConsultation({ sourcePath, projectType = "" }: { sourcePath: string; projectType?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState(projectType);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [acceptedDelivery, setAcceptedDelivery] = useState<"sheet" | "email" | "both">("email");
  const [uncertain, setUncertain] = useState(false);
  const sending = useRef(false);
  const attempt = useRef<ConsultationAttempt | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || sent || uncertain) return;
    const data = { ...emptyConsultation, name: name.trim(), phone: phone.trim(), projectTypes: type ? [type] : [], contactMethod: "Phone", consent, website, sourcePath, kind: "short", ...pageConsultationAttribution() };
    const errors = validateCompactConsultation(data);
    if (Object.keys(errors).length) { setMessage(Object.values(errors)[0] || "Please check your answers."); return; }
    sending.current = true; setPending(true); setMessage("");
    try {
      attempt.current = consultationAttempt(attempt.current, data);
      const result = await sendConsultation(data, attempt.current.requestId);
      if (result.status !== "accepted") {
        setMessage(result.message);
        if (result.status === "unconfirmed") setUncertain(true);
        return;
      }
      setAcceptedDelivery(result.delivery || "email");
      setSent(true); setName(""); setPhone(""); setWebsite("");
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "generate_lead" });
      } catch { /* An accepted request must not become a form error. */ }
    } finally { sending.current = false; setPending(false); }
  }
  if (sent) return <div className="consultation-form compact-form" role="status"><h3>Thank you for your request.</h3><p>{acceptedDelivery === "sheet" ? "Your inquiry has been saved for FORMA." : acceptedDelivery === "both" ? "Your inquiry has been saved and accepted for email delivery to FORMA." : "Our email service has accepted your request for delivery to FORMA."}</p></div>;
  return (
    <form data-clarity-mask="true" className="consultation-form compact-form" aria-labelledby="compact-form-title" onSubmit={submit}>
      <h3 id="compact-form-title">Let’s talk about your project.</h3>
      <fieldset disabled={pending || uncertain} className="compact-fields">
        <div className="form-field"><label htmlFor="compact-name">Name</label><input id="compact-name" name="name" autoComplete="name" maxLength={100} required value={name} onChange={(e) => setName(e.target.value)} data-clarity-mask="true" /></div>
        <div className="form-field"><label htmlFor="compact-phone">Phone</label><input id="compact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required value={phone} onChange={(e) => setPhone(e.target.value)} data-clarity-mask="true" /></div>
        <div className="form-field"><label htmlFor="compact-type">Project type</label><select id="compact-type" name="projectType" required value={type} onChange={(e) => setType(e.target.value)}><option value="">Select a project type</option>{projectTypes.map((item) => <option key={item}>{item}</option>)}</select></div>
        <div className="compact-honeypot" aria-hidden="true"><label htmlFor="compact-website">Website</label><input id="compact-website" name="website" autoComplete="off" tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <label className="compact-consent"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree that FORMA may contact me about my project. <a href="/privacy-policy">Privacy policy</a>.</label>
        <button className="button button-primary" type="submit">{pending ? "Sending…" : "Get my free consultation"}</button>
      </fieldset>
      {message && <p role="alert" className="field-error">{message}</p>}
      {uncertain && <p>Please call {business.phoneDisplay} to confirm receipt before sending another request.</p>}
    </form>
  );
}
