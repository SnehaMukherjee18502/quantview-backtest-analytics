import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";

export function useCounter(target: number, duration = 1400, delay = 0) {
  const [value, setValue] = useState(0);
  const ref = useRef({ v: 0 });
  useEffect(() => {
    ref.current.v = 0;
    setValue(0);
    const anim = animate(ref.current, {
      v: target,
      duration,
      delay,
      ease: "outExpo",
      onUpdate: () => setValue(ref.current.v),
    });
    return () => {
      anim.pause();
    };
  }, [target, duration, delay]);
  return value;
}
