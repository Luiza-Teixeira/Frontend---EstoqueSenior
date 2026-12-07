import type { HistoryTotals } from '../types/history';

import {
  formatCurrency,
  formatUnits,
} from '../utils/history-utils';

interface HistorySummaryProps {
  totals: HistoryTotals;
}

export function HistorySummary({
  totals,
}: HistorySummaryProps) {
  const { entries, exits } =
    totals;

  return (
    <div
      className="history-summary"
      role="group"
      aria-label="Resumo dos registros filtrados"
    >
      <article className="history-summary-block history-summary-block--in">
        <h2>Entradas</h2>

        <strong>
          +{entries.units}
        </strong>

        <p>
          {entries.records}{' '}
          {entries.records === 1
            ? 'registro'
            : 'registros'}
          , custo de{' '}
          {formatCurrency(
            entries.cost,
          )}
        </p>
      </article>

      <article className="history-summary-block history-summary-block--out">
        <h2>Saídas</h2>

        <strong>
          −{exits.units}
        </strong>

        <p>
          {exits.sales}{' '}
          {exits.sales === 1
            ? 'venda'
            : 'vendas'}
          ,{' '}
          {formatCurrency(
            exits.sold,
          )}{' '}
          vendidos
        </p>
      </article>

      <p className="history-summary-note">
        {formatUnits(
          entries.units,
        )}{' '}
        entraram e{' '}
        {formatUnits(
          exits.units,
        )}{' '}
        saíram neste filtro.
      </p>
    </div>
  );
}