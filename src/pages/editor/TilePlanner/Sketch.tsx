import { useEffect, useRef } from "react";
import p5 from "./p5";

/** Sets up the canvas and returns what takes over new props. */
export type SketchSetup<Props> = (p5: p5) => (props: Props) => void;

export default function Sketch<Props>({
  sketch,
  ...props
}: Props & { sketch: SketchSetup<Props> }) {
  const container = useRef<HTMLDivElement>(null);
  const update = useRef<(props: Props) => void>();

  useEffect(() => {
    const instance = new p5((p: p5) => {
      update.current = sketch(p);
    }, container.current!);
    return () => {
      update.current = undefined;
      instance.remove();
    };
  }, [sketch]);

  useEffect(() => update.current?.(props as unknown as Props));

  return <div ref={container} />;
}
