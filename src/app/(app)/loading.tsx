import { FsyLogo } from "@/components/shared/brand-logos";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-6 backdrop-blur-sm">
      <div className="shadow-pop relative flex animate-fade-up flex-col items-center gap-5 overflow-hidden rounded-3xl border border-border/60 bg-card px-10 py-9">
        <div className="mesh-gradient absolute inset-0" />
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-brand-cyanStrong/50" />
          <span className="shadow-soft absolute inset-2 rounded-2xl bg-white/80 backdrop-blur" />
          <span className="shadow-soft relative flex h-9 items-center justify-center rounded-lg bg-white px-2">
            <FsyLogo className="h-4 w-auto" />
          </span>
        </span>
        <div className="relative text-center">
          <p className="font-display text-base font-extrabold tracking-tight">
            Compass FSY
          </p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            Carregando…
          </p>
        </div>
      </div>
    </div>
  );
}
