"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Safari on iPhone shows a page under its bars only when the page is taller than the screen and
 * already scrolled a little. Otherwise it paints them in a colour of its own. So there the page gets
 * a margin above and below (--lead and --foot), stays parked between them, and scrolls in here.
 */
const PARK = `(function(){
  var root=document.documentElement,lead=function(){return parseFloat(getComputedStyle(root).getPropertyValue("--lead"))||0};
  var typing=function(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=="checkbox"};
  var park=function(){var y=lead();if(y&&!typing()&&Math.abs(scrollY-y)>.5)scrollTo(0,y)};
  if(lead())history.scrollRestoration="manual";
  ["scroll","resize","pageshow","load"].forEach(function(name){addEventListener(name,park)});
  addEventListener("focusout",function(){setTimeout(park,60)});
  park();
})()`;

export function Screen({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => { box.current!.scrollTop = 0; }, [path]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PARK }} />
      <div ref={box} className="screen">{children}</div>
    </>
  );
}
