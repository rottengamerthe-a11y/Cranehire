import type { ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * StepFlow — adapted from the React Bits Stepper interaction pattern
 * (reactbits.dev/components/stepper). Rebuilt without @hugeicons or motion so
 * it fits the existing dependency budget. Only visited steps are clickable;
 * the rail announces the current step and honours reduced-motion preferences.
 */
export type StepDefinition = {
  id: string;
  label: string;
  description?: string;
};

export function StepFlow({
  steps,
  current,
  furthest,
  onSelect,
  ariaLabel = "Form progress",
}: {
  steps: StepDefinition[];
  current: number;
  /** Highest step index the user has reached. Defaults to the current step. */
  furthest?: number;
  onSelect?: (index: number) => void;
  ariaLabel?: string;
}) {
  const reachable = furthest ?? current;
  return (
    <nav className="step-flow" aria-label={ariaLabel}>
      <ol>
        {steps.map((step, index) => {
          const state = index < current ? "complete" : index === current ? "current" : "upcoming";
          const canVisit = Boolean(onSelect) && index <= reachable && index !== current;
          return (
            <li key={step.id} className={`step step-${state}`}>
              {canVisit ? (
                <button type="button" className="step-button" onClick={() => onSelect?.(index)} aria-label={`Go to step ${index + 1}: ${step.label}`}>
                  <StepMarker index={index} state={state} />
                  <StepCopy step={step} index={index} />
                </button>
              ) : (
                <span className="step-button" aria-current={index === current ? "step" : undefined}>
                  <StepMarker index={index} state={state} />
                  <StepCopy step={step} index={index} />
                </span>
              )}
              {index < steps.length - 1 && <span className="step-line" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StepMarker({ index, state }: { index: number; state: string }) {
  return (
    <span className="step-marker" aria-hidden="true">
      {state === "complete" ? <Icon name="check" size={14} strokeWidth={2.1} /> : <span>{index + 1}</span>}
    </span>
  );
}

function StepCopy({ step, index }: { step: StepDefinition; index: number }) {
  return (
    <span className="step-copy">
      <span className="step-index">Step {index + 1}</span>
      <strong>{step.label}</strong>
      {step.description && <small>{step.description}</small>}
    </span>
  );
}

/**
 * Wrapper that fades a step panel in without delaying input. The key on the
 * parent forces a remount so the animation only runs on step changes.
 */
export function StepPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`step-panel ${className}`.trim()}>{children}</div>;
}
