import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      <p className="font-display text-4xl font-black tracking-tight text-brand-cyanStrong">
        404
      </p>
      <h1 className="font-display text-2xl font-bold tracking-tight">
        Página não encontrada
      </h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        O endereço acessado não existe ou foi movido.
      </p>
      <Link
        href="/dashboard"
        className="rounded-full bg-brand-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-ink/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
