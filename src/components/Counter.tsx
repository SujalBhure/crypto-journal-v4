import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';

interface CounterProps {
  from?: number;
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

const Counter = ({ from = 0, to, duration = 0.7, prefix = '', suffix = '', decimals = 2 }: CounterProps) => {
  const nodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const controls = animate(from, to, {
      duration,
      ease: "easeOut",
      onUpdate(value) {
        node.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
      },
    });

    return () => controls.stop();
  }, [from, to, duration, prefix, suffix, decimals]);

  return <span ref={nodeRef} />;
};

export default Counter;
