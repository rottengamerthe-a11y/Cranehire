import type { ReactNode } from "react";

export type IconName =
  | "grid"
  | "inbox"
  | "clock"
  | "crane"
  | "plus"
  | "search"
  | "close"
  | "arrow"
  | "arrow-left"
  | "chevron-right"
  | "chevron-down"
  | "mail"
  | "phone"
  | "pin"
  | "calendar"
  | "note"
  | "document"
  | "check"
  | "alert"
  | "users"
  | "message"
  | "quote"
  | "briefcase"
  | "filter"
  | "send"
  | "sparkle"
  | "external"
  | "trash"
  | "info"
  | "menu";

const paths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.4" />
      <rect x="14" y="3" width="7" height="7" rx="1.4" />
      <rect x="3" y="14" width="7" height="7" rx="1.4" />
      <rect x="14" y="14" width="7" height="7" rx="1.4" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 4h16l2 11v5H2v-5L4 4Z" />
      <path d="M2 14h6l2 3h4l2-3h6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  crane: (
    <>
      <path d="M4 20h17M7 20V6h10M7 8h10l3 3m-7-3v5m7-2v5m-2 0h4m-2 0v4" />
      <path d="M4 6h3M5.5 4v2" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-left": <path d="M19 12H5M11 6l-6 6 6 6" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  "chevron-down": <path d="m5 9 7 7 7-7" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6.4L20.5 7" />
    </>
  ),
  phone: (
    <path d="M7.2 3.5h3l1.4 3.7-2.1 1.5a13.6 13.6 0 0 0 5.8 5.8l1.5-2.1 3.7 1.4v3a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 5.2 5.7a2 2 0 0 1 2-2.2Z" />
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  note: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h6" />
    </>
  ),
  document: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v5h5M9 12h6M9 16h6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  alert: (
    <>
      <path d="M12 3 2.8 20h18.4L12 3Z" />
      <path d="M12 9v5M12 17.4v.1" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.8 20c.4-3.3 2.8-5.4 6.2-5.4s5.8 2.1 6.2 5.4" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 6.1M18.2 14.9c1.8.7 2.8 2.4 3 5.1" />
    </>
  ),
  message: (
    <>
      <path d="M21 12a8.4 8.4 0 0 1-9 8.4 9.2 9.2 0 0 1-3.3-.6L4 21l1.3-4.2A8.4 8.4 0 1 1 21 12Z" />
      <path d="M8 11h8M8 14.5h5" />
    </>
  ),
  quote: (
    <>
      <path d="M5 3h9l5 5v13H5z" />
      <path d="M14 3v5h5M8 11h6M8 15h6M8 18h3" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
    </>
  ),
  filter: <path d="M3 5h18M6 12h12M10 19h4" />,
  send: <path d="m4 4 17 8-17 8 3-8-3-8Zm3 8h14" />,
  sparkle: (
    <>
      <path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9 12 3.5Z" />
      <path d="M19 4v3M17.5 5.5h3" />
    </>
  ),
  external: <path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />,
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8v.1" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export function Icon({ name, size = 18, strokeWidth = 1.7 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
