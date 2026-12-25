import { GlassButton, type GlassButtonProps } from "@zakisheriff/liquid-glass";

type Props = GlassButtonProps & { /** Working on it: the heat speeds up and further clicks do nothing. */ busy?: boolean };

/** A glass button filled with moving heat. The paint is the button's own, so it travels with it when dragged. */
export const Spectrum = ({ busy = false, className = "", ...props }: Props) => (
  <GlassButton {...props} variant="clear" className={`spectrum ${busy ? "busy" : ""} ${className}`} aria-busy={busy} />
);
