import type { Topic } from "./content";

/** What the page to get in touch from says. The address, the stamps and the title are in content.ts. */
export const letter = {
  full: "That’s as much as this letter can hold. Send the rest in your mail.",
  text: "Interesting brief? Strange question? Ambitious business? *We’d like to hear about it.*",
  dear: "Dear ShopOS,",
  /** The letter around its blanks; `more` is only read out. */
  name: { before: "My name is", hint: "your name", missing: "We need a name to write back to." },
  company: { before: "from", more: "company or website", hint: "your company or website", missing: "Tell us your company, or its website." },
  kinds: { before: "We’re", brand: "a brand", agency: "an agency", founder: "a company that might join you", other: "just curious" } satisfies Record<Topic | "before", string>,
  note: { before: "We’d love to", hint: "launch something, fix something, try something strange…", founder: "tell you what we’ve built, and what we want next…", os: "set up our OS." },
  email: { before: "Write back to me at", hint: "you@company.com", missing: "We need an email to write back to.", wrong: "That email doesn’t look right. It should be like alex@studio.com." },
  send: "Open this in my mail",
  how: "Your mail app opens with this letter in it. You press send there.",
  sent: "Nearly there. Your letter is in your mail app, and still needs you to press send.",
  copy: "Or copy the letter",
  refused: "That didn’t copy. Please write to hi@shopos.ai.",
  copied: "Copied. Paste it into a mail to hi@shopos.ai.",
};
