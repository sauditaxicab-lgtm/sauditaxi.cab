"use client";

import { useEffect } from "react";

/** Keeps <html lang/dir> in step while the visitor is inside /ar, and restores it on leaving. */
export function ArDocumentDir() {
  useEffect(() => {
    const html = document.documentElement;
    html.lang = "ar";
    html.dir = "rtl";
    return () => {
      html.lang = "en";
      html.dir = "ltr";
    };
  }, []);
  return null;
}
