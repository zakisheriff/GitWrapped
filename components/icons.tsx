const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The Atom's mark on its own, with no background. */
export const Mark = () => <img className="atom" src="/atom-mark.webp" alt="" width={145} height={160} draggable={false} />;
export const Back = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" {...line} /></svg>;
export const Down = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" {...line} /></svg>;
export const Sound = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500Z" {...line} />
    {on ? <path d="M15.500 9a4.500 4.500 0 0 1 0 6m2.500-8.500a8 8 0 0 1 0 11" {...line} /> : <path d="m16 9.500 5 5m0-5-5 5" {...line} />}
  </svg>
);
export const Equalizer = ({ on }: { on: boolean }) => (
  <span className="eq" data-on={on} aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
);
export const Cross = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10m0-10L7 17" {...line} /></svg>;
