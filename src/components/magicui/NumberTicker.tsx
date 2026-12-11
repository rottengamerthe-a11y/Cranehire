/**
 * Magic UI — NumberTicker
 * Source: https://magicui.design/docs/components/number-ticker
 * Registry: https://magicui.design/r/number-ticker.json
 *
 * Adapted for CraneHireDESK: no Tailwind `cn`, en-GB formatting, reduced-motion
 * support, and a caller-controlled accessible fallback. The registry source is
 * MIT licensed by Magic UI.
 */
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";

interface NumberTickerProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  value: number;
  startValue?: number;
  direction?: "up" | "down";
  delay?: number;
  decimalPlaces?: number;
  /** Count up when scrolled into view (default), or animate on value changes. */
  animateOnView?: boolean;
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  animateOnView = true,
  className,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const motionValue = useMotionValue(animateOnView ? (direction === "down" ? value : startValue) : value);
  const springValue = useSpring(motionValue, { damping: 60, stiffness: 100 });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  const format = (latest: number) => {
    const safe = Math.max(0, latest);
    return new Intl.NumberFormat("en-GB", {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    }).format(Number(safe.toFixed(decimalPlaces)));
  };

  useEffect(() => {
    if (!animateOnView) {
      if (reduced) {
        if (ref.current) ref.current.textContent = format(value);
        return undefined;
      }
      motionValue.set(value);
      return undefined;
    }
    if (!isInView) return undefined;
    if (reduced) {
      if (ref.current) ref.current.textContent = format(value);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      motionValue.set(direction === "down" ? startValue : value);
    }, delay * 1000);
    return () => window.clearTimeout(timer);
    // `format` is intentionally derived from decimalPlaces only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionValue, isInView, delay, value, direction, startValue, reduced, decimalPlaces, animateOnView]);

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (ref.current) ref.current.textContent = format(latest);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [springValue, decimalPlaces],
  );

  return (
    <span
      ref={ref}
      className={`number-ticker ${className ?? ""}`.trim()}
      {...props}
    >
      {reduced || !animateOnView ? format(value) : startValue}
    </span>
  );
}
