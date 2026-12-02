import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-(--background) px-6 text-center text-(--text-primary)">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-(--primary)">Erro 404</p>
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="max-w-sm text-sm text-(--text-secondary)">
        Não encontramos essa página. Confira o endereço ou volte ao início do aplicativo.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-xl bg-(--primary) px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-(--primary)/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
      >
        Voltar ao início
      </Link>
    </main>
  );
}
