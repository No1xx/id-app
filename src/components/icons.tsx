import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;
const baseProps: IconProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
export function ArrowRightIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="M5 12h14M13 6l6 6-6 6" /></svg>; }
export function ArrowLeftIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="M19 12H5M11 18l-6-6 6-6" /></svg>; }
export function CheckIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="m5 12 4 4L19 6" /></svg>; }
export function LockIcon(props: IconProps) { return <svg {...baseProps} {...props}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>; }
export function RouteIcon(props: IconProps) { return <svg {...baseProps} {...props}><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h3a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3" /></svg>; }
export function IdCardIcon(props: IconProps) { return <svg {...baseProps} {...props}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8" cy="11" r="2" /><path d="M5.5 16c.7-1.8 4.3-1.8 5 0M14 10h4M14 14h4" /></svg>; }
export function PassportIcon(props: IconProps) { return <svg {...baseProps} {...props}><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="11" r="3" /><path d="M9 11h6M12 8c1 2 1 4 0 6M9 17h6" /></svg>; }
export function FileIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="M6 2h8l4 4v16H6z" /><path d="M14 2v5h5M9 12h6M9 16h6" /></svg>; }
export function HomeIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></svg>; }
export function GlobeIcon(props: IconProps) { return <svg {...baseProps} {...props}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>; }
export function ExternalLinkIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></svg>; }
export function InfoIcon(props: IconProps) { return <svg {...baseProps} {...props}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>; }
export function RefreshIcon(props: IconProps) { return <svg {...baseProps} {...props}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6.1 9a7 7 0 0 1 11.7-2L20 12M4 12l2.2 5a7 7 0 0 0 11.7-2" /></svg>; }
