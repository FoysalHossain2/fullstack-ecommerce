import type { SVGProps } from 'react';

/**
 * Lightweight inline icon set (stroke based, Feather-ish geometry).
 * Kept local so the app has zero runtime dependencies beyond React.
 */
export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

const baseProps: SVGProps<SVGSVGElement> = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
};

/** Shop page icons — filters, view modes, quick view actions. */
export function SlidersIcon({ size = 16, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M4 6.5h9M17.5 6.5H20M4 12h3.5M11.5 12H20M4 17.5h9M17.5 17.5H20" />
      <circle cx="15.2" cy="6.5" r="2.2" />
      <circle cx="9.2" cy="12" r="2.2" />
      <circle cx="15.2" cy="17.5" r="2.2" />
    </svg>
  );
}

export function GridIcon({ size = 18, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <rect x="3.6" y="3.6" width="7" height="7" rx="1" />
      <rect x="13.4" y="3.6" width="7" height="7" rx="1" />
      <rect x="3.6" y="13.4" width="7" height="7" rx="1" />
      <rect x="13.4" y="13.4" width="7" height="7" rx="1" />
    </svg>
  );
}

export function ListIcon({ size = 18, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M9 6.5h11.4M9 12h11.4M9 17.5h11.4" />
      <rect x="3.4" y="4.6" width="3.4" height="3.4" rx="0.8" />
      <rect x="3.4" y="10.1" width="3.4" height="3.4" rx="0.8" />
      <rect x="3.4" y="15.6" width="3.4" height="3.4" rx="0.8" />
    </svg>
  );
}

export function ShareIcon({ size = 18, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <circle cx="17.6" cy="5.6" r="2.6" />
      <circle cx="6.4" cy="12" r="2.6" />
      <circle cx="17.6" cy="18.4" r="2.6" />
      <path d="m8.8 10.7 6.4-3.8M8.8 13.3l6.4 3.8" />
    </svg>
  );
}

export function StarIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3.1-5.8 3.1 1.1-6.4L2.6 9.4l6.5-.9L12 2.6Z" />
    </svg>
  );
}

export function PlusIcon({ size = 16, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MinusIcon({ size = 16, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 15, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 15, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </svg>
  );
}

export function SparkIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M13.2 2.4 5.4 13.4h5l-1.4 8.2 8.5-11.6h-5.2l.9-7.6Z" />
    </svg>
  );
}

export function CartIcon({ size = 24, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M2.5 3.5h2.2l2.5 11.2h10.3l2-7.8H6.2" />
      <circle cx="9.5" cy="19.6" r="1.6" />
      <circle cx="17.5" cy="19.6" r="1.6" />
    </svg>
  );
}

export function SearchIcon({ size = 18, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.4 16.4 4.1 4.1" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 14, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  );
}

export function PhoneIcon({ size = 20, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M20.5 16.9v2.6a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-17.2-17.2 2 2 0 0 1 2-2.2h2.6a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1l-1.1 1.1a16 16 0 0 0 6.4 6.4l1.1-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function HeartIcon({ size = 20, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 1 0-7.1 7.1l8.4 8.4 8.4-8.4a5 5 0 0 0 0-7.1Z" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 20, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M12 19.5V4.5M5.2 11.3 12 4.5l6.8 6.8" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 18, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M4.5 12h15M13.3 5.8 19.5 12l-6.2 6.2" />
    </svg>
  );
}

export function MenuIcon({ size = 22, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
    </svg>
  );
}

export function CloseIcon({ size = 22, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function CheckIcon({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="m4.8 12.6 4.6 4.6 9.8-10" />
    </svg>
  );
}

export function ArrowUpRightIcon({ size = 18, strokeWidth = 1.9, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15" />
    </svg>
  );
}

export function EyeIcon({ size = 18, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M2.6 12s3.4-6.4 9.4-6.4S21.4 12 21.4 12s-3.4 6.4-9.4 6.4S2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.9" />
    </svg>
  );
}

export function ZoomInIcon({ size = 16, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <circle cx="10.8" cy="10.8" r="6.6" />
      <path d="m15.7 15.7 4.4 4.4M8.4 10.8h4.8M10.8 8.4v4.8" />
    </svg>
  );
}

export function CompareIcon({ size = 18, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M4.2 8.4h13.2l-2.9-2.9M19.8 15.6H6.6l2.9 2.9" />
    </svg>
  );
}

/** Category strip icons — thin line art used inside the circular category tiles. */
const categoryBase: SVGProps<SVGSVGElement> = { strokeWidth: 1.15 };

export function HandbagIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <path d="M4.8 9.4h14.4l-1.1 9.9a2 2 0 0 1-2 1.8H7.9a2 2 0 0 1-2-1.8L4.8 9.4Z" />
      <path d="M9 9.4V7.5a3 3 0 0 1 6 0v1.9" />
    </svg>
  );
}

export function JacketIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <path d="M9.6 3.6 5.4 5.8 3.2 13.4l2.8 1 1.4-3.6v9.6h9.2v-9.6l1.4 3.6 2.8-1-2.2-7.6-4.2-2.2" />
      <path d="m9.6 3.6 2.4 3.2 2.4-3.2" />
    </svg>
  );
}

export function HangerDressIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <path d="M12 3.2a1.9 1.9 0 1 1 1.9 1.9v1.6" />
      <path d="M13.9 6.7 4.8 11.6a1.2 1.2 0 0 0 .5 2.2h13.4a1.2 1.2 0 0 0 .5-2.2L13.9 6.7Z" />
      <path d="M9.9 12.3h4.2l1.7 8.1H8.2l1.7-8.1Z" />
    </svg>
  );
}

