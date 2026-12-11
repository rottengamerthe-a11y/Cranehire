/**
 * Uiverse — Apple-style switch
 * Source: https://uiverse.io/guilhermeyohan/great-snake-42
 *
 * The original is a pure-CSS checkbox switch (MIT, Copyright 2026
 * guilhermeyohan / Guilherme Yohan). Adapted to the CraneHireDESK tokens,
 * native checkbox semantics, a visible focus ring and reduced-motion support.
 */
export function AppleSwitch({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <label className="uiverse-switch" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={descriptionId}
      />
      <span className="uiverse-switch-track" aria-hidden="true">
        <span className="uiverse-switch-thumb" />
      </span>
      <span className="uiverse-switch-copy">
        <strong>{label}</strong>
        {description && <small id={descriptionId}>{description}</small>}
      </span>
    </label>
  );
}
