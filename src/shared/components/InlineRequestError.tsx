type InlineRequestErrorProps = {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
};

export function InlineRequestError({ message, onRetry, isRetrying = false }: InlineRequestErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-(--danger)/30 bg-(--danger)/5 p-4">
      <p className="text-sm text-(--danger)">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="min-h-11 rounded-lg border border-(--danger)/40 px-4 py-2 text-sm font-semibold text-(--danger) transition-colors hover:bg-(--danger)/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--danger) disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isRetrying ? "Tentando novamente..." : "Tentar novamente"}
      </button>
    </div>
  );
}
