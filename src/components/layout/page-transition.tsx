import { Suspense, ViewTransition } from "react";
import { PageCurtain } from "@/components/layout/page-curtain";

/** Cross-fades page content on <Link transitionTypes={["nav"]}> navigations. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition
      enter={{ nav: "page-enter", default: "none" }}
      exit={{ nav: "page-exit", default: "none" }}
      default="none"
    >
      <div className="relative min-h-svh overflow-hidden">
        <Suspense fallback={null}>
          <PageCurtain />
        </Suspense>
        {children}
      </div>
    </ViewTransition>
  );
}
