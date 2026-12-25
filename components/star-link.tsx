import { GlassButton } from "@zakisheriff/liquid-glass";
import { SITE } from "@/lib/site";

/** The pill in the top right corner, the same as on The Atom's other sites. */
export const StarLink = () => (
  <div className="star-link"><GlassButton href={SITE.repository} target="_blank" rel="noopener noreferrer" variant="clear">Star on GitHub</GlassButton></div>
);