export function TshirtIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <path d="M8.7 3.9 3.6 6.6l1.9 3.5 2.3-1.2v9.9h8.4V8.9l2.3 1.2 1.9-3.5-5.1-2.7a3.4 3.4 0 0 1-6.6 0Z" />
    </svg>
  );
}

export function HeelIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <path d="M4 17.6h16v-1.2a3.6 3.6 0 0 0-3.6-3.6h-1.9l-4-4.2a1.3 1.3 0 0 0-2 .1L5.6 13.4H4v4.2Z" />
      <path d="M18.4 17.6 20.6 21" />
    </svg>
  );
}

export function ToteIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <rect x="5.2" y="8.6" width="13.6" height="11.4" rx="1.5" />
      <path d="M9 8.6V6.9a3 3 0 0 1 6 0v1.7" />
    </svg>
  );
}

export function HatIcon({ size = 34, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...baseProps} {...categoryBase} {...props}>
      <ellipse cx="12" cy="15.7" rx="8.4" ry="2.4" />
      <path d="M8.3 13.6V7.4a3.7 3.7 0 0 1 7.4 0v6.2" />
    </svg>
  );
}

/** Service icons (thin line icons used in the footer highlight strip). */
export function PackageIcon({ size = 30, strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M3.6 8.1 12 3.9l8.4 4.2v7.8L12 20.1l-8.4-4.2V8.1Z" />
      <path d="M3.6 8.1 12 12.3l8.4-4.2M12 12.3v7.8M7.8 6 16.2 10.2" />
    </svg>
  );
}

export function TruckIcon({ size = 30, strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M2.4 6.3h9.9v9.4H2.4z" />
      <path d="M12.3 9.4h3.9l3.4 3.4v2.9h-7.3z" />
      <circle cx="6.4" cy="17.6" r="1.8" />
      <circle cx="16.6" cy="17.6" r="1.8" />
      <path d="M8.2 17.6h6.6" />
    </svg>
  );
}

export function KeyIcon({ size = 30, strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <circle cx="8.1" cy="8.1" r="3.6" />
      <path d="m10.7 10.7 7.4 7.4M14.6 14.6l1.8-1.8M17.2 17.2l1.8-1.8" />
    </svg>
  );
}

export function UserIcon({ size = 20, strokeWidth = 1.7, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <circle cx="12" cy="8.2" r="3.9" />
      <path d="M4.6 20.2a7.4 7.4 0 0 1 14.8 0" />
    </svg>
  );
}

export function EyeOffIcon({ size = 18, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M3 3.6 21 20.4" />
      <path d="M10.2 6a9.6 9.6 0 0 1 1.8-.16c6 0 9.4 6.16 9.4 6.16a16.6 16.6 0 0 1-2.7 3.4M6.2 8.1A16.9 16.9 0 0 0 2.6 12s3.4 6.16 9.4 6.16a9.7 9.7 0 0 0 3.6-.68" />
      <path d="M10.1 10.2a2.9 2.9 0 0 0 3.9 4.1" />
    </svg>
  );
}

/** Brand marks keep their own brand colours, so they skip the shared stroke props. */
export function GoogleIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...props}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.7 0 3.99 2.47 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  );
}

export function FacebookIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...props}>
      <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.67.23 2.67.23v2.94h-1.5c-1.48 0-1.94.92-1.94 1.85V12h3.3l-.53 3.47h-2.77v8.38A12 12 0 0 0 24 12Z" />
      <path fill="#fff" d="m16.87 15.47.53-3.47h-3.3V9.72c0-.94.46-1.85 1.94-1.85h1.5V4.93s-1.36-.23-2.67-.23c-2.73 0-4.52 1.66-4.52 4.66V12H7.08v3.47h3.04v8.38a12.07 12.07 0 0 0 3.75 0v-8.38h3Z" />
    </svg>
  );
}

export function SupportIcon({ size = 30, strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} strokeWidth={strokeWidth} {...baseProps} {...props}>
      <path d="M20.6 12.4a8.6 8.6 0 1 1-3.2-6.6" />
      <path d="M21 3.6v5h-5" />
      <text
        x="12"
        y="14.9"
        textAnchor="middle"
        fontSize="6.4"
        fontWeight="700"
        fontFamily="Poppins, system-ui, sans-serif"
        fill="currentColor"
        stroke="none"
      >
        24/7
      </text>
    </svg>
  );
}
