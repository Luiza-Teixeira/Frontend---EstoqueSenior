interface HistoryEmptyProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function HistoryEmpty({ hasFilters, onClearFilters }: HistoryEmptyProps) {
  if (!hasFilters) {
    return (
      <div className="history-empty">
        <p>
          Ainda não há movimentações. Registre uma entrada de mercadoria ou uma
          venda e ela aparece aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="history-empty">
      <p>Nenhum registro combina com o que você escolheu.</p>
      <button
        type="button"
        className="history-button history-button--primary"
        onClick={onClearFilters}
      >
        Mostrar tudo
      </button>
    </div>
  );
}
