import Image from "next/image";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export function MiniTemple({ className }: LogoProps) {
  return (
    <Image
      src="/images/brand/mini-temple-logo.png"
      alt="Compass FSY"
      width={900}
      height={900}
      className={cn("object-contain", className)}
    />
  );
}

export function LoginLogo({ className }: LogoProps) {
  return (
    <Image
      src="/images/brand/login-logo.png"
      alt="Compass FSY"
      width={1618}
      height={974}
      className={cn("object-contain", className)}
    />
  );
}

export function FullLogo({ className }: LogoProps) {
  return (
    <Image
      src="/images/brand/full-logo.jpg"
      alt="Compass FSY | Campinas"
      width={1024}
      height={1024}
      className={cn("object-contain", className)}
    />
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
