// 16px line icons, 1.5 stroke, in the text's own colour. All decorative: the control around one carries the words.

import type { ReactNode } from "react";

const Line = ({ children, className = "size-4" }: { readonly children: ReactNode; readonly className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);
type IconProps = { readonly className?: string };

export const StarIcon = ({ filled = false, className }: IconProps & { readonly filled?: boolean }) => (
  <Line className={className}>
    <path fill={filled ? "currentColor" : "none"} d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.8Z" />
  </Line>
);
export const SearchIcon = (props: IconProps) => <Line {...props}><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3.5 3.5" /></Line>;
export const CopyIcon = (props: IconProps) => <Line {...props}><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 3.5v-1h-8v8h1" /></Line>;
export const CheckIcon = (props: IconProps) => <Line {...props}><path d="m3 8.5 3.2 3.2L13 4.8" /></Line>;
export const PlusIcon = (props: IconProps) => <Line {...props}><path d="M8 3v10M3 8h10" /></Line>;
export const CloseIcon = (props: IconProps) => <Line {...props}><path d="m4 4 8 8M12 4l-8 8" /></Line>;
export const MenuIcon = (props: IconProps) => <Line {...props}><path d="M2 5h12M2 11h12" /></Line>;
export const MailIcon = (props: IconProps) => <Line {...props}><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" /><path d="m2.5 4.5 5.5 4 5.5-4" /></Line>;
export const BellIcon = (props: IconProps) => <Line {...props}><path d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3l1-1ZM6.8 14h2.4" /></Line>;
export const HeartIcon = (props: IconProps) => <Line {...props}><path d="M8 13.5 2.9 8.4a3.2 3.2 0 0 1 4.5-4.5l.6.6.6-.6a3.2 3.2 0 0 1 4.5 4.5L8 13.5Z" /></Line>;
export const DiscordIcon = ({ className = "size-4" }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029ZM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419Z" />
  </svg>
);
export const LinkedinIcon = ({ className = "size-4" }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className={className}>
    <path d="M2.2 6h2.3v7.5H2.2V6Zm1.15-3.6a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7ZM6 6h2.2v1c.4-.7 1.2-1.2 2.3-1.2 2.2 0 2.9 1.4 2.9 3.4v4.3h-2.3V9.6c0-1-.2-1.9-1.3-1.9S8.3 8.5 8.3 9.6v3.9H6V6Z" />
  </svg>
);
export const GithubIcon = ({ className = "size-4" }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className={className}>
    <path d="M8 .7a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.3c-2 .4-2.5-.9-2.5-.9-.4-.9-.9-1.1-.9-1.1-.7-.5 0-.5 0-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.9 2.2.7.1-.5.3-.9.5-1.1-1.7-.2-3.4-.8-3.4-3.7 0-.8.3-1.5.8-2-.1-.2-.3-1 .1-2 0 0 .6-.2 2 .8a7 7 0 0 1 3.8 0c1.4-1 2-.8 2-.8.4 1 .2 1.8.1 2 .5.5.8 1.2.8 2 0 2.9-1.8 3.5-3.5 3.7.3.2.5.7.5 1.4v2c0 .2.1.5.5.4A7.5 7.5 0 0 0 8 .7Z" />
  </svg>
);
