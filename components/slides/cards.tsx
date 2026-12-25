import { GlassButton } from "@zakisheriff/liquid-glass";
import { useEffect, useRef, useState } from "react";
import { shareSpec, type ShareKind } from "@/lib/share";
import { shareImage } from "@/lib/share-image";
import type { SlideProps } from "../deck";
import { useSlide } from "../slide";

export function Cards({ wrapped, share }: SlideProps) {
  const { active } = useSlide();
  const kinds: ShareKind[] = ["summary", "status", "total"];
  if (wrapped.languages.length) kinds.push("languages");
  if (wrapped.repos.length) kinds.push("repos");
  const [images, setImages] = useState<Partial<Record<ShareKind, string>>>({});
  const [at, setAt] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const list = kinds.join();

  useEffect(() => {
    if (!active) return;
    let live = true;
    const urls: string[] = [];
    (async () => {
      for (const kind of list.split(",") as ShareKind[]) {
        const blob = await shareImage(shareSpec(kind, wrapped), wrapped.year).catch(() => null);
        if (!live) return;
        if (!blob) continue;
        const url = URL.createObjectURL(blob);
        urls.push(url);
        setImages((before) => ({ ...before, [kind]: url }));
      }
    })();
    return () => {
      live = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
      setImages({});
    };
  }, [active, list, wrapped]);

  const onScroll = () => {
    const { scrollLeft, children } = rail.current!;
    const step = (children[1] as HTMLElement).offsetLeft - (children[0] as HTMLElement).offsetLeft;
    setAt(Math.min(Math.round(scrollLeft / step), kinds.length - 1));
  };
  const show = (index: number) => {
    rail.current!.children[index].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <div className="center gallery">
      <h2 className="title small">Your {wrapped.year} in cards</h2>
      <div className="rail" ref={rail} onScroll={onScroll}>
        {kinds.map((kind, index) => {
          const { eyebrow, headline, note } = shareSpec(kind, wrapped);
          return (
            <button key={kind} className="shot" data-on={index === at} onClick={() => show(index)} aria-label={`${eyebrow}: ${headline}. ${note}`}>
              {images[kind] && <img src={images[kind]} alt="" draggable={false} />}
            </button>
          );
        })}
      </div>
      <div className="dots" role="group" aria-label="Choose a card">
        {kinds.map((kind, index) => <button key={kind} aria-label={`Card ${index + 1}`} aria-pressed={index === at} onClick={() => show(index)} />)}
      </div>
      <GlassButton variant="filled" tint="#fff" size="lg" className="light" onClick={() => share(kinds[at])}>Share this card</GlassButton>
    </div>
  );
}
