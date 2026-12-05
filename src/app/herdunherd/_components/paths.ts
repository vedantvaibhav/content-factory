/** Every herdunherd route lives under /herdunherd inside the Content Factory app. */
export const BASE = "/herdunherd";

export const nav = [
  { label: "Services", href: `${BASE}/services`, shape: "pill" },
  { label: "Work", href: `${BASE}/work`, shape: "box" },
  { label: "Connect", href: `${BASE}/connect`, shape: "pill" },
] as const;

export const connectHref = `${BASE}/connect`;
export const privacyHref = `${BASE}/privacy-policy`;
export const newbizEmail = "newbiz@herdunherd.example";

/** Pages the "/" terminal can open. The rest of its commands change the look of the page. */
export const commands = [
  { cmd: "home", href: BASE },
  { cmd: "services", href: `${BASE}/services` },
  { cmd: "work", href: `${BASE}/work` },
  { cmd: "connect", href: connectHref },
  { cmd: "type", href: `${BASE}/type` },
] as const;
