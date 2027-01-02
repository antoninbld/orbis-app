import { useEffect, useRef, useState } from "react";
import { media, remote } from "./device.js";

export default function Media({ src, alt, ...props }) {
  const ref = useRef();
  const [loaded, set] = useState(null);
  useEffect(() => {
    if (!remote(src)) return;
    let active = true,
      object;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        media(src)
          .then((blob) => {
            if (!active) return;
            object = URL.createObjectURL(blob);
            set({ src, object });
          })
          .catch(() => {
            if (active) set({ src, error: true });
          });
      },
      { rootMargin: "160px" },
    );
    observer.observe(ref.current);
    return () => {
      active = false;
      observer.disconnect();
      if (object) URL.revokeObjectURL(object);
    };
  }, [src]);
  const current = loaded?.src === src ? loaded : null;
  return (
    <img
      {...props}
      ref={ref}
      alt={current?.error ? `Image indisponible · ${alt}` : alt}
      src={remote(src) ? current?.object : src}
    />
  );
}
