/** Chapter marker: "02 ── The cost". The line draws in when its section reveals. */
export function Chapter({ n, label }: { n: number; label: string }) {
  return (
    <span className="chapter">
      <span className="chapter-n">{String(n).padStart(2, "0")}</span>
      <span className="chapter-line" aria-hidden="true" />
      <span className="chapter-label">{label}</span>
    </span>
  );
}
