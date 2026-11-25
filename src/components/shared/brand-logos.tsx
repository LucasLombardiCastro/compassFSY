import Image from "next/image";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

interface ThemeAwareLogoProps extends LogoProps {
  /** Force the light artwork even when the page is in dark mode. */
  variant?: "auto" | "light";
}

/**
 * Small brand mark. Decorative: always rendered next to the brand name.
 */
export function FsyLogo({ className }: LogoProps) {
  return (
    <Image
      src="/images/brand/fsy-logo-yellow.png"
      alt=""
      width={550}
      height={363}
      className={cn("object-contain", className)}
    />
  );
}

/**
 * Large vertical brand artwork (Rejoice in Christ), with a dark variant.
 */
export function VerticalLogo({
  className,
  variant = "auto",
}: ThemeAwareLogoProps) {
  return (
    <span className={cn("block shrink-0", className)}>
      <Image
        src="/images/brand/vertical-logo-rejoice-in-christ.png"
        alt="FSY Campinas"
        width={557}
        height={1151}
        className={cn(
          "h-full w-auto object-contain",
          variant === "auto" && "dark:hidden"
        )}
      />
      {variant === "auto" && (
        <Image
          src="/images/brand/vertical-logo-rejoice-in-christ-dark.png"
          alt="FSY Campinas"
          width={557}
          height={1151}
          className="hidden h-full w-auto object-contain dark:block"
        />
      )}
    </span>
  );
}

/**
 * Horizontal theme lockup: temple + "Alegrar-se em Cristo" (Filipenses 4:4).
 */
export function ThemeLogo({
  className,
  variant = "auto",
}: ThemeAwareLogoProps) {
  return (
    <span className={cn("block shrink-0", className)}>
      <Image
        src="/images/brand/theme-logo-light.png"
        alt="Alegrar-se em Cristo — Filipenses 4:4"
        width={371}
        height={227}
        className={cn(
          "h-full w-auto object-contain",
          variant === "auto" && "dark:hidden"
        )}
      />
      {variant === "auto" && (
        <Image
          src="/images/brand/theme-logo-dark.png"
          alt="Alegrar-se em Cristo — Filipenses 4:4"
          width={371}
          height={227}
          className="hidden h-full w-auto object-contain dark:block"
        />
      )}
    </span>
  );
}

export function MiniTempleSpinner({ className }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full",
        className
      )}
      aria-hidden
    >
      <Image
        src="/images/brand/mini-temple-logo.png"
        alt=""
        width={900}
        height={900}
        className="h-full w-full animate-spin rounded-full object-cover"
      />
    </span>
  );
}
