import type {
  HistoryMovement,
  HistorySortOrder,
} from '../types/history';
import {
  formatCurrency,
  formatDateTime,
  getMovementTotal,
} from '../utils/history-utils';

interface HistoryTableProps {
  movements: HistoryMovement[];
  order: HistorySortOrder;
  onToggleOrder: () => void;
}

export function HistoryTable({
  movements,
  order,
  onToggleOrder,
}: HistoryTableProps) {
  return (
    <div className="history-table-wrap history-only-wide">
      <table className="history-table">
        <caption className="history-sr-only">Movimentações de estoque</caption>
        <thead>
          <tr>
            <th
              scope="col"
              aria-sort={order === 'newest' ? 'descending' : 'ascending'}
            >
              <button
                type="button"
                className="history-button history-button--link"
                onClick={onToggleOrder}
              >
                Data e hora {order === 'newest' ? '↓' : '↑'}
              </button>
            </th>
            <th scope="col">Tipo</th>
            <th scope="col">Produto</th>
            <th scope="col" className="history-number">Quantidade</th>
            <th scope="col" className="history-number">Valor unitário</th>
            <th scope="col" className="history-number">Total</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((movement, index) => {
            const isEntry = movement.tipo === 'ENTRADA';
            const tone = isEntry ? 'in' : 'out';

            return (
              <tr key={`${movement.dataHora}-${movement.produtoId}-${index}`}>
                <td>{formatDateTime(movement.dataHora)}</td>
                <td>
                  <span className={`history-badge history-badge--${tone}`}>
                    {isEntry ? 'Entrada' : 'Saída'}
                  </span>
                </td>
                <td>{movement.nomeProduto}</td>
                <td className={`history-number history-qty history-qty--${tone}`}>
                  {isEntry ? '+' : '−'}
                  {movement.quantidade}
                </td>
                <td className="history-number">
                  {formatCurrency(movement.valorUnitario)}
                </td>
                <td className="history-number">
                  {formatCurrency(getMovementTotal(movement))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
