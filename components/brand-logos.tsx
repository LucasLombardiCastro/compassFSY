import Image from "next/image";

import fullLogoSrc from "@/img/fullLogo.jpg";
import loginLogoSrc from "@/img/loginLogo.png";
import logoLettersSrc from "@/img/logoLetters.webp";
import miniTempleSrc from "@/img/miniTempleLogo.png";
import { cn } from "@/lib/utils";

export const APP_BRAND = "Compass FSY";
export const APP_LOCATION = "Campinas";

interface LogoProps {
  className?: string;
}

export function MiniTemple({ className }: LogoProps) {
  return (
    <Image
      src={miniTempleSrc}
      alt="Compass FSY"
      width={900}
      height={900}
      className={cn("object-contain", className)}
    />
  );
}

export function LogoLetters({ className }: LogoProps) {
  return (
    <Image
      src={logoLettersSrc}
      alt="Compass FSY"
      width={1396}
      height={786}
      className={cn("object-contain", className)}
    />
  );
}

export function LoginLogo({ className }: LogoProps) {
  return (
    <Image
      src={loginLogoSrc}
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
      src={fullLogoSrc}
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
        src={miniTempleSrc}
        alt=""
        width={900}
        height={900}
        className="h-full w-full animate-spin rounded-full object-cover"
      />
    </span>
  );
}
