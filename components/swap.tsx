type Props = { shown: number; children: string[] };

/** Several pieces of text in one spot. They cross-fade and nothing around them moves. */
export const Swap = ({ shown, children }: Props) => (
  <span className="swap">
    {children.map((text, index) => (
      <span key={index} data-show={shown === index} aria-hidden={shown !== index}>{text}</span>
    ))}
  </span>
);
