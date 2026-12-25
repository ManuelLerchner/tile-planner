import { useEffect, useRef } from "react";

/** Calls onReach when the end of the list comes near, before it is visible. */
export default function LoadOnScroll({ onReach }: { onReach: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onReach();
      },
      // The margin only counts from the element that scrolls, not the window.
      { root: element.closest("main"), rootMargin: "400px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [onReach]);

  return <div ref={ref} className="h-px w-px" />;
}
