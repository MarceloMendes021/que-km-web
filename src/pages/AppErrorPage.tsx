import { useLocation, useNavigate } from "react-router-dom";

export function AppErrorPage() {
  const navigate = useNavigate();
  const location = useLocation();

  function retry() {
    const currentPath = `${location.pathname}${location.search}${location.hash}`;
    void navigate(currentPath, {
      replace: true,
      state: { recoveryAttempt: Date.now() },
    });
  }

  function goHome() {
    void navigate("/", { replace: true });
  }

  return (
    <main
      role="alert"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-(--background) px-6 text-center text-(--text-primary)"
    >
      <h1 className="text-2xl font-bold">Não foi possível carregar esta página</h1>
      <p className="max-w-sm text-sm text-(--text-secondary)">
        Ocorreu um erro inesperado. Tente novamente ou volte ao início do aplicativo.
      </p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={retry}
          className="min-h-12 rounded-xl bg-(--primary) px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-(--primary)/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
        >
          Tentar novamente
        </button>
        <button
          type="button"
          onClick={goHome}
          className="min-h-12 rounded-xl border border-(--border) bg-(--surface) px-5 py-3 text-sm font-semibold text-(--text-primary) transition-colors hover:bg-(--surface)/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--primary)"
        >
          Voltar ao início
        </button>
      </div>
    </main>
  );
}
