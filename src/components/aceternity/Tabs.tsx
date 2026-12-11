/**
 * Aceternity UI — Tabs
 * Source: https://ui.aceternity.com/components/tabs
 * Component code: https://ui.aceternity.com/components/tabs (components/ui/tabs.tsx)
 *
 * Adapted for CraneHireDESK as a controlled filter rail. The original moves the
 * selected tab to the start of the list and fades whole panels; this version
 * keeps the shared-layout spring pill, exposes the selection to React state,
 * uses filter semantics (`aria-pressed`) and never reorders the options.
 */
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

export type TabOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const layoutId = useId();
  const reduced = useReducedMotion();

  return (
    <div className="aceternity-tabs" role="group" aria-label={label}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            className={`aceternity-tab ${active ? "is-active" : ""}`.trim()}
            aria-pressed={active}
            onClick={() => onChange(tab.value)}
          >
            {active && (
              <motion.span
                layoutId={reduced ? undefined : layoutId}
                className="aceternity-tab-pill"
                transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span className="aceternity-tab-label">
              {tab.label}
              {typeof tab.count === "number" && <span className="aceternity-tab-count">{tab.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
