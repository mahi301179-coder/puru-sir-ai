import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function scrollToHash(hash: string) {
  const id = hash.replace(/^#/, "");
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ScrollToHash() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    // Wait for route content to render before scrolling.
    let tries = 0;
    const maxTries = 20;

    const tick = () => {
      tries += 1;
      const id = hash.replace(/^#/, "");
      const el = document.getElementById(id);
      if (el) {
        scrollToHash(hash);
        return;
      }
      if (tries >= maxTries) return;
      window.setTimeout(tick, 50);
    };

    tick();
  }, [hash]);

  return null;
}

