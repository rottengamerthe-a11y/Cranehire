import { CSSProperties, KeyboardEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

type SelectMenuProps<T extends string> = {
  id?: string;
  ariaLabel?: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

export function SelectMenu<T extends string>({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  placeholder = "Choose an option",
  className = "",
  disabled = false,
  required = false,
  invalid = false,
  describedBy,
}: SelectMenuProps<T>) {
  const generatedId = useId();
  const triggerId = id ?? `select-${generatedId}`;
  const listId = `${triggerId}-options`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));
  const [menuPosition, setMenuPosition] = useState<CSSProperties>({});
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const isDisabled = disabled || options.length === 0;

  const findEnabledIndex = (start: number, direction: 1 | -1) => {
    for (let index = start; index >= 0 && index < options.length; index += direction) {
      if (!options[index].disabled) return index;
    }
    return -1;
  };

  const positionMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 210), window.innerWidth - 16);
    const maxHeight = Math.min(280, window.innerHeight - 16);
    const estimatedHeight = Math.min(options.length * 38 + 8, maxHeight);
    const opensAbove = window.innerHeight - rect.bottom < estimatedHeight + 8 && rect.top > estimatedHeight + 8;

    setMenuPosition({
      position: "fixed",
      top: opensAbove ? Math.max(8, rect.top - estimatedHeight - 5) : Math.min(rect.bottom + 5, window.innerHeight - estimatedHeight - 8),
      left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
      width,
    });
  }, [options.length]);

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const chooseOption = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    closeMenu(true);
  };

  const openMenu = (index = selectedIndex >= 0 ? selectedIndex : 0) => {
    const enabledIndex = findEnabledIndex(index, 1);
    if (enabledIndex < 0) return;
    setActiveIndex(enabledIndex);
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    positionMenu();
    const option = optionRefs.current[activeIndex];
    if (!option) return;
    option.focus({ preventScroll: true });
    const list = menuRef.current;
    if (!list) return;
    // Scroll only the list, never the document: the list is portalled and is
    // still at its default body position on the first render, so a native
    // scrollIntoView would scroll the page behind the dropdown.
    const optionTop = option.offsetTop;
    const optionBottom = optionTop + option.offsetHeight;
    if (optionTop < list.scrollTop) list.scrollTop = optionTop;
    else if (optionBottom > list.scrollTop + list.clientHeight) list.scrollTop = optionBottom - list.clientHeight;
  }, [activeIndex, open, positionMenu]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("scroll", positionMenu, true);
    window.addEventListener("resize", positionMenu);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("scroll", positionMenu, true);
      window.removeEventListener("resize", positionMenu);
    };
  }, [open, positionMenu]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu();
    }
  };

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    let nextIndex = -1;
    if (event.key === "ArrowDown") nextIndex = findEnabledIndex(index + 1, 1);
    else if (event.key === "ArrowUp") nextIndex = findEnabledIndex(index - 1, -1);
    else if (event.key === "Home") nextIndex = findEnabledIndex(0, 1);
    else if (event.key === "End") nextIndex = findEnabledIndex(options.length - 1, -1);
    else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      chooseOption(index);
    } else if (event.key === "Tab") {
      closeMenu();
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      setActiveIndex(nextIndex);
    }
  };

  return <span className={`select-menu ${className}`}>
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      className="select-menu-trigger"
      role="combobox"
      aria-label={ariaLabel}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-haspopup="listbox"
      aria-controls={listId}
      aria-expanded={open}
      data-value={value.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
      disabled={isDisabled}
      onClick={() => open ? closeMenu() : openMenu()}
      onKeyDown={handleTriggerKeyDown}
    >
      <span className="select-menu-value">{selectedOption?.label ?? placeholder}</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
    {open && createPortal(
      <div ref={menuRef} id={listId} className="select-menu-list" role="listbox" aria-label={ariaLabel} style={menuPosition}>
        {options.map((option, index) => <div
          key={option.value}
          ref={(element) => { optionRefs.current[index] = element; }}
          id={`${listId}-${index}`}
          className={`select-menu-option ${index === activeIndex ? "active" : ""}`.trim()}
          role="option"
          aria-selected={option.value === value}
          aria-disabled={option.disabled || undefined}
          tabIndex={!option.disabled && index === activeIndex ? 0 : -1}
          onClick={(event) => {
            event.preventDefault();
            chooseOption(index);
          }}
          onKeyDown={(event) => handleOptionKeyDown(event, index)}
        >
          <span>{option.label}</span>
          {option.value === value && <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
            <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>}
        </div>)}
      </div>,
      document.body,
    )}
  </span>;
}
