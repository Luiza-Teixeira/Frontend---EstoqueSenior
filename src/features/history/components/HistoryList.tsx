import type { HistoryMovement } from '../types/history';
import {
  formatCurrency,
  formatTime,
  formatUnits,
  getMovementTotal,
  groupMovementsByDay,
} from '../utils/history-utils';

interface HistoryListProps {
  movements: HistoryMovement[];
  /** Modo Simplificado: "Venda" no lugar de "Saída", textos por extenso. */
  simplified: boolean;
  className?: string;
}

export function HistoryList({
  movements,
  simplified,
  className = '',
}: HistoryListProps) {
  return (
    <div className={`history-list ${className}`}>
      {groupMovementsByDay(movements).map((group) => (
        <section
          key={group.key}
          className="history-day"
          aria-labelledby={`history-day-${group.key}`}
        >
          <h2 id={`history-day-${group.key}`}>{group.label}</h2>

          <ul>
            {group.items.map((movement, index) => {
              const isEntry = movement.tipo === 'ENTRADA';
              const tone = isEntry ? 'in' : 'out';
              const typeLabel = isEntry
                ? 'Entrada de mercadoria'
                : simplified
                  ? 'Venda'
                  : 'Saída';

              return (
                <li
                  key={`${movement.dataHora}-${movement.produtoId}-${index}`}
                  className={`history-card history-card--${tone}`}
                >
                  <div className="history-card-qty" aria-hidden="true">
                    {isEntry ? '+' : '−'}
                    {movement.quantidade}
                  </div>

                  <div className="history-card-body">
                    <strong>{movement.nomeProduto}</strong>
                    <p>
                      {typeLabel}: {formatUnits(movement.quantidade)}
                    </p>
                    <p>
                      {formatCurrency(movement.valorUnitario)} cada, total{' '}
                      {formatCurrency(getMovementTotal(movement))}
                    </p>
                  </div>

                  <time className="history-card-time" dateTime={movement.dataHora}>
                    {formatTime(movement.dataHora)}
                  </time>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
