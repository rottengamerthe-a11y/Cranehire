/**
 * Aceternity UI — Animated Tooltip
 * Source: https://ui.aceternity.com/components/animated-tooltip
 * Component code: https://ui.aceternity.com/components/animated-tooltip (components/ui/animated-tooltip.tsx)
 *
 * Adapted for CraneHireDESK. The original is an avatar group with a pointer
 * tilt; this version keeps the spring/scale/y reveal but attaches it to any
 * button, adds focus and Escape handling, and does not track pointer movement.
 * Aceternity components are distributed for copy-paste use under the terms on
 * their site; the implementation below is the adapted local source.
 */
import {
  cloneElement,
  isValidElement,
  useId,
  useState,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function AnimatedTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactElement;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  if (!isValidElement(children)) return children;

  const trigger = cloneElement(children as ReactElement<Record<string, unknown>>, {
    "aria-describedby": open ? id : undefined,
    onPointerEnter: () => setOpen(true),
    onPointerLeave: () => setOpen(false),
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") setOpen(false);
    },
  });

  return (
    <span className="aceternity-tooltip-wrap">
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            id={id}
            className="aceternity-tooltip"
            initial={reduced ? false : { opacity: 0, y: 5, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
