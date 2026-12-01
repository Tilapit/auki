/**
 * `theme-color`: the colour a browser gives its own strip behind the status bar, where it goes
 * by that. Whatever lies at the top of the screen claims it for as long as it lies there; the
 * last to come wins, and without a claim it is the page's own (app/[locale]/layout.tsx).
 *
 * Safari has not gone by it since iOS 26: it takes the strip's colour from what is pinned to
 * that edge of the page (see TopEdge, and `edgeTop` in DuskScene).
 */
const claims: { colour: string }[] = [];
let own: string[] | undefined;

function apply() {
  const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
  own ??= metas.map((meta) => meta.content);
  const colour = claims.at(-1)?.colour;
  metas.forEach((meta, index) => (meta.content = colour ?? own?.[index] ?? meta.content));
}

/** Returns what gives the claim back. */
export function claimThemeColour(colour: string): () => void {
  const claim = { colour };
  claims.push(claim);
  apply();
  return () => {
    claims.splice(claims.indexOf(claim), 1);
    apply();
  };
}
