import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "./Icon";

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

export function statusClass(value: string) {
  return `status-${value.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function StatusLabel({ value, compact = false }: { value: string; compact?: boolean }) {
  return (
    <span className={`status-label ${statusClass(value)} ${compact ? "status-compact" : ""}`.trim()}>
      <span className="status-dot" aria-hidden="true" />
      {value}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Page header                                                         */
/* ------------------------------------------------------------------ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div className="page-heading-copy">
        {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
        <h1 data-page-title tabIndex={-1}>
          {title}
        </h1>
        {description && <p>{description}</p>}
        {meta && <div className="page-meta">{meta}</div>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export function EmptyState({
  title,
  message,
  icon = "inbox",
  action,
  compact = false,
}: {
  title: string;
  message: string;
  icon?: IconName;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`empty ${compact ? "empty-compact" : ""}`.trim()}>
      <span className="empty-icon">
        <Icon name={icon} size={20} />
      </span>
      <strong>{title}</strong>
      <p>{message}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

/** Backwards-compatible alias used by older workspace panels. */
export function Empty({ title, message }: { title: string; message: string }) {
  return <EmptyState title={title} message={message} />;
}

/* ------------------------------------------------------------------ */
/* Tooltip — adapted from React Bits WarmTooltip                       */
/* ------------------------------------------------------------------ */

let warmUntil = 0;

export function Tooltip({ label, children }: { label: string; children: ReactElement }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef<number | null>(null);

  const show = () => {
    if (timer.current) window.clearTimeout(timer.current);
    const delay = Date.now() < warmUntil ? 0 : 420;
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    warmUntil = Date.now() + 650;
    setOpen(false);
  };
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  if (!isValidElement(children)) return children;

  const trigger = cloneElement(children as ReactElement<Record<string, unknown>>, {
    "aria-describedby": open ? id : undefined,
    onPointerEnter: show,
    onPointerLeave: hide,
    onFocus: show,
    onBlur: hide,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        hide();
      }
    },
  });

  return (
    <span className="tip-wrap">
      {trigger}
      {open && (
        <span role="tooltip" id={id} className="tip">
          {label}
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Confirmation dialog                                                 */
/* ------------------------------------------------------------------ */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => cancelRef.current?.focus(), 20);

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = bodyOverflow;
      previous.current?.focus();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <div
        ref={dialogRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <span className={`dialog-icon ${tone === "danger" ? "dialog-icon-danger" : ""}`.trim()}>
          <Icon name={tone === "danger" ? "alert" : "check"} size={20} />
        </span>
        <h2 id={titleId}>{title}</h2>
        <div id={descriptionId} className="dialog-description">
          {description}
        </div>
        <div className="dialog-actions">
          <button ref={cancelRef} type="button" className="button button-quiet" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`button ${tone === "danger" ? "button-danger" : "button-primary"}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? <span className="spinner" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Toast — adapted from React Bits SwipeToast                          */
/* ------------------------------------------------------------------ */

export type ToastTone = "success" | "info" | "warning" | "error";

export function Toast({
  message,
  tone = "success",
  duration = 7000,
  onDismiss,
}: {
  message: string;
  tone?: ToastTone;
  duration?: number;
  onDismiss: () => void;
}) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const startY = useRef(0);
  const remaining = useRef(duration);
  const startedAt = useRef(Date.now());
  const timer = useRef<number | null>(null);
  const dismissed = useRef(false);

  const dismiss = () => {
    if (dismissed.current) return;
    dismissed.current = true;
    onDismiss();
  };

  useEffect(() => {
    startedAt.current = Date.now();
    timer.current = window.setTimeout(dismiss, remaining.current);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = () => {
    if (timer.current) window.clearTimeout(timer.current);
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
    setHovered(true);
  };
  const resume = () => {
    if (dismissed.current) return;
    startedAt.current = Date.now();
    timer.current = window.setTimeout(dismiss, remaining.current);
    setHovered(false);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    startY.current = event.clientY;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    pause();
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragY(Math.max(0, event.clientY - startY.current));
  };
  const endDrag = () => {
    if (!dragging) return;
    setDragging(false);
    if (dragY > 64) dismiss();
    else {
      setDragY(0);
      resume();
    }
  };

  const icon: IconName = tone === "error" || tone === "warning" ? "alert" : tone === "info" ? "message" : "check";

  return (
    <div
      className={`toast toast-${tone} ${dragging ? "toast-dragging" : ""} ${hovered ? "toast-paused" : ""}`.trim()}
      role={tone === "error" ? "alert" : "status"}
      style={{ transform: dragY ? `translateY(${dragY}px)` : undefined, opacity: dragY ? Math.max(0.35, 1 - dragY / 160) : 1 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={pause}
      onPointerLeave={() => { if (!dragging) resume(); }}
      onFocus={pause}
      onBlur={(event) => {
        if (!dragging && !event.currentTarget.contains(event.relatedTarget as Node | null)) resume();
      }}
    >
      <span className="toast-icon">
        <Icon name={icon} size={17} />
      </span>
      <span className="toast-message">{message}</span>
      <button className="toast-close" type="button" aria-label="Dismiss message" onClick={dismiss}>
        <Icon name="close" size={15} />
      </button>
      <span className="toast-fuse" aria-hidden="true">
        <span style={{ animationDuration: `${duration}ms`, animationPlayState: hovered || dragging ? "paused" : "running" }} />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Completion control — adapted from React Bits SpringCheck            */
/* ------------------------------------------------------------------ */

export function CompletionButton({
  label = "Mark complete",
  doneLabel = "Completed",
  onComplete,
  compact = false,
}: {
  label?: string;
  doneLabel?: string;
  onComplete: () => void;
  compact?: boolean;
}) {
  const [state, setState] = useState<"idle" | "finishing" | "done">("idle");
  const timeout = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeout.current) window.clearTimeout(timeout.current);
    },
    [],
  );

  const act = () => {
    if (state !== "idle") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setState("done");
      onComplete();
      return;
    }
    setState("finishing");
    timeout.current = window.setTimeout(() => {
      setState("done");
      onComplete();
    }, 260);
  };

  return (
    <button
      type="button"
      className={`spring-check ${compact ? "spring-check-compact" : ""} is-${state}`.trim()}
      onClick={act}
      disabled={state !== "idle"}
      aria-label={state === "done" ? doneLabel : label}
    >
      <span className="spring-check-box" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path className="spring-check-tick" d="m5 12.5 4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="spring-check-fill" />
      </span>
      <span>{state === "done" ? doneLabel : label}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* List helpers                                                        */
/* ------------------------------------------------------------------ */

export function staggerStyle(index: number, step = 24): CSSProperties {
  return { "--i": index, animationDelay: `${Math.min(index, 10) * step}ms` } as CSSProperties;
}

export function useRovingList<K extends HTMLElement>() {
  const ref = useRef<K>(null);
  const onKeyDown = (event: KeyboardEvent<K>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]'),
    );
    if (!items.length) return;
    const currentIndex = items.findIndex((item) => item === document.activeElement);
    if (currentIndex < 0) return;
    const nextIndex =
      event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : event.key === "ArrowUp"
          ? (currentIndex - 1 + items.length) % items.length
          : event.key === "Home"
            ? 0
            : items.length - 1;
    event.preventDefault();
    items[nextIndex].focus();
  };
  return { ref, onKeyDown };
}
