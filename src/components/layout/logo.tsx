import { siteConfig } from "@/config/site";

type LogoProps = {
  /** На синем фоне листья светлые, на светлом — синий и зелёный. */
  tone?: "light" | "color";
};

const leaves = {
  color: { left: "fill-primary", right: "fill-leaf" },
  light: { left: "fill-white", right: "fill-leaf-light" },
};

/**
 * Знак: буква «А» из двух листьев, она же рыночная палатка с абрикосом внутри.
 * Те же контуры в `src/app/icon.svg`.
 */
export function Logo({ tone = "color" }: LogoProps) {
  const { left, right } = leaves[tone];
  return (
    <span
      className={`inline-flex items-center gap-[0.35em] font-bold tracking-tighter ${tone === "light" ? "text-white" : "text-primary-deep"}`}
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="size-[1.4em] shrink-0"
      >
        <path className={left} d="M23 3C9 11 1 27 4 45 17 41 24 27 23 3Z" />
        <path className={right} d="M25 3C39 11 47 27 44 45 31 41 24 27 25 3Z" />
        <circle className="fill-accent" cx="24" cy="38.5" r="6.5" />
      </svg>
      {siteConfig.name}
    </span>
  );
}
