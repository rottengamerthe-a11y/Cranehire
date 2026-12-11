import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";
import "./GradualBlur.css";

/**
 * GradualBlur — adapted from React Bits (reactbits.dev/animations/gradual-blur).
 * TypeScript + CSS variant, copied by hand per the official installation guide.
 * Trimmed to the props CraneHireDESK uses; no extra dependencies.
 */
export type GradualBlurPosition = "top" | "bottom" | "left" | "right";

export interface GradualBlurProps {
  position?: GradualBlurPosition;
  target?: "parent" | "page";
  height?: string | number;
  width?: string | number;
  strength?: number;
  layers?: number;
  opacity?: number;
  saturation?: number;
  autoHide?: boolean;
  container?: Element | string | RefObject<Element | null> | null;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const toLength = (value: string | number) => (typeof value === "number" ? `${value}px` : value);
const DIRECTIONS: Record<GradualBlurPosition, string> = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
};

function findScroller(
  container: GradualBlurProps["container"],
  root: HTMLElement,
  target: "parent" | "page",
  vertical: boolean,
): Element | Window | null {
  if (container) {
    if (typeof container === "string") return document.querySelector(container);
    return "current" in container ? container.current : container;
  }
  if (target === "page") return window;
  const parent = root.parentElement;
  if (!parent) return null;
  const scrolls = (node: Element) => {
    const style = getComputedStyle(node);
    return /(auto|scroll|overlay)/.test(vertical ? style.overflowY : style.overflowX);
  };
  const sibling = Array.from(parent.children).find((child) => child !== root && scrolls(child));
  return sibling || (scrolls(parent) ? parent : null);
}

export function GradualBlur({
  position = "bottom",
  target = "parent",
  height = "6rem",
  width,
  strength = 2,
  layers = 6,
  opacity = 1,
  saturation = 1,
  autoHide = false,
  container,
  zIndex = 20,
  className = "",
  style,
}: GradualBlurProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const edge = position;
  const vertical = edge === "top" || edge === "bottom";

  const stack = useMemo(() => {
    const count = Math.min(Math.max(Math.round(layers) || 1, 1), 12);
    const maxBlur = Math.max(strength, 0) * 10;
    const level = (u: number) => {
      const t = clamp01(u);
      return maxBlur * ((Math.pow(2, 4 * t) - 1) / 15);
    };
    const boost = Math.pow(Math.max(saturation, 0), 1 / count);
    const direction = DIRECTIONS[edge];
    const steps: CSSProperties[] = [];
    for (let i = 0; i < count; i += 1) {
      const from = level(i / count);
      const to = level((i + 1) / count);
      const radius = Math.sqrt(Math.max(to * to - from * from, 0));
      const filter = [
        `blur(calc(${radius.toFixed(3)}px * var(--gradual-blur-reveal, 1)))`,
        boost !== 1 ? `saturate(calc(1 + ${(boost - 1).toFixed(4)} * var(--gradual-blur-reveal, 1)))` : "",
      ]
        .filter(Boolean)
        .join(" ");
      const mask = `linear-gradient(${direction}, transparent ${((i / count) * 100).toFixed(2)}%, #000 ${(
        ((i + 1) / count) *
        100
      ).toFixed(2)}%)`;
      steps.push({
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        backdropFilter: filter,
        WebkitBackdropFilter: filter,
        maskImage: mask,
        WebkitMaskImage: mask,
        opacity,
        transition: "backdrop-filter 200ms ease-out, -webkit-backdrop-filter 200ms ease-out",
      });
    }
    return steps;
  }, [layers, strength, saturation, edge, opacity]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (!autoHide) {
      root.style.removeProperty("--gradual-blur-reveal");
      return undefined;
    }
    const scroller = findScroller(container, root, target, vertical);
    if (!scroller) return undefined;
    const element = scroller instanceof Element ? scroller : null;
    const start = edge === "top" || edge === "left";

    const update = () => {
      const offset = element
        ? vertical
          ? element.scrollTop
          : element.scrollLeft
        : vertical
          ? window.scrollY
          : window.scrollX;
      const limit = element
        ? vertical
          ? element.scrollHeight - element.clientHeight
          : element.scrollWidth - element.clientWidth
        : vertical
          ? document.documentElement.scrollHeight - window.innerHeight
          : document.documentElement.scrollWidth - window.innerWidth;
      const box = root.getBoundingClientRect();
      const reach = Math.max(vertical ? box.height : box.width, 1);
      const room = start ? offset : limit - offset;
      root.style.setProperty("--gradual-blur-reveal", clamp01(room / reach).toFixed(3));
    };

    update();
    const source = element ?? window;
    source.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = element && typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (observer && element) {
      observer.observe(element);
      if (element.firstElementChild) observer.observe(element.firstElementChild);
    }
    return () => {
      source.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [autoHide, container, target, edge, vertical]);

  const depth = toLength(vertical ? height : (width ?? height));
  const span = vertical && width != null ? toLength(width) : null;
  const rounded = target !== "page" && !span;
  const corner = (a: GradualBlurPosition, b: GradualBlurPosition) =>
    rounded && (edge === a || edge === b) ? "inherit" : undefined;

  const rootStyle: CSSProperties = {
    position: target === "page" ? "fixed" : "absolute",
    zIndex,
    borderTopLeftRadius: corner("top", "left"),
    borderTopRightRadius: corner("top", "right"),
    borderBottomLeftRadius: corner("bottom", "left"),
    borderBottomRightRadius: corner("bottom", "right"),
    top: edge === "bottom" ? undefined : 0,
    bottom: edge === "top" ? undefined : 0,
    left: edge === "right" ? undefined : 0,
    right: edge === "left" ? undefined : 0,
    height: vertical ? depth : undefined,
    width: vertical ? (span ?? undefined) : depth,
    marginInline: span ? "auto" : undefined,
    ...style,
  };

  return (
    <div ref={rootRef} className={`gradual-blur ${className}`.trim()} style={rootStyle} aria-hidden="true">
      {stack.map((layer, index) => (
        <div key={index} style={layer} />
      ))}
    </div>
  );
}

export default GradualBlur;
