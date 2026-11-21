import type { CSSProperties, MouseEventHandler, ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  ghost?: boolean;
  sm?: boolean;
  /** magnetic hover (desktop pointers only) */
  mag?: boolean;
  /** label shown inside the cursor ring on hover */
  c?: string;
  external?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

/** The lime-fill pill button used across the page. */
export function Pill({ href, children, ghost, sm, mag, c, external, className, style, onClick }: Props) {
  const cls = ["pill", sm && "sm", ghost && "ghost", className].filter(Boolean).join(" ");
  return (
    <a
      className={cls}
      href={href}
      data-c={c}
      data-mag={mag ? "" : undefined}
      style={style}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <i />
      <b>{children}</b>
    </a>
  );
}
