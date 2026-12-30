"use client";

import { useEffect } from "react";

/** The name of the page nobody finds: an address with no page is only known to have none after its head has been sent. */
export function Lost() {
  useEffect(() => {
    document.title = "Page not found · ShopOS";
  }, []);
  return null;
}
