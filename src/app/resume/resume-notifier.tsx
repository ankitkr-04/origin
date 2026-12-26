"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Notification } from "@/components/ui/notification";

export function ResumeNotifier() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "not_found") {
      setMessage("That resume could not be found. Pick one below.");
      // Clear the error parameter from the URL immediately without scrolling or reloading
      router.replace("/resume", { scroll: false });
    }
  }, [searchParams, router]);

  return (
    <div role="status" className="mx-auto max-w-4xl px-5 md:px-8">
      {message ? (
        <div className="pt-6">
          <Notification message={message} onDismiss={() => setMessage(null)} />
        </div>
      ) : null}
    </div>
  );
}
