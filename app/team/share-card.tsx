"use client";
import { useState } from "react";
import { TeamIcon } from "./team-icons";
export function ShareCard({ url, name }: { url: string; name: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    if (navigator.share) {
      try { await navigator.share({title: `${name} | FORMA Design + Build`,url}); setStatus("Link shared."); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setStatus("Link copied."); }
    catch { setStatus("Copy the link below."); }
  }
  return <div className="team-share-controls">
    <button className="team-secondary-button" type="button" onClick={share}><TeamIcon name="share"/> Share contact card</button>
    <p role="status" aria-live="polite">{status}</p>
  </div>;
}
