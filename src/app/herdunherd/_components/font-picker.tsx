"use client";

import { useEffect } from "react";
import type { BodyFont, HeadlineFont } from "./fonts";

// v2: Funnel Display became the default, so older picks are dropped.
export const FONT_KEY = "hu-font-v3";
export const BODY_KEY = "hu-body";

/** Apply the headline and body fonts picked on the type page (stored in this browser only). */
export function FontPicker() {
  useEffect(() => {
    const root = document.documentElement;
    const head = localStorage.getItem(FONT_KEY);
    const body = localStorage.getItem(BODY_KEY);
    if (head) root.dataset.huFont = head;
    if (body) root.dataset.huBody = body;
  }, []);
  return null;
}

export function pickFont(key: HeadlineFont) {
  localStorage.setItem(FONT_KEY, key);
  document.documentElement.dataset.huFont = key;
}

export function pickBody(key: BodyFont) {
  localStorage.setItem(BODY_KEY, key);
  document.documentElement.dataset.huBody = key;
}
