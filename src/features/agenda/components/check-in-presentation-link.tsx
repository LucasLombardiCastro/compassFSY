import { ExternalLink, Presentation } from "lucide-react";

export function CheckInPresentationLink() {
  return (
    <a
      href="/apresentacao/check-in.html"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-2xl border border-brand-cyan/40 bg-brand-cyan/10 px-4 py-3 transition hover:border-brand-cyanStrong/60 hover:bg-brand-cyan/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-cyanStrong text-white shadow-sm">
        <Presentation className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">
          Instruções Check-in [Apresentação]
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          Abre em nova aba · Setas para navegar · Ative o som nos vídeos
        </span>
      </span>
      <ExternalLink
        className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-brand-cyanStrong"
        aria-hidden
      />
    </a>
  );
}
