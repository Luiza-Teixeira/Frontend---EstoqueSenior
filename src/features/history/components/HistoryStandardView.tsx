import {
  useMemo,
  useState,
} from 'react';

import type {
  HistoryFilterValues,
  HistoryMovement,
  HistorySortOrder,
} from '../types/history';
import {
  EMPTY_HISTORY_FILTERS,
  filterMovements,
  sortMovements,
  summarizeMovements,
} from '../utils/history-utils';
import { HistoryEmpty } from './HistoryEmpty';
import { HistoryFilters } from './HistoryFilters';
import { HistoryList } from './HistoryList';
import { HistoryPagination } from './HistoryPagination';
import { HistorySummary } from './HistorySummary';
import { HistoryTable } from './HistoryTable';

const PAGE_SIZE = 15;

interface HistoryStandardViewProps {
  movements: HistoryMovement[];
}

export function HistoryStandardView({ movements }: HistoryStandardViewProps) {
  const [filters, setFilters] =
    useState<HistoryFilterValues>(EMPTY_HISTORY_FILTERS);
  const [order, setOrder] = useState<HistorySortOrder>('newest');
  const [page, setPage] = useState(1);

  const result = useMemo(
    () => sortMovements(filterMovements(movements, filters), order),
    [movements, filters, order],
  );
  const totals = useMemo(() => summarizeMovements(result), [result]);

  const totalPages = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = result.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const hasFilters =
    filters.type !== 'ALL' ||
    filters.search !== '' ||
    filters.from !== '' ||
    filters.to !== '';

  function changeFilters(next: HistoryFilterValues) {
    setFilters(next);
    setPage(1);
  }

  return (
    <>
      <HistoryFilters filters={filters} onChange={changeFilters} />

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
          <HistorySummary totals={totals} />

          <HistoryTable
            movements={visible}
            order={order}
            onToggleOrder={() =>
              setOrder((current) => (current === 'newest' ? 'oldest' : 'newest'))
            }
          />
          <HistoryList
            movements={visible}
            simplified={false}
            className="history-only-narrow"
          />

          <HistoryPagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setPage}
          />
        </>
      )}
    </>
  );
}
