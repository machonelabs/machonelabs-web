/**
 * Full-screen "one scroll = one page" mode. Used on screens big enough to show
 * each chapter in a single viewport; phones and reduced-motion users keep normal
 * scrolling. Kept as a string so the inline head script can use it before paint.
 */
export const PAGED_QUERY = "(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

/** Inline, pre-paint: tag <html> so the homepage lays out as pages without a flash. */
export const pagedScript = `(function(){try{var p=location.pathname.split("/").filter(Boolean);if(p.length===1&&matchMedia(${JSON.stringify(PAGED_QUERY)}).matches)document.documentElement.classList.add("paged");}catch(e){}})();`;

export const isPaged = () => typeof document !== "undefined" && document.documentElement.classList.contains("paged");
