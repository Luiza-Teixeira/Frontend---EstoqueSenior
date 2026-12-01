import {
  useMemo,
  useState,
} from 'react';

import type {
  HistoryFilterValues,
  HistoryMovement,
} from '../types/history';
import {
  EMPTY_HISTORY_FILTERS,
  filterMovements,
  sortMovements,
} from '../utils/history-utils';
import { HistoryEmpty } from './HistoryEmpty';
import { HistoryList } from './HistoryList';

const STEP = 8;

const TYPE_OPTIONS: { value: HistoryFilterValues['type']; label: string }[] = [
  { value: 'ALL', label: 'Tudo' },
  { value: 'ENTRADA', label: 'Entradas' },
  { value: 'SAIDA', label: 'Vendas' },
];

interface HistorySimplifiedViewProps {
  movements: HistoryMovement[];
}

export function HistorySimplifiedView({
  movements,
}: HistorySimplifiedViewProps) {
  const [filters, setFilters] =
    useState<HistoryFilterValues>(EMPTY_HISTORY_FILTERS);
  const [limit, setLimit] = useState(STEP);

  // O modo Simplificado não tem filtro de datas, então só tipo e busca contam.
  const result = useMemo(
    () => sortMovements(filterMovements(movements, filters), 'newest'),
    [movements, filters],
  );

  const hasFilters = filters.type !== 'ALL' || filters.search !== '';

  function changeFilters(next: HistoryFilterValues) {
    setFilters(next);
    setLimit(STEP);
  }

  return (
    <>
      <div className="history-simple-filters">
        <div className="history-segments" role="group" aria-label="O que mostrar">
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filters.type === option.value}
              onClick={() => changeFilters({ ...filters, type: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label>
          Procurar produto
          <input
            type="search"
            placeholder="Digite o nome"
            value={filters.search}
            onChange={(event) =>
              changeFilters({ ...filters, search: event.target.value })
            }
          />
        </label>
      </div>

      <p className="history-count" role="status">
        {result.length === 0
          ? 'Nenhuma movimentação encontrada.'
          : `${result.length} ${
              result.length === 1
                ? 'movimentação encontrada'
                : 'movimentações encontradas'
            }.`}
      </p>

      {result.length === 0 ? (
        <HistoryEmpty
          hasFilters={hasFilters}
          onClearFilters={() => changeFilters(EMPTY_HISTORY_FILTERS)}
        />
      ) : (
        <>
          <HistoryList movements={result.slice(0, limit)} simplified />

          {limit < result.length && (
            <button
              type="button"
              className="history-button history-button--primary history-button--large"
              onClick={() => setLimit((current) => current + STEP)}
            >
              Mostrar mais
            </button>
          )}
        </>
      )}
    </>
  );
}
