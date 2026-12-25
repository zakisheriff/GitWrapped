type Props = { second: boolean; children: [string, string] };

/** Two pieces of text in one spot. They cross-fade and nothing around them moves. */
export const Swap = ({ second, children }: Props) => (
  <span className="swap">
    {children.map((text, index) => {
      const shown = Number(second) === index;
      return <span key={index} data-show={shown} aria-hidden={!shown}>{text}</span>;
    })}
  </span>
);
