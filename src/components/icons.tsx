/* Hand-drawn inline SVG icon set — single stroke language, 24px grid. */
import type { ReactNode, SVGProps } from "react";

const P: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  bag: (
    <>
      <path d="M6 8h12l1.1 12.2a1.6 1.6 0 0 1-1.6 1.8H6.5a1.6 1.6 0 0 1-1.6-1.8L6 8z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </>
  ),
  heart: <path d="M12 20.4C6.7 17 3.5 13.7 3.5 9.9a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 9.9c0 3.8-3.2 7.1-8.5 10.5z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
    </>
  ),
  home: (
    <>
      <path d="M4 11l8-7 8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2" />
      <path d="M6.5 7l1 12.2A1.8 1.8 0 0 0 9.3 21h5.4a1.8 1.8 0 0 0 1.8-1.8L17.5 7" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  "arrow-left": (
    <>
      <path d="M20 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  chevron: <path d="M6 9l6 6 6-6" />,
  "chevron-r": <path d="M9 6l6 6-6 6" />,
  star: <path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6L3.2 9.6l6.1-.9L12 3.2z" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  phone: <path d="M5.5 4h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5L16 14l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z" />,
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4.5 7.5l7.5 5.5 7.5-5.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6.5h12v10h-12z" />
      <path d="M14.5 10h4l2.5 3v3.5h-6.5" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.8-3.2 8-7.5 9.5-4.3-1.5-7.5-4.7-7.5-9.5V6L12 3z" />
      <path d="M8.8 12l2.2 2.2 4.2-4.4" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 2.5-6.5 7-7-.5 4.5-3 7-7 7z" />
      <path d="M12 15c0-3-2-5-5.5-5.5.4 3.5 2.3 5.5 5.5 5.5z" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="9" width="16" height="4" />
      <path d="M5.5 13v7h13v-7" />
      <path d="M12 9v11" />
      <path d="M12 9c-4.5 0-6-1.5-6-3.2C6 4 7.5 3 9 3c2.2 0 3 2.5 3 6z" />
      <path d="M12 9c4.5 0 6-1.5 6-3.2C18 4 16.5 3 15 3c-2.2 0-3 2.5-3 6z" />
    </>
  ),
  box: (
    <>
      <path d="M3.5 7.5L12 3.5l8.5 4v9L12 20.5l-8.5-4v-9z" />
      <path d="M3.5 7.5L12 11.5l8.5-4" />
      <path d="M12 11.5v9" />
    </>
  ),
  tag: (
    <>
      <path d="M3.5 12V4.5H11l9 9-7.5 7.5-9-9z" />
      <circle cx="8" cy="9" r="1.4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M2.5 20c1-3.2 3.4-5 6.5-5s5.5 1.8 6.5 5" />
      <path d="M16 5.5a3.5 3.5 0 0 1 0 6.6M17.8 15.4c2 .7 3.3 2.3 3.7 4.6" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  pencil: (
    <>
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />
      <path d="M14.5 6.5l3 3" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4h-8a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h8" />
      <path d="M10 12h10" />
      <path d="M16.5 8.5L20 12l-3.5 3.5" />
    </>
  ),
  filter: <path d="M4 5h16l-6.2 7.4v5.1L10.2 20v-7.6L4 5z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
      <path d="M6.5 14.5h4" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6.5" width="18" height="11" rx="1.8" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v.01M18 14.5v.01" />
    </>
  ),
  bank: (
    <>
      <path d="M3.5 9.5L12 4l8.5 5.5h-17z" />
      <path d="M5.5 9.5V17M10 9.5V17M14 9.5V17M18.5 9.5V17" />
      <path d="M4 17h16M3 20h18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <path d="M12 8v.01" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4L2.8 19.5h18.4L12 4z" />
      <path d="M12 10v4M12 16.8v.01" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  moon: <path d="M20 13.5A8.5 8.5 0 0 1 10.5 4a8.5 8.5 0 1 0 9.5 9.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </>
  ),
  stroller: (
    <>
      <path d="M4 5h2l2 8h10a6 6 0 0 0 2-4.5V7h-9" />
      <circle cx="9.5" cy="17.5" r="2" />
      <circle cx="16.5" cy="17.5" r="2" />
    </>
  ),
  bottle: (
    <>
      <path d="M10 3h4" />
      <path d="M10.5 3v3.2C9 7.4 8 9 8 11v8a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-8c0-2-1-3.6-2.5-4.8V3" />
      <path d="M8 13h8" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <path d="M16.8 7.2v.01" />
    </>
  ),
  facebook: <path d="M14.5 8.5H17V5h-2.5A4.5 4.5 0 0 0 10 9.5V12H7.5v3.5H10V21h3.5v-5.5H16l.5-3.5h-3v-2a1.5 1.5 0 0 1 1-1.5z" />,
  tiktok: <path d="M14 4v9.8a3.7 3.7 0 1 1-3.2-3.7M14 5.5c.6 2.2 2.2 3.7 4.5 4" />,
};

const FILLED: Record<string, ReactNode> = {
  whatsapp: (
    <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5zm0 17.2c-1.6 0-3.1-.5-4.4-1.3l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.7zm4.3-5.6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4 0-.5.1-.7l.5-.6c.1-.2.1-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1 2.2-.2 3.7a11 11 0 0 0 4.4 4.1c1.7.8 2.7.8 3.6.6.6-.1 1.3-.6 1.5-1.2.2-.6.2-1.1.1-1.2l-.6-.4z" />
  ),
  starFill: <path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6L3.2 9.6l6.1-.9L12 3.2z" />,
  heartFill: <path d="M12 20.4C6.7 17 3.5 13.7 3.5 9.9a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 9.9c0 3.8-3.2 7.1-8.5 10.5z" />,
  logomark: (
    <>
      <rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="currentColor" stroke="none" />
      <path d="M12 18.2c-3.8-2.4-6-4.7-6-7.4a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 2.7-2.2 5-6 7.4z" fill="var(--color-berry-soft)" stroke="none" />
      <path d="M12 18.2c-3.8-2.4-6-4.7-6-7.4a3.4 3.4 0 0 1 6-2" fill="none" stroke="var(--color-cream)" strokeWidth="0" />
    </>
  ),
};

export type IconName = keyof typeof P | keyof typeof FILLED;

export function I({
  name,
  size = 20,
  className,
  sw = 1.7,
  ...rest
}: { name: IconName; size?: number; sw?: number } & SVGProps<SVGSVGElement>) {
  const filled = name in FILLED;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={filled ? 0 : sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {filled ? FILLED[name as keyof typeof FILLED] : P[name as keyof typeof P]}
    </svg>
  );
}
