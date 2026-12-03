interface HistoryPaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function HistoryPagination({
  page,
  totalPages,
  onChange,
}: HistoryPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav className="history-pagination" aria-label="Páginas do histórico">
      <button
        type="button"
        className="history-button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Anterior
      </button>

      <span aria-current="page">
        Página {page} de {totalPages}
      </span>

      <button
        type="button"
        className="history-button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Próxima
      </button>
    </nav>
  );
}
