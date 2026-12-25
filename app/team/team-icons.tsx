export function TeamIcon({ name }: { name: string }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (name === "phone") return <svg {...common}><path d="M5.2 3.6 3.5 5.3c-1.6 1.6 1 6.7 5 10.7 4 4 9.1 6.6 10.7 5l1.7-1.7a1.4 1.4 0 0 0 0-2l-3-3a1.4 1.4 0 0 0-2 0l-1.2 1.2a16.1 16.1 0 0 1-6.2-6.2l1.2-1.2a1.4 1.4 0 0 0 0-2l-3-3a1.4 1.4 0 0 0-2 .5Z"/></svg>;
  if (name === "sms") return <svg {...common}><path d="M21 11a8 8 0 0 1-8 8H9l-5 3v-5a8 8 0 1 1 17-6Z"/><path d="M8 10h8M8 14h5"/></svg>;
  if (name === "email") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  if (name === "contact") return <svg {...common}><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9" r="2.6"/><path d="M7.5 16.5c.5-2.6 2.2-4 4.5-4s4 1.4 4.5 4"/></svg>;
  if (name === "instagram") return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.8h.01" strokeWidth="3"/></svg>;
  if (name === "google") return <svg {...common}><path d="M20.3 12.2H12m8.3 0v1c-.5 4.4-3.9 7.8-8.3 7.8a9 9 0 1 1 6.4-15.4"/><path d="M20.3 12.2V11"/></svg>;
  if (name === "yelp") return <svg {...common} stroke="none" fill="currentColor"><path d="M10.1 13.2 3.2 10.9c-.7-.2-1.1.3-1 1l.5 3.8c.1.7.6.9 1.2.7l6.2-1.5c.9-.3 1-1.4 0-1.7Zm2.3-1.7L10 3.1c-.2-.7-.8-.9-1.4-.5L5 4.9c-.6.4-.6 1-.1 1.5l6 6.2c.8.7 1.8-.1 1.5-1.1Zm2.8 1.1 5.6-2.5c.6-.3.7-.9.2-1.4l-2.6-2.5c-.5-.5-1.1-.3-1.4.3l-3.1 5c-.5.8.4 1.5 1.3 1.1Zm-.2 2.6 6.8 2.3c.6.2.7.8.3 1.3l-2.4 3c-.4.5-1 .5-1.4 0l-4.7-5.2c-.7-.7.4-1.7 1.4-1.4Zm-2.7 1.7-.5 6c-.1.7-.6.9-1.2.6l-3.5-1.7c-.6-.3-.7-.8-.3-1.3l4-4.6c.6-.7 1.6 0 1.5 1Z"/></svg>;
  if(name==="share") return <svg {...common}><path d="M12 15V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>;
  return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6"/></svg>;
}
