const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A branch leaving and coming home: the shape of a year of commits. */
export const Mark = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="16" fill="#fff" />
    <path d="M11 9v14M11 18c0-5 10-2 10-8" fill="none" stroke="#1c1c1d" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="11" cy="9" r="3" fill="#1c1c1d" />
    <circle cx="11" cy="23" r="3" fill="#1c1c1d" />
    <circle cx="21" cy="10" r="3" fill="#1c1c1d" />
  </svg>
);
export const Back = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" {...line} /></svg>;
export const Down = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" {...line} /></svg>;
export const Sound = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500Z" {...line} />
    {on ? <path d="M15.500 9a4.500 4.500 0 0 1 0 6m2.500-8.500a8 8 0 0 1 0 11" {...line} /> : <path d="m16 9.500 5 5m0-5-5 5" {...line} />}
  </svg>
);
