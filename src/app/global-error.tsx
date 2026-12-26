"use client";

import "./globals.css";
import {
  ErrorScreen,
  type ErrorScreenProps,
} from "@/components/layout/error-screen";
import { fontVariables } from "@/lib/fonts";

/** Replaces the root layout when the layout itself fails. */
export default function GlobalError(props: ErrorScreenProps) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-void text-polar antialiased">
        <title>Something went wrong</title>
        <ErrorScreen {...props} />
      </body>
    </html>
  );
}
