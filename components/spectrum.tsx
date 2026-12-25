import { GlassButton, type GlassButtonProps } from "@zakisheriff/liquid-glass";

/** A glass button filled with moving heat. The paint is the button's own, so it travels with it when dragged. */
export const Spectrum = (props: GlassButtonProps) => <GlassButton {...props} variant="clear" className="spectrum" />;
