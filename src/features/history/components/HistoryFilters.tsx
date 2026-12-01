import type { HistoryFilterValues } from '../types/history';
import { EMPTY_HISTORY_FILTERS } from '../utils/history-utils';

interface HistoryFiltersProps {
  filters: HistoryFilterValues;
  onChange: (filters: HistoryFilterValues) => void;
}

export function HistoryFilters({ filters, onChange }: HistoryFiltersProps) {
  const isClean =
    filters.type === EMPTY_HISTORY_FILTERS.type &&
    filters.search === '' &&
    filters.from === '' &&
    filters.to === '';

  return (
    <form
      className="history-filters"
      role="search"
      aria-label="Filtrar histórico"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="history-filters-search">
        Produto
        <input
          type="search"
          placeholder="Nome do produto"
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
        />
      </label>

      <label>
        Tipo
        <select
          value={filters.type}
          onChange={(event) =>
            onChange({
              ...filters,
              type: event.target.value as HistoryFilterValues['type'],
            })
          }
        >
          <option value="ALL">Todos</option>
          <option value="ENTRADA">Entradas</option>
          <option value="SAIDA">Saídas</option>
        </select>
      </label>

      <label>
        De
        <input
          type="date"
          value={filters.from}
          max={filters.to || undefined}
          onChange={(event) =>
            onChange({ ...filters, from: event.target.value })
          }
        />
      </label>

      <label>
        Até
        <input
          type="date"
          value={filters.to}
          min={filters.from || undefined}
          onChange={(event) =>
            onChange({ ...filters, to: event.target.value })
          }
        />
      </label>

      <button
        type="button"
        className="history-button history-button--link"
        disabled={isClean}
        onClick={() => onChange(EMPTY_HISTORY_FILTERS)}
      >
        Limpar filtros
      </button>
    </form>
  );
}
