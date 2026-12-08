/**
 * Splits text into words that rise into place one after another when an
 * ancestor `.reveal` becomes `.is-shown`. Screen readers get the plain text.
 */
export function SplitWords({ text, offset = 0 }: { text: string; offset?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="word">
              <span style={{ "--i": i + offset } as React.CSSProperties}>{w}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </>
  );
}

export const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Section heading whose words (and accented tail) rise in sequence. */
export function SplitHeading({ h, accent }: { h: string; accent?: string }) {
  return (
    <>
      <SplitWords text={h} />
      {accent && (
        <>
          {" "}
          <span className="accent">
            <SplitWords text={accent} offset={wordCount(h)} />
          </span>
        </>
      )}
    </>
  );
}
