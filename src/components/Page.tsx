import type { ReactNode } from "react";

/**
 * One full-screen page of the homepage story. In paged mode it fills the
 * viewport; if its content is ever taller, it scrolls inside before moving on.
 */
export function Page({ label, steps = 1, bleed = false, children }: { label: string; steps?: number; bleed?: boolean; children: ReactNode }) {
  return (
    <div className="page" data-label={label} data-steps={steps}>
      {bleed ? (
        children
      ) : (
        <div className="page-scroll">
          <div className="page-inner">{children}</div>
        </div>
      )}
    </div>
  );
}
