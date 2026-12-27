type Props = { login: string; src: string | null; won?: boolean; className?: string };

/** A GitHub profile picture. The initial sits underneath, in case the picture never arrives. */
export const Avatar = ({ login, src, won = false, className = "" }: Props) => (
  <span className={`avatar ${className}`} data-won={won}>
    <span aria-hidden="true">{login[0].toUpperCase()}</span>
    {src && <img src={src} crossOrigin="anonymous" alt="" width={240} height={240} draggable={false} />}
  </span>
);
