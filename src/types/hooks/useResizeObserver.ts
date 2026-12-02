
import { useEffect, useRef, useState } from "react";

interface ChartSize {
  width: number;
  height: number;
}

export function useResizeObserver<T extends HTMLElement>() {
  const containerRef = useRef<T>(null);

  const [size, setSize] = useState<ChartSize>({
    width: 0,
    height: 320
  });

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;

      const width = entry.contentRect.width;

      setSize({
        width,
        height: 320
      });
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return {
    containerRef,
    width: size.width,
    height: size.height
  };
}
